import { Router, type Request, type Response, type NextFunction } from "express";
import multer from "multer";
import { z } from "zod";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { analyzeImage } from "../services/vision.service.js";
import { generateStories } from "../services/vertex.service.js";
import { languageName } from "../languages.js";

const r = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (_q, f, cb) => cb(null, f.mimetype.startsWith("image/")) });
const db = () => getFirestore();
const bucket = () => getStorage().bucket();
type Authed = Request & { uid: string };
const wrap = (fn: (q: Authed, s: Response) => Promise<unknown>) => (q: Request, s: Response, n: NextFunction) => fn(q as Authed, s).catch(n);
const col = (uid: string) => db().collection("users").doc(uid).collection("products");

r.use(async (req, res, next) => {
  const t = req.headers.authorization?.replace(/^Bearer /, "");
  if (!t) return res.status(401).json({ error: "Missing token" });
  try { (req as Authed).uid = (await getAuth().verifyIdToken(t)).uid; next(); } catch { res.status(401).json({ error: "Invalid token" }); }
});

const createSchema = z.object({ name: z.string().min(1), category: z.string().min(1), description: z.string().min(1), imageUrl: z.string().url(), imagePath: z.string().min(1) });
const getOwned = async (uid: string, id: string) => { const s = await col(uid).doc(id).get(); return s.exists ? s : null; };

r.post("/upload-image", upload.single("image"), wrap(async (q, s) => {
  const f = (q as unknown as { file?: Express.Multer.File }).file;
  if (!f) return s.status(400).json({ error: "Image required (max 10MB)" });
  const imagePath = `products/${q.uid}/${Date.now()}.${f.mimetype.split("/")[1] ?? "jpg"}`;
  const file = bucket().file(imagePath);
  await file.save(f.buffer, { contentType: f.mimetype });
  const [imageUrl] = await file.getSignedUrl({ action: "read", expires: Date.now() + 1000 * 60 * 60 * 24 * 365 });
  s.json({ imageUrl, imagePath });
}));

r.post("/", wrap(async (q, s) => {
  const b = createSchema.safeParse(q.body);
  if (!b.success) return s.status(400).json({ error: "Invalid input", code: "VALIDATION" });
  const ref = col(q.uid).doc();
  await ref.set({ ...b.data, userId: q.uid, productId: ref.id, visionAnalysis: null, stories: [], selectedStoryId: null, selectedStory: null, language: null, status: "uploaded", error: null, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
  s.status(201).json((await ref.get()).data());
}));

r.get("/", wrap(async (q, s) => s.json((await col(q.uid).orderBy("createdAt", "desc").get()).docs.map(d => d.data()))));
r.get("/:id", wrap(async (q, s) => { const d = await getOwned(q.uid, q.params.id); d ? s.json(d.data()) : s.status(404).json({ error: "Not found" }); }));

const run = wrap(async (q, s) => {
  const d = await getOwned(q.uid, q.params.id);
  if (!d) return s.status(404).json({ error: "Not found" });
  const p = d.data()!;
  const force = Boolean(q.body?.forceAnalyze);
  const languageCode = typeof q.body?.language === "string" ? q.body.language : (p.language ?? "en");
  try {
    await d.ref.update({ status: "analyzing", error: null });
    let vision = p.visionAnalysis;
    if (!vision || force || !q.path.includes("regenerate")) {
      const [buf] = await bucket().file(p.imagePath).download();
      vision = await analyzeImage(buf);
    }
    const stories = await generateStories({ name: p.name, category: p.category, description: p.description, vision, language: languageName(languageCode) });
    await d.ref.update({ visionAnalysis: vision, stories, selectedStoryId: null, selectedStory: null, language: languageCode, status: "generated", updatedAt: FieldValue.serverTimestamp() });
    s.json((await d.ref.get()).data());
  } catch (e) {
    await d.ref.update({ status: "error", error: "Generation failed. Please try again." });
    throw e;
  }
});
r.post("/:id/analyze-and-generate", run);
r.post("/:id/regenerate", run);

r.patch("/:id/select-story", wrap(async (q, s) => {
  const id = z.enum(["heritage", "customer", "seo"]).safeParse(q.body?.storyId);
  const d = await getOwned(q.uid, q.params.id);
  if (!id.success || !d) return s.status(id.success ? 404 : 400).json({ error: id.success ? "Not found" : "Invalid storyId" });
  const story = (d.data()!.stories as { id: string }[]).find(x => x.id === id.data);
  if (!story) return s.status(400).json({ error: "Story not generated" });
  await d.ref.update({ selectedStoryId: id.data, selectedStory: story, status: "selected", updatedAt: FieldValue.serverTimestamp() });
  s.json((await d.ref.get()).data());
}));

r.delete("/:id", wrap(async (q, s) => {
  const d = await getOwned(q.uid, q.params.id);
  if (!d) return s.status(404).json({ error: "Not found" });
  await bucket().file(d.data()!.imagePath).delete().catch(() => undefined);
  await d.ref.delete();
  s.status(204).end();
}));
export default r;

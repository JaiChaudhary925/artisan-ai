import vision from "@google-cloud/vision";
import type { VisionAnalysis } from "../types.js";
const client = new vision.ImageAnnotatorClient();
const MATERIALS = ["ceramic","clay","terracotta","cotton","wood","leather","brass","jute","wool","silk","bamboo","metal","glass","stone"];
const PATTERNS = ["floral","geometric","striped","hand-painted","checkered","paisley"];
const STYLES = ["handmade","traditional","rustic","bohemian","vintage","artisanal","folk"];
const pick = (words: string[], pool: string[]) => words.filter(w => pool.some(p => w.toLowerCase().includes(p)));
const hex = (c?: { red?: number | null; green?: number | null; blue?: number | null } | null) =>
  "#" + [c?.red, c?.green, c?.blue].map(v => Math.round(v ?? 0).toString(16).padStart(2, "0")).join("");

export async function analyzeImage(buffer: Buffer): Promise<VisionAnalysis> {
  const [r] = await client.annotateImage({
    image: { content: buffer },
    features: ["LABEL_DETECTION","OBJECT_LOCALIZATION","IMAGE_PROPERTIES","WEB_DETECTION","TEXT_DETECTION","SAFE_SEARCH_DETECTION"].map(type => ({ type: type as "LABEL_DETECTION", maxResults: 15 })),
  });
  const labels = (r.labelAnnotations ?? []).filter(l => (l.score ?? 0) >= 0.5).slice(0, 10).map(l => ({ description: l.description ?? "", score: l.score ?? 0 }));
  const objects = [...(r.localizedObjectAnnotations ?? [])].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const webEntities = (r.webDetection?.webEntities ?? []).filter(e => e.description && (e.score ?? 0) >= 0.5).slice(0, 8).map(e => ({ description: e.description!, score: e.score ?? 0 }));
  const words = [...labels, ...webEntities].map(x => x.description);
  const dominantColors = (r.imagePropertiesAnnotation?.dominantColors?.colors ?? []).slice(0, 6).map(c => hex(c.color));
  const ss = r.safeSearchAnnotation;
  return {
    object: objects[0]?.name ?? labels[0]?.description,
    labels, webEntities, dominantColors,
    material: [...new Set(pick(words, MATERIALS))], pattern: [...new Set(pick(words, PATTERNS))], style: [...new Set(pick(words, STYLES))],
    textDetected: (r.textAnnotations?.[0]?.description ?? "").split("\n").filter(Boolean).slice(0, 10),
    safeSearch: ss ? { adult: String(ss.adult), violence: String(ss.violence) } : undefined,
    confidence: labels.length ? labels.reduce((s, l) => s + l.score, 0) / labels.length : undefined,
  };
}

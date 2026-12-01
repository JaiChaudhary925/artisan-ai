import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { initializeApp } from "firebase-admin/app";
import products from "./routes/products.routes.js";

initializeApp({ projectId: process.env.GCP_PROJECT_ID, storageBucket: process.env.STORAGE_BUCKET });
const app = express();
app.use(helmet(), cors({ origin: (process.env.CORS_ORIGIN ?? "").split(",") }), express.json({ limit: "1mb" }));
app.get("/api/health", (_q, s) => { s.json({ ok: true }); });
app.use("/api/products", products);
app.use((e: Error, _q: Request, s: Response, _n: NextFunction) => {
  console.error(JSON.stringify({ severity: "ERROR", message: e.message }));
  s.status(500).json({ error: "Something went wrong. Please try again.", code: "INTERNAL" });
});
app.listen(Number(process.env.PORT ?? 8080), () => console.log("API up"));

import { GoogleGenAI } from "@google/genai";
import type { Story, Tone, VisionAnalysis } from "../types.js";
import { buildPrompt } from "./prompt.service.js";

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (!client) {
    const project = process.env.GCP_PROJECT_ID;
    if (!project) {
      throw new Error("GCP_PROJECT_ID is not set. Copy api/.env.example to api/.env and fill in your GCP project id.");
    }
    client = new GoogleGenAI({ vertexai: true, project, location: process.env.GCP_LOCATION ?? "us-central1" });
  }
  return client;
}

async function generate(tone: Tone, input: Parameters<typeof buildPrompt>[1]): Promise<Story> {
  const { system, user } = buildPrompt(tone, input);
  const res = await getClient().models.generateContent({
    model: process.env.VERTEX_MODEL ?? "gemini-2.5-flash",
    contents: user,
    config: {
      systemInstruction: system,
      temperature: 0.35,
      topP: 0.95,
      maxOutputTokens: 2560,
      responseMimeType: "application/json",
    },
  });
  const text = res.text ?? "";
  if (!text.trim()) throw new Error(`Empty ${tone} response from Gemini`);
  const j = JSON.parse(text.replace(/^```json|```$/g, "").trim());
  if (typeof j.title !== "string" || typeof j.description !== "string") throw new Error(`Invalid ${tone} story shape`);
  return { ...j, id: tone, tone };
}

export async function generateStories(input: { name: string; category: string; description: string; vision: VisionAnalysis; language?: string }): Promise<Story[]> {
  return Promise.all((["heritage", "customer", "seo"] as Tone[]).map(t => generate(t, input)));
}

import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";
import path from "node:path";

const client = new GoogleGenAI({ vertexai: true, project: process.env.GCP_PROJECT_ID, location: process.env.GCP_LOCATION });
const MODEL = process.env.VERTEX_MODEL ?? "gemini-3.6-flash";

const localesDir = path.resolve(process.cwd(), "../web/src/i18n/locales");
const en = JSON.parse(fs.readFileSync(path.join(localesDir, "en.json"), "utf8")) as Record<string, string>;

const langs: [string, string][] = [
  ["as", "Assamese"], ["bn", "Bengali"], ["brx", "Bodo"], ["doi", "Dogri"], ["gu", "Gujarati"],
  ["hi", "Hindi"], ["kn", "Kannada"], ["ks", "Kashmiri"], ["kok", "Konkani"], ["mai", "Maithili"],
  ["ml", "Malayalam"], ["mni", "Manipuri (Meitei)"], ["mr", "Marathi"], ["ne", "Nepali"], ["or", "Odia"],
  ["pa", "Punjabi"], ["sa", "Sanskrit"], ["sat", "Santali"], ["sd", "Sindhi"], ["ta", "Tamil"],
  ["te", "Telugu"], ["ur", "Urdu"],
];

async function translate(englishName: string): Promise<Record<string, string>> {
  const system = `You are a professional localization translator. Translate the VALUES of the given JSON object from English into ${englishName}. ` +
    `Rules: keep every JSON KEY exactly the same. Preserve placeholders exactly as written, e.g. {n}, {name}, {what}, {platform}. ` +
    `Keep the brand name "ArtiSAN-AI", "Gemini", "Google Vision AI", "Vertex AI", "Etsy", "Amazon", "Instagram", "SafeSearch" untranslated where they appear. ` +
    `Use natural, fluent ${englishName} as a native speaker would write for a friendly business app. Keep strings short. Return ONLY the JSON object, no markdown, no explanations.`;
  const res = await client.models.generateContent({
    model: MODEL,
    contents: JSON.stringify(en),
    config: { systemInstruction: system, temperature: 0.2, maxOutputTokens: 16384, responseMimeType: "application/json" },
  });
  const text = (res.text ?? "").replace(/^```json|```$/g, "").trim();
  const parsed = JSON.parse(text) as Record<string, string>;
  const out: Record<string, string> = {};
  for (const k of Object.keys(en)) out[k] = typeof parsed[k] === "string" && parsed[k].trim() ? parsed[k] : en[k];
  return out;
}

(async () => {
  for (const [code, name] of langs) {
    const target = path.join(localesDir, `${code}.json`);
    if (process.argv.includes("--skip-existing") && fs.existsSync(target)) { console.log(`skip ${code}`); continue; }
    try {
      const dict = await translate(name);
      fs.writeFileSync(target, JSON.stringify(dict, null, 2) + "\n", "utf8");
      console.log(`OK   ${code} (${name})`);
    } catch (e) {
      console.log(`FAIL ${code} (${name}): ${(e as Error).message.slice(0, 160)}`);
    }
  }
})();

import type { Tone, VisionAnalysis } from "../types.js";
interface Input { name: string; category: string; description: string; vision: VisionAnalysis; language?: string }
const TONES: Record<Tone, { system: string; extra: string }> = {
  heritage: { system: "You are a storyteller for traditional artisans. Translate handmade craft into authentic heritage storytelling: origin, tradition, materials, skill, handmade process, cultural roots. Warm, respectful, never falsely romanticized. 80-150 words.", extra: 'title, description. Optionally bullets (3-4).' },
  customer: { system: "You are a product storyteller focused on customer value and emotional connection: benefits, use case, lifestyle, who it's for. Friendly, relatable, persuasive without hype. Answer 'why want this?' and 'how will it feel?'. 70-130 words.", extra: "title, description, bullets (3-4 practical benefits)." },
  seo: { system: "You are an ecommerce SEO copywriter for Etsy, Amazon and independent shops. Natural keyword placement, no stuffing, accurate to the product. Clear and descriptive.", extra: "title, description, titleSuggestion (max 40 chars), metaDescription (140-160 chars), bullets (5-6), tags (8-10), hashtags (5-8, start with #)." },
};
const SCHEMA = '{"id":"<tone>","title":string,"tone":"<tone>","description":string,"bullets":string[],"tags":string[],"hashtags":string[],"metaDescription":string,"titleSuggestion":string}';

export function buildPrompt(tone: Tone, p: Input) {
  const v = p.vision, list = (a: string[]) => a.join(", ") || "n/a";
  const language = p.language && p.language !== "English" ? p.language : "English";
  const user = `Product Name: ${p.name}
Category: ${p.category}
Artisan's Original Description: ${p.description}
Vision AI Analysis:
- Primary Object: ${v.object ?? "n/a"}
- Dominant Colors: ${list(v.dominantColors)}
- Materials: ${list(v.material)}
- Style/Pattern: ${list([...v.style, ...v.pattern])}
- Key Labels: ${list(v.labels.map(l => l.description))}
- Web Context: ${list(v.webEntities.map(e => e.description))}

Language: Write every human-readable field (title, description, bullets, tags, hashtags, metaDescription, titleSuggestion) in ${language}. Keep JSON keys in English. Keep brand/product names as-is. Do not add English translations.
Rules: ground strictly in the analysis and artisan description. Do NOT invent materials, colors or origins not present. Natural, human language, no buzzword soup.
Fields required: ${TONES[tone].extra} Use tone/id "${tone}".
JSON schema: ${SCHEMA}
RETURN ONLY JSON. NO MARKDOWN. NO EXPLANATIONS.`;
  return { system: TONES[tone].system, user };
}

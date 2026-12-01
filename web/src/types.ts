export type Tone = "heritage" | "customer" | "seo";

export interface Story {
  id: Tone;
  title: string;
  tone: Tone;
  description: string;
  bullets?: string[];
  tags?: string[];
  hashtags?: string[];
  metaDescription?: string;
  titleSuggestion?: string;
}

export interface Scored {
  description: string;
  score: number;
}

export interface VisionAnalysis {
  object?: string;
  labels: Scored[];
  dominantColors: string[];
  material: string[];
  pattern: string[];
  style: string[];
  textDetected: string[];
  webEntities: Scored[];
  safeSearch?: Record<string, string>;
  confidence?: number;
}

export type ProductStatus = "uploaded" | "analyzing" | "generated" | "selected" | "error";

export interface Product {
  userId: string;
  productId: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  imagePath: string;
  visionAnalysis?: VisionAnalysis | null;
  stories: Story[];
  selectedStoryId: Tone | null;
  selectedStory: Story | null;
  language?: string | null;
  status: ProductStatus;
  error?: string | null;
}

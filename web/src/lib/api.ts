import axios from "axios";
import { getAuth } from "firebase/auth";
import type { Product } from "../types";

const http = axios.create({ baseURL: (import.meta.env.VITE_API_BASE_URL ?? "") + "/api" });

http.interceptors.request.use(async c => {
  const t = await getAuth().currentUser?.getIdToken();
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

export const errText = (e: unknown, fallback = "Something went wrong. Please try again.") =>
  axios.isAxiosError(e) && typeof e.response?.data?.error === "string"
    ? e.response.data.error
    : fallback;

export const api = {
  uploadImage: async (f: File) => {
    const fd = new FormData();
    fd.append("image", f);
    return (await http.post<{ imageUrl: string; imagePath: string }>("/products/upload-image", fd)).data;
  },
  create: async (b: Pick<Product, "name" | "category" | "description" | "imageUrl" | "imagePath">) =>
    (await http.post<Product>("/products", b)).data,
  list: async () => (await http.get<Product[]>("/products")).data,
  get: async (id: string) => (await http.get<Product>(`/products/${id}`)).data,
  generate: async (id: string, language: string) => (await http.post<Product>(`/products/${id}/analyze-and-generate`, { language })).data,
  regenerate: async (id: string, language: string) => (await http.post<Product>(`/products/${id}/regenerate`, { language })).data,
  select: async (id: string, storyId: string) => (await http.patch<Product>(`/products/${id}/select-story`, { storyId })).data,
  remove: async (id: string) => { await http.delete(`/products/${id}`); },
};

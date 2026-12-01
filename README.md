# ArtiSAN-AI — AI Story Weaver MVP

**Live demo:** https://artisan-ai-v2-a4186.web.app/
**Screenshots:** [portfolio/README.md](portfolio/README.md)

AI-powered SaaS that turns handmade products into market-ready listings. **AI as a story translator:** Google Vision AI studies the product photo, then Gemini (Vertex AI) translates the artisan's own product knowledge into three ready-to-post stories.

## The 3-story weave

| Story | Voice | Output |
|---|---|---|
| **Heritage** | Origin, tradition, materials, handmade process | title + description + bullets |
| **Customer** | Benefits, lifestyle, who it's for | title + description + benefit bullets |
| **SEO** | Keyword-natural ecommerce copy | title, ≤40-char short title, meta description, bullets, tags, hashtags |

Each story has one-click copy presets for **Etsy**, **Amazon** and **Instagram**.

## Stack

- **Web** — Vite · React 18 · TypeScript · Firebase Auth · react-router · axios
- **API** — Node 20 · Express · TypeScript · Cloud Run-ready Dockerfile
- **AI** — Google Vision AI (`@google-cloud/vision`) · Gemini via Google Gen AI SDK (`@google/genai`, Vertex AI)
- **Data** — Firestore (`users/{uid}/products/*`) · Firebase Storage (product photos, signed URLs)

All Firestore/Storage access goes through the API with the Admin SDK — clients never touch data directly.

## Local run

Prereqs: Node 20+, a GCP project with **Vision AI**, **Vertex AI** and **Firestore** enabled, a Firebase project with **Email/Password auth**, **Storage** and **Firestore**.

```bash
# 1. API  (port 8080)
cd api
cp .env.example .env        # fill GCP_PROJECT_ID + STORAGE_BUCKET
gcloud auth application-default login
npm i && npm run dev

# 2. Web  (port 5173, proxies /api -> :8080)
cd web
cp .env.example .env        # fill the Firebase web config
npm i && npm run dev
```

Sign up with any email/password in the UI (Firebase creates the account).

### Env wiring

**api/.env**

| Var | Value |
|---|---|
| `GCP_PROJECT_ID` | your GCP project id |
| `GCP_LOCATION` | `us-central1` (default) |
| `VERTEX_MODEL` | `gemini-2.5-flash` (default) |
| `STORAGE_BUCKET` | `<project>.firebasestorage.app` or `<project>.appspot.com` |
| `CORS_ORIGIN` | `http://localhost:5173` (comma-separated for prod) |
| `GOOGLE_APPLICATION_CREDENTIALS` | optional — path to a service-account JSON; otherwise ADC is used |

**web/.env** — the six `VITE_FIREBASE_*` values from Firebase → Project settings → Your apps → SDK setup. `VITE_API_BASE_URL` may stay `http://localhost:8080`, or be left empty to use the Vite dev proxy.

> **Signed URLs note:** creating read URLs needs `iam.serviceAccounts.signBlob`. With ADC, grant your user *Service Account Token Creator* on the service account, or set `GOOGLE_APPLICATION_CREDENTIALS` to a service-account key.

## Deploy

```bash
# API -> Cloud Run
gcloud run deploy artisan-api --source api \
  --set-env-vars GCP_PROJECT_ID=<id>,GCP_LOCATION=us-central1,STORAGE_BUCKET=<bucket>,CORS_ORIGIN=https://<your-web-domain>

# Web -> any static host (Firebase Hosting, Cloud Run, etc.)
cd web && npm run build     # output: web/dist
```

## Flow

1. Artisan uploads a photo → stored in Firebase Storage, product doc created in Firestore.
2. `POST /api/products/:id/analyze-and-generate` → Vision AI returns object, labels, colors, materials, patterns, style, web context.
3. Gemini receives the vision analysis + the artisan's description and weaves all 3 stories in parallel (strict JSON, grounded — no invented materials or origins).
4. Artisan picks a story → stored as `selectedStory` for downstream publishing.

## Structure

```
api/src/
  index.ts                 express app, CORS, helmet, error handler
  routes/products.routes.ts  auth (ID token), CRUD, upload, generate, select
  services/vision.service.ts   Google Vision AI analysis
  services/vertex.service.ts   Gemini story generation (lazy client)
  services/prompt.service.ts   per-tone system/user prompts
web/src/
  App.tsx                  auth gate + routes
  components/
    AuthScreen.tsx         sign in / sign up
    Dashboard.tsx          listing grid
    NewProductForm.tsx     photo upload + details
    ProductDetail.tsx      image, vision panel, weaver
    VisionPanel.tsx        what Vision AI sees
    story-weaver/StoryWeaver.tsx  3-story cards, copy, select
```

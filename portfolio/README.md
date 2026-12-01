# ArtiSAN-AI — Portfolio Screenshots

**Live app:** https://artisan-ai-v2-a4186.web.app/

AI-powered SaaS that turns a single handmade-product photo into three market-ready listings. **AI as a story translator:** Google Vision AI studies the photo, then Gemini (Vertex AI) weaves the artisan's own knowledge into Heritage, Customer and SEO stories with one-click copy presets for Etsy, Amazon and Instagram.

## Stack

- **Web** — Vite · React 18 · TypeScript · Firebase Auth · react-router · axios
- **API** — Node 20 · Express · TypeScript · Cloud Run
- **AI** — Google Vision AI · Gemini via Google Gen AI SDK (Vertex AI)
- **Data** — Firestore · Firebase Storage (all access via the API with the Admin SDK)

## Screenshots

### 1. Sign in / sign up

![Sign in screen](01-auth-sign-in.png)

Firebase email/password auth with a split marketing panel that explains the three-story weave.

### 2. Studio dashboard

![Studio dashboard](02-studio-dashboard.png)

The artisan's listing grid with a "3 stories ready" badge, language picker and account menu.

### 3. New listing form

![New listing form](03-new-listing-form.png)

Photo upload, product name, category and the artisan's own description — the input to the AI weave.

### 4. Story Weaver results

![Story Weaver results](04-story-weaver-results.png)

Vision AI analysis panel ("What Vision AI sees") beside the generated Heritage and Customer stories, with regenerate, copy and delete actions.

### 5. Multilingual output

![Language selector](05-multilingual-selector.png)

Output can be woven into 20+ Indian languages, including Assamese, Bengali, Hindi, Marathi, Tamil and Urdu.

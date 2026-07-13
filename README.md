# AI Resume Analyzer

Upload a resume (PDF) and get instant, AI-powered feedback: an overall score,
strengths, gaps, before/after rewrite suggestions, an ATS-friendliness check,
and (optionally) a match score against a target job description.

Built with Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, and the Gemini API
(`gemini-2.5-flash`).

## Setup

1. **Get a free Gemini API key** — go to
   [aistudio.google.com/apikey](https://aistudio.google.com/apikey), sign in,
   and click "Create API key". No credit card required.
2. **Add the key locally:**
   ```bash
   cp .env.example .env.local
   ```
   Then open `.env.local` and paste your key:
   ```
   GEMINI_API_KEY=AIza...
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Run the dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## How it works

1. You upload a PDF resume (max 5MB) and optionally paste a job description.
2. The server extracts the text (`pdf-parse`) and sends it to Gemini with a
   structured JSON schema (score, strengths, weaknesses, rewrites, ATS check,
   job match).
3. The result renders as a dashboard: score ring, strengths/gaps cards,
   before/after rewrite suggestions, ATS badge, and actionable suggestions.

Your file is processed in-memory only and is never saved to disk.

## Deploy

1. Push this project to GitHub.
2. Import it on [Vercel](https://vercel.com/new).
3. In the Vercel project settings, add an environment variable:
   `GEMINI_API_KEY` = your key.
4. Deploy — the live URL will work immediately.

## Tech stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Animation:** framer-motion
- **AI:** `@google/genai` (Gemini 2.5 Flash, free tier)
- **PDF parsing:** pdf-parse (server-side only)

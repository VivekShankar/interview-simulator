# Interview Simulator

A Next.js + Anthropic API behavioral interview simulator. Practice behavioral (STAR), open-ended case, and situational-judgment questions — personalized to your `CLAUDE.md` profile and tailored to any job description.

## Features

- **Question generation** across three categories × three difficulty levels
- **Job description mode** — paste a URL (fetched + cleaned via Readability) or raw text
- **Two answer modes** per question — free-form text or multiple choice
- **AI feedback** — strengths, improvements, score (0–100), and a STAR breakdown for behavioral questions
- **Personalization** — profile loaded from `CLAUDE.md`, injected into a cached Anthropic system prompt
- **History** — all sessions persisted to Postgres for later review

## Stack

- Next.js 15 (App Router, TypeScript)
- Tailwind CSS + shadcn-style Radix components
- Anthropic SDK (`claude-opus-4-6`) with prompt caching on the profile+rubric system block
- Prisma ORM + Vercel Postgres
- `@mozilla/readability` + `jsdom` for JD URL extraction
- `zod` for request + LLM-output validation

## Local setup

1. **Install deps**
   ```bash
   npm install
   ```
2. **Fill in `CLAUDE.md`** with your industry, experience level, background, and goals.
3. **Configure env** — copy `.env.local.example` to `.env.local` and set:
   - `ANTHROPIC_API_KEY`
   - `POSTGRES_PRISMA_URL`, `POSTGRES_URL_NON_POOLING` (or run `vercel env pull .env.local` after linking)
4. **Apply schema**
   ```bash
   npx prisma db push
   ```
5. **Run**
   ```bash
   npm run dev
   ```
   Visit http://localhost:3000.

## Deploy to Vercel

1. Push this project to a GitHub repo and import it in the Vercel dashboard.
2. Add a **Vercel Postgres** integration — this auto-injects `POSTGRES_*` env vars.
3. Add `ANTHROPIC_API_KEY` as an Environment Variable in the project settings.
4. The build command runs `prisma generate && next build`. After the first deploy, run `npx prisma db push` (or create a migration) against your production DB once.
5. Open the deployed URL and start a session.

## Verifying end-to-end

- Open `/`, click **Start a session**.
- Pick **Behavioral** + **Medium**, skip JD, click **Generate questions**.
- Answer the first question in the **Write answer** tab → submit → STAR grid + strengths/improvements appear.
- Switch to the **Multiple choice** tab on a question that has choices → submit → non-STAR feedback.
- Paste a JD URL (e.g. a public company careers page) → **Fetch** → extracted text appears in the text tab as a fallback.
- Visit `/history` to see past sessions; click through to review answers and feedback.

## File map

```
src/
  app/
    page.tsx              landing
    interview/page.tsx    question setup + session
    history/page.tsx      session index
    history/[id]/page.tsx session detail
    api/
      questions/          POST — generate and persist a session
      feedback/           POST — evaluate an answer, persist feedback
      jd-fetch/           POST — extract JD from a URL
      sessions/           GET — list sessions
  components/
    interview-client.tsx  main client flow
    feedback-panel.tsx    strengths/improvements/STAR renderer
    ui/                   Button, Card, Tabs, Select, RadioGroup, etc.
  lib/
    anthropic.ts          SDK client + cached system prompt builder
    profile.ts            reads CLAUDE.md at runtime
    prompts.ts            question-gen and feedback templates + rubric
    jd-extract.ts         URL → clean text
    db.ts                 Prisma singleton
    types.ts              shared client types
```

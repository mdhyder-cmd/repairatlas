# Project structure

```
src/
  app/
    page.tsx                 Home page, renders the repair lab
    layout.tsx               Fonts, metadata
    globals.css              Theme tokens and base styles
    api/diagnose/route.ts    POST: photo + description -> diagnosis + safety verdict
    api/guides/route.ts      GET ?q=: search iFixit guides
    api/guides/[id]/route.ts GET: one iFixit guide as plain-text steps
  components/                Client UI pieces of the lab
  lib/
    schema.ts                Zod schemas and shared types
    image.ts                 Pure image checks (size, type, magic bytes)
    image-browser.ts         Browser-only photo resizing (canvas)
    safety.ts                Hard-coded danger rules (the AI cannot override them)
    ranking.ts               Re-ranks causes from doctor-question answers
    verdict.ts               Fix-or-recycle rules (deterministic, like safety.ts)
    revival.ts               "Devices brought back to life" counter in localStorage
    samples.ts               Sample patients (saved real AI results; safety recomputed live)
  samples/                   Sample fixtures, written by scripts/capture-samples.mjs
public/samples/              Sample photos (AI-generated illustrations)
    diagnose.ts              Prompt, AI output parsing and clean-up
    gemini.ts                server-only Gemini client with model fallback
    ifixit.ts                iFixit fetch + normalisation (injected fetch)
    ifixit-cache.ts          'use cache' wrappers used by the routes
    rate-limit.ts            In-memory per-IP limiter
```

- Unit tests sit next to the code as `*.test.ts`.
- Kiro specs are in `.kiro/specs/repair-atlas/`. Update `tasks.md` checkboxes when a task is done.

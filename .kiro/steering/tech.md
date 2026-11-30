# Tech stack and conventions

## Stack
- Next.js 16 (App Router, Turbopack, Cache Components on), React 19, TypeScript (strict).
- Tailwind CSS 4. Theme tokens live in `src/app/globals.css` under `@theme`.
- Gemini through the official `@google/genai` SDK, using the **Interactions API** (`client.interactions.create`). Never use the legacy `@google/generative-ai` package.
- iFixit public API v2.0 (`https://www.ifixit.com/api/2.0`). No key needed.
- Zod 4 for every trust boundary: request bodies, AI output, iFixit responses.
- Vitest + Testing Library for tests. Hosting on Vercel.

## Next.js 16 rules
- Read `node_modules/next/dist/docs/` before using an API you are unsure about. This version differs from older training data.
- Route Handlers live in `src/app/api/**/route.ts` and use Web `Request`/`Response`.
- Request APIs (`params`, `headers()`, `cookies()`) are async.
- With Cache Components, cache data with a `'use cache'` helper plus `cacheLife()`, never inside the route handler body.
- `middleware` is now called `proxy`.

## Code rules
- Anything that touches `GEMINI_API_KEY` imports `server-only`. The key never reaches the browser or the logs.
- Keep logic in small pure functions in `src/lib/` and inject side effects (AI call, `fetch`) so tests never hit the network.
- Tests use fake AI replies. Never call the real Gemini API from a test.
- Run tests once with `npm test` (`vitest run`). Do not start watch mode.
- Never render HTML from iFixit or Gemini with `dangerouslySetInnerHTML`. Convert to plain text first.

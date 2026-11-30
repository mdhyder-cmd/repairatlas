# Design: RepairAtlas

## Overview
A single-page Next.js 16 app. The browser resizes the photo and talks to two kinds of server routes: one that calls Gemini, and two that proxy iFixit. Everything else (danger check, re-ranking) is pure TypeScript that runs the same way in tests.

```mermaid
flowchart LR
  U[Browser: RepairLab] -- photo + text --> D[POST /api/diagnose]
  D --> G[Gemini Interactions API]
  D --> S[safety.ts rules]
  D -- diagnosis + verdict --> U
  U -- answers --> R[ranking.ts, in browser]
  U -- cause search phrase --> Q[GET /api/guides?q=]
  U -- guide id --> I[GET /api/guides/:id]
  Q & I --> F[iFixit API v2.0, cached]
```

## Components
| Module | Job | Side effects |
|---|---|---|
| `lib/image.ts` | Size and type checks, fit-within maths, magic-byte sniffing | none |
| `lib/image-browser.ts` | Decode, resize to 1024 px, JPEG 0.85, base64 | canvas |
| `lib/schema.ts` | Zod schemas: request, AI reply, API reply, iFixit shapes | none |
| `lib/diagnose.ts` | Builds the prompt, parses and cleans the AI reply, runs the danger check | injected `generate()` |
| `lib/gemini.ts` | `server-only` client, model fallback on 429/5xx | network |
| `lib/safety.ts` | Rule table, returns level + reasons + advice | none |
| `lib/ranking.ts` | Multiplies likelihoods by answer factors, normalises | none |
| `lib/ifixit.ts` | Search, fetch guide, HTML to text, normalise | injected `fetch` |
| `lib/ifixit-cache.ts` | `'use cache'` + `cacheLife('days')` wrappers | Next cache |
| `lib/rate-limit.ts` | Sliding-window counter per key | memory |

## AI reply shape
```ts
{
  device: { name, category /* enum */, confidence /* 0–1 */ },
  summary,
  hazards: Hazard[],                   // enum
  causes: [{ id, title, why, likelihood, ifixitQuery, quickCheck }], // 2–4
  questions: [{ id, text, yesFavors: causeId[], noFavors: causeId[] }], // 2–3
  parts: [{ causeId, label, box: [ymin, xmin, ymax, xmax] /* 0–1000 */ }]
}
```
Clean-up after parsing: clamp likelihood and confidence to 0–1, keep at most 4 causes and 3 questions, remove unknown cause ids from questions and parts, clamp boxes to 0–1000 and fix inverted corners, and trim strings.

## Danger check
`checkSafety({ category, deviceName, description, hazards })` evaluates a rule table. Each rule has an id, a level, a reason and advice. Rules match on category, hazard flag or a regular expression over the device name plus the description. The result level is the highest level matched. AI flags are only one more input to the table, so they can add rules but cannot remove any.

## Re-ranking
For each answered question: "yes" multiplies `yesFavors` causes by 2.5 and `noFavors` causes by 0.4. "no" does the reverse. Then normalise to 1. A cause with likelihood 0 is floored at 0.01 so answers can still move it.

## Point at the part
The AI returns `parts` boxes in the same single call. The slab measures the photo's rendered box with a `ResizeObserver` on the image and its container, and draws boxes in percentages inside that box. Only one cause's boxes show at a time.

## Fix-or-recycle verdict
`repairVerdict(difficulty, partCost)` in `lib/verdict.ts` is a fixed rule table. The AI supplies estimates per cause; an open iFixit guide's difficulty and time replace them. The "It works again" button increments a counter in `localStorage` (`lib/revival.ts`), read through `useSyncExternalStore`.

## Error handling
- 400 for invalid input, 413 for oversized images, 429 for rate limits, 502 when the AI reply is unusable, 503 when the key is missing.
- The client shows the server's `error` string, which never includes stack traces or key material.

## Testing
Vitest unit tests for every `lib` module, using fake AI replies and a fake `fetch`. Safety rules get one test per rule plus "AI cannot lower the level" tests.

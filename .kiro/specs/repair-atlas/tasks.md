# Implementation tasks

- [x] 1. Project setup
  - Next.js 16 + TypeScript + Tailwind 4, Vitest, lab theme tokens, Kiro steering, spec and hooks
  - _Requirements: all_

- [x] 2. Photo intake
  - `lib/image.ts` checks and sizing maths with tests; `lib/image-browser.ts` resizing; photo slab UI with camera capture
  - _Requirements: 1.1–1.5_

- [x] 3. AI diagnosis
  - Schemas, prompt, Gemini client with fallback, parsing and clean-up with tests, `POST /api/diagnose`, rate limiter
  - _Requirements: 2.1–2.6_
  - Verified with real Gemini: about 4 s per photo diagnosis on `gemini-3.5-flash-lite`. Fixed the v1 `user_input` step format, switched the default model away from the overloaded `gemini-4-hydrogen`, and turned off SDK retries.

- [x] 4. Danger check
  - Rule table in `lib/safety.ts` with one test per rule; STOP and CAUTION panels in the UI
  - _Requirements: 3.1–3.6_

- [x] 5. Doctor questions
  - `lib/ranking.ts` with tests; question cards and live cause list
  - _Requirements: 4.1–4.4_

- [x] 6. iFixit guides
  - `lib/ifixit.ts` with tests, cached routes, guide list and step checklist with credits
  - _Requirements: 5.1–5.7_

- [x] 7. Point at the part
  - Box clean-up (max 2 per cause) with tests; marker overlay on the slab; "Show on photo" per cause
  - _Requirements: 6.1–6.5_
  - Note: verified with fake boxes; real Gemini box accuracy still to check once `GEMINI_API_KEY` is set. Cut the feature if boxes are often wrong.

- [x] 8. Fix-or-recycle verdict and revival counter
  - `lib/verdict.ts` and `lib/revival.ts` with tests; verdict panel in the repair station; "It works again" and the header counter
  - _Requirements: 7.1–7.5_

- [x] 9. Demo samples with saved results
  - 4 photos (toaster, cracked screen, fan, swollen battery) captured once with real Gemini by `scripts/capture-samples.mjs`; fixtures in `src/samples/`; one-click "sample patient" cards; the danger check is recomputed live; tests check each fixture's shape and expected danger level
  - Real-AI box check: toaster element, fan blade, phone screen and swollen battery boxes all landed on the right part
  - _Requirements: 8.1–8.4_

- [ ] 9b. Final design review and polish (Day 3)

- [x] 10. Deploy to Vercel, README, Kiro write-up, video script
  - Live at https://repairatlas.vercel.app, auto-deploys from GitHub `main`
  - `docs/devpost.md` (submission text) and `docs/video-script.md` (shot list)
  - Fixed iFixit search: filler words made 7 of 10 sample causes find no guide; now all 10 do

- [ ] 11. Record the demo video and submit on Devpost (builder)

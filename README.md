# RepairAtlas

Bring broken things back to life. Photograph a broken device, get a danger check, answer a few yes/no questions, and follow real iFixit repair guides.

Built for **Kiroween 2026** (Frankenstein category): Gemini vision, iFixit's repair library and hand-written safety rules, stitched together.

## How it works
1. **Photo + symptoms.** The photo is shrunk to 1024 px in your browser before upload.
2. **Diagnosis.** One Gemini call identifies the device and returns likely causes and questions.
3. **Danger check.** Fixed code rules in `src/lib/safety.ts` decide OK, CAUTION or STOP. The AI can raise the level but never lower it. STOP hides all repair steps.
4. **Doctor questions.** Your answers re-rank the causes on your device, with no extra AI call.
5. **Point at the part.** Green boxes on your own photo show the suspect part.
6. **Fix or recycle.** Fixed rules weigh difficulty and part cost, and point to safe recycling when a repair isn't worth it.
7. **Repair.** Real iFixit guides as a checklist, each step labelled "From iFixit" and credited to its author. Finish with "It's alive!".

**Live:** https://repairatlas.vercel.app. No broken device handy? Click a sample patient.

![RepairAtlas pointing at a cracked fan blade](docs/screenshots/2-diagnosis.jpg)

## Run it locally
1. Install Node.js 22 or newer.
2. `npm install`
3. Copy `.env.example` to `.env.local` and paste a free key from https://aistudio.google.com/api-keys
4. `npm run dev` and open http://localhost:3000

## Scripts
- `npm test`: unit tests (fake AI replies, no network)
- `npm run typecheck`, `npm run lint`, `npm run build`
- `node scripts/shoot.mjs`: walks the flow in Chrome with a faked diagnosis and saves screenshots (needs `npm run dev` running)
- `node scripts/capture-samples.mjs`: re-captures the sample patients with real Gemini (uses 4 requests)
- Sample photos in `public/samples/` are AI-generated illustrations, not real devices.

## How Kiro was used
- **Spec:** `.kiro/specs/repair-atlas/` (requirements, design, tasks)
- **Steering:** `.kiro/steering/` (product, tech, structure, safety rules, Gemini API rules)
- **Hooks:** `.kiro/hooks/` runs the tests on every save and guards the safety rules

## Credits and licence
The code is MIT licensed (see `LICENSE`). Repair guides come from [iFixit](https://www.ifixit.com) and are licensed [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/) by their authors. AI can be wrong: if anything feels unsafe, stop and ask a professional.

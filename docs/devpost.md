# Devpost submission (copy and paste)

## Project name
RepairAtlas

## Elevator pitch (under 200 characters)
Photograph a broken device. RepairAtlas checks for danger with rules the AI can't override, asks a few yes/no questions, points at the faulty part and hands you a real iFixit guide.

## Category
Frankenstein

## Try it out
- Live app: https://repairatlas.vercel.app
- Code: https://github.com/mdhyder-cmd/repairatlas

## Built with
nextjs, react, typescript, tailwindcss, gemini, google-genai, ifixit-api, zod, vitest, playwright, vercel, kiro

---

## About the project

### Inspiration
In 2022 the world threw away 62 million tonnes of electronics, and only 22.3% was properly collected and recycled (Global E-waste Monitor 2024). A lot of that was fixable: a snapped heating wire, a cracked fan blade, a worn switch. People bin these things because they don't know what's wrong, don't know if it's safe to open, and don't know if it's worth the effort.

### What it does
1. **Lay the patient on the slab.** Take or upload a photo and describe the problem.
2. **Diagnosis.** One Gemini call names the device, lists 2 to 4 likely causes and writes yes/no questions that tell them apart.
3. **Danger check.** Fixed code rules decide OK, CAUTION or STOP. A microwave, a swollen battery, smoke or a shock always means STOP, and STOP hides every repair step. The AI's hazard flags can raise the level but never lower it.
4. **Doctor questions.** Your answers re-rank the causes on your device, with no extra AI call.
5. **Point at the part.** Green boxes on your own photo show the suspect part.
6. **Fix or recycle.** Fixed rules weigh difficulty and part cost: "Worth fixing", "Worth a try", "Get a repair shop quote" or "Probably not worth fixing", with safe recycling advice.
7. **Repair.** Real iFixit guides as a checklist. Every step says "From iFixit" or "AI tip" and credits its author. When the device works again: "It's alive!"

No broken device handy? Four sample patients open instantly with saved results from a real AI diagnosis, and the danger check still runs live.

### Why Frankenstein
RepairAtlas stitches three things that don't normally go together into one working body: Gemini vision for the eyes, iFixit's community repair library for the hands, and hand-written safety rules for the conscience. Each part does what it's good at, and none of them is trusted with a job it's bad at.

### How we built it
- Next.js 16 (App Router) and React 19 in TypeScript, styled with Tailwind 4 as a dark "repair lab": a zinc slab, typed manila specimen tags and stitched seams.
- Gemini 3.5 Flash-Lite through the `@google/genai` Interactions API with structured JSON output. A Zod schema checks every reply, and a clean-up step clamps numbers, drops unknown cause ids and fixes bad boxes.
- iFixit's public API, cached on the server. Guide HTML is turned into plain text and never injected into the page.
- 118 unit tests (Vitest) with fake AI replies, so tests never call Gemini. The safety rules have one test per rule, plus tests that brand names like "Fire TV", "Tecno Spark" and "Sonos Arc" don't trigger STOP.
- Playwright scripts walk the whole flow in Chrome on desktop and phone sizes and save screenshots.
- Deployed on Vercel. The Gemini key lives only on the server.

### How we used Kiro
The whole app was built inside Kiro by a solo builder working with Kiro's agent. Everything is in the repo's `.kiro` folder:

- **Spec** (`.kiro/specs/repair-atlas/`): requirements written as WHEN/SHALL statements, a design with the data flow and module table, and a task list. Each task was checked off as it landed, with notes on what was verified with fake AI replies and what was verified with the real AI.
- **Steering** (`.kiro/steering/`), 5 files:
  - `safety.md` sets the hard rules: the danger check is code, the AI can only raise the level, STOP hides all steps, and no rule may be weakened to make a demo work.
  - `gemini-api.md` loads only when Gemini code is being edited. It was updated with what we learned the hard way: the request format the v1 API needs, which model to use, and why SDK retries must be off.
  - `product.md`, `tech.md` and `structure.md` keep the agent on the same product, stack and file layout across sessions.
- **Hooks** (`.kiro/hooks/`):
  - *Run unit tests on save* runs the Vitest suite whenever a file under `src/` is saved.
  - *Guard the danger check* fires when `safety.ts` or its tests change, and makes the agent confirm that no STOP rule was removed or weakened and that every new rule has a test.
- **Skills:** Kiro's Impeccable design skill shaped the lab's visual direction and ran its design checks on the components. The explainroo skill made the demo video inside Kiro: it recorded the live site, drew the motion graphics and generated the narration locally. The video's source is in `videos/repairatlas/`.

### Challenges we ran into
- **The first real AI call failed** with a 400. The current Gemini API wants text and photo wrapped as one "user input" step, not the older format. Fixed, and recorded in steering.
- **One diagnosis took 2.5 minutes.** The first model we picked was often overloaded and allowed 20 requests a day on the free tier, and the SDK's silent retries stacked up. We switched to Gemini 3.5 Flash-Lite, turned off SDK retries and added our own one-step fallback model. A diagnosis now takes 3 to 8 seconds.
- **The AI was over-cautious in the wrong way.** It flagged a toaster's bare heating coils as "exposed wiring" (STOP) and a cracked plastic fan blade as "broken glass". We added plain definitions for every hazard. The deterministic rules still mean a wrong AI answer can only make the app more careful, never less.
- **Repair guides that never showed up.** iFixit's search needs every word to match, so the AI's "toaster heating element repair" found nothing while "toaster heating element" found two guides. 7 of our 10 sample causes found no guide. We now strip filler words, swap "smartphone" for "phone" and try broader phrases, and all 10 find a guide.
- **Boxes drifting off the photo** when the layout changed. The overlay now tracks the photo's real position.

### Accomplishments we're proud of
- On our four test photos, the boxes landed on the right part every time: the heating wire, the cracked screen, the cracked fan blade and the swollen battery.
- A safety design we can explain in one sentence: the AI can make the app more careful, never less.
- Every repair step tells you where it came from.

### What we learned
- Let AI do what it's good at (seeing, explaining) and keep decisions that can hurt people in plain code with tests.
- Fast and reliable beats smart and slow for a tool people use while holding a broken device.

### What's next
- Hindi and Telugu repair steps.
- Live camera mode that points at the part as you move the phone.
- Local repair-shop and e-waste drop-off finder.
- A "repair log" so people can share what fixed their device.

---

Sample photos in the app are AI-generated illustrations. Repair guides are by their authors on iFixit, licensed CC BY-NC-SA 3.0. AI can be wrong: if anything feels unsafe, stop and ask a professional.

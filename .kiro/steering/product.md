# Product: RepairAtlas

RepairAtlas is a free, open-source web app that helps people fix broken electronics and household appliances instead of throwing them away.

## The flow
1. The user takes or uploads a photo of the broken device and describes the problem.
2. Gemini identifies the device and lists likely causes.
3. A danger check written in code decides whether a home repair is safe.
4. The app asks 2–3 yes/no "doctor questions" and re-ranks the causes locally.
5. The app shows real step-by-step repair guides from iFixit as a checklist.
6. Later tasks add "point at the part" boxes on the photo and a fix-or-recycle verdict.

## Hackathon context
- Kiroween 2026, **Frankenstein** category: we stitch together Gemini vision, iFixit's repair library and hand-written safety rules.
- Deadline: Friday, December 4, 2026, 2:00 PM PT. Solo builder.
- Theme: a Frankenstein repair lab. The broken device lies on the slab and the user brings it back to life.

## Principles
- **Safety beats helpfulness.** If in doubt, tell the user to stop and call a professional.
- **Real guides over made-up ones.** Every step is labelled as "From iFixit" or "AI tip".
- **One AI call per repair** where possible, to stay inside the Gemini free tier.
- **No accounts, no database.** Everything a user does stays in their browser session.
- English only for now.

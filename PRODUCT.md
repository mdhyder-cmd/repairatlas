# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Delegated by the user: Next.js 16 (App Router) + TypeScript + Tailwind CSS 4, Gemini through `@google/genai`, iFixit public API, deployed on Vercel. Chosen for a free hosting path, server-side key handling and fast solo iteration.

## Users
People with a broken electronic device or household appliance at home (phones, laptops, toasters, fans, kettles), usually beginners with no repair training. They are often holding the device or standing next to it, using a phone. Secondary audience: Kiroween 2026 hackathon judges trying the app for a few minutes.

## Product Purpose
Help people identify what is wrong with a broken device and fix it safely, so fewer repairable things become e-waste. Success: a user goes from a photo to a trustworthy next step (a real repair guide, or a clear "stop, call a professional") in under a minute.

## Positioning
Three things together, which general chatbots and iFixit's own assistant do not combine: a danger check written as fixed code rules that the AI cannot override; doctor-style yes/no questions that re-rank causes on the device instead of with another AI call; and repair steps taken from real iFixit guides, each labelled "From iFixit" or "AI tip".

## Operating Context
- Used on a phone camera or a laptop with an uploaded photo.
- One diagnosis is one Gemini request on the free tier; iFixit guides are fetched and cached on the server.
- No accounts, no database. Work stays in the browser session.
- Built solo in four days for Kiroween 2026 (Frankenstein category), deadline December 4, 2026, 2:00 PM PT.

## Capabilities and Constraints
- Today: photo intake, AI diagnosis, danger check (OK / CAUTION / STOP), doctor questions, iFixit guide checklist.
- Planned: boxes on the photo pointing at the suspect part; a fix-or-recycle verdict; demo samples with saved results.
- English only for now.
- iFixit content is CC BY-NC-SA 3.0 and must be credited to its author with a link.

## Brand Commitments
- Name: RepairAtlas.
- Theme chosen and approved by the user: a Frankenstein repair lab. Dark, glowing green, stitches. "Your broken device lies on the slab, and you bring it back to life."

## Evidence on Hand
- No real user testimonials, statistics or partner claims exist. Do not invent any.
- The user can supply generated PNG/JPEG assets on request (ChatGPT Plus image generation).

## Product Principles
1. Safety beats helpfulness: when unsure, stop the user and say what to do now.
2. Show where every instruction came from.
3. Keep the path from photo to next step short; never make the user read to get started.
4. Spend AI calls carefully; do locally what can be done locally.

## Accessibility & Inclusion
Beginners under stress, often one-handed on a phone: large touch targets, plain words, WCAG AA contrast, full keyboard support, and motion that respects reduced-motion settings.

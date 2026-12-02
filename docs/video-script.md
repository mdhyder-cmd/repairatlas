# Demo video

**The finished video is already made:** `videos/repairatlas/out/video.mp4` (1 min 58 s, 1080p). Its source is in `videos/repairatlas/` (narration in `script.md`, motion graphics in `scenes.js`, app recordings in `recordings/`). Re-make it with `npx --yes explainroo render videos/repairatlas`.

## YouTube upload
- **Title:** RepairAtlas: Kiroween 2026 (Frankenstein)
- **Visibility:** Public
- **Thumbnail:** `videos/repairatlas/out/video.cover.jpg`
- **Subtitles:** upload `videos/repairatlas/out/video.srt` (English)
- **Description:**

```
RepairAtlas: photograph a broken device, get a danger check the AI can't override, answer a few yes/no questions, see the faulty part marked on your photo, and follow a real iFixit repair guide.

Try it: https://repairatlas.vercel.app
Code: https://github.com/mdhyder-cmd/repairatlas
Built solo with Kiro for Kiroween 2026 (Frankenstein category).

0:00 RepairAtlas: bring broken things back to life
0:15 The idea
0:30 The demo
1:30 Built with Kiro

E-waste figure: Global E-waste Monitor 2024 (ITU and UNITAR). Repair guides by their authors on iFixit, CC BY-NC-SA 3.0. Sample photos are AI-generated illustrations; their results were saved from a real Gemini diagnosis.
```

---

# Backup: record it yourself (about 2 min 45 s, keep it under 3 minutes)

Record on the **live site** (https://repairatlas.vercel.app) in Chrome, full screen, not on localhost. Read the lines in quotes out loud. Each shot says what to click.

| Time | Screen | Say |
|---|---|---|
| 0:00–0:12 | The RepairAtlas start screen | "This toaster stopped working. Most people would throw it away. In 2022 the world threw out 62 million tonnes of electronics, and only about a fifth was properly recycled." |
| 0:12–0:20 | Hover the four sample cards | "RepairAtlas helps you fix it instead, safely. Let's lay the patient on the slab." |
| 0:20–0:40 | Click **Upload a photo**, pick `01_Toaster_Broken_Heating_Wire.png` from the zip, click the example "Toaster clicks down but never heats", click **Diagnose**. Let the green scan line run. | "I add a photo and say what's wrong. Gemini looks at the photo, and before any advice, a danger check runs." |
| 0:40–0:55 | The specimen tag drops in. Point the mouse at the yellow CAUTION panel. | "It knows it's a toaster. It runs on mains power, so I get a clear warning: unplug it first." |
| 0:55–1:15 | Answer question 1 with **Yes**. Watch the percentages move. | "Then it asks questions a beginner can answer. My answers re-rank the causes right here, with no extra AI call." |
| 1:15–1:25 | Point at the green box on the photo. (If no box appears this time, skip this line.) | "And it points at the part on my own photo: the heating wire." |
| 1:25–1:50 | Click **Find repair guides** on the top cause. Show the verdict panel. Open a guide, tick step 1, scroll a little. | "It tells me if the repair is worth it, then gives me a real iFixit guide. Every step says where it came from." |
| 1:50–1:57 | Scroll to the end and click **It works again**. | "Fixed. It's alive." |
| 1:57–2:20 | Click **New patient**, then the **Swollen battery** sample. The red STOP screen appears. | "Now a dangerous one. A swollen phone battery can catch fire. RepairAtlas says STOP, hides every repair step and tells you what to do right now. These rules are plain code. The AI can make the app more careful, never less." |
| 2:20–2:40 | Switch to Kiro. Show the `.kiro` folder: open `specs/repair-atlas/tasks.md`, then `steering/safety.md`, then the `hooks` folder. | "I built this solo in Kiro. A spec planned every task, steering files keep the safety rules in front of the agent, and hooks run the tests and guard the danger check whenever that code changes." |
| 2:40–2:50 | Back to the start screen with the URL visible. | "Gemini's eyes, iFixit's hands and hard-coded safety, stitched together. RepairAtlas: bring broken things back to life." |

## How to record (about 1 hour)
1. **Practise once** without recording. If you're over 3 minutes, cut words, not clicks.
2. **Clean the screen:** close other tabs, turn on Do Not Disturb, zoom Chrome to 110% so text is readable.
3. **Record the screen:** press **Win + Alt + R** to start and stop recording with Xbox Game Bar. The file goes to `Videos\Captures`. OBS Studio (free) also works if you want your face in a corner.
4. **Voice:** use earphones with a mic, in a quiet room. You can also record the voice separately on your phone and add it in a free editor like Clipchamp, which is built into Windows.
5. **If the AI is slow during recording,** use the **Cold toaster** sample card instead of uploading. It opens instantly and shows the same flow.
6. **Upload to YouTube** as **Public**, titled "RepairAtlas: Kiroween 2026 (Frankenstein)". Paste the link into Devpost.

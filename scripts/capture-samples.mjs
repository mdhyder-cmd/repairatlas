// Runs each demo photo through the REAL diagnose API once (4 Gemini requests)
// and saves the cleaned diagnosis as a fixture, so the demo works without the AI.
// Usage: node scripts/capture-samples.mjs [id ...]   (with `npm run dev` running)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "src/samples";
mkdirSync(OUT, { recursive: true });

const SAMPLES = [
  { id: "toaster", description: "Toaster clicks down but one slot never heats" },
  { id: "phone-screen", description: "Dropped my phone, the screen is cracked but it still turns on" },
  { id: "fan", description: "Fan wobbles and makes a ticking noise when it spins" },
  { id: "swollen-battery", description: "Phone got hot while charging and now the case is bulging" },
];

const only = process.argv.slice(2);
for (const s of SAMPLES.filter((x) => only.length === 0 || only.includes(x.id))) {
  const data = readFileSync(`public/samples/${s.id}.jpg`).toString("base64");
  const started = Date.now();
  const res = await fetch(`${BASE}/api/diagnose`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ description: s.description, image: { data, mimeType: "image/jpeg" } }),
  });
  const body = await res.json();
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  if (!res.ok) {
    console.log(`${s.id}: FAILED ${res.status} ${body.error}`);
    continue;
  }
  const fixture = {
    id: s.id,
    description: s.description,
    model: body.model,
    capturedAt: new Date().toISOString().slice(0, 10),
    diagnosis: body.diagnosis,
  };
  writeFileSync(`${OUT}/${s.id}.json`, JSON.stringify(fixture, null, 2) + "\n");
  const d = body.diagnosis;
  console.log(
    `${s.id}: ${seconds}s ${d.device.name} | safety=${body.safety.level} | hazards=${d.hazards.join(",") || "none"} | causes=${d.causes.length} | parts=${d.parts.length}`,
  );
}

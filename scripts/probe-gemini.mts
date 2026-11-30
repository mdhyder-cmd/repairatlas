// Times real Gemini calls with different settings to find what makes a diagnosis slow.
// Usage: npx tsx scripts/probe-gemini.ts   (reads GEMINI_API_KEY from .env.local, never prints it)
import { GoogleGenAI } from "@google/genai";
import { AI_JSON_SCHEMA, buildInput, SYSTEM_PROMPT } from "../src/lib/diagnose";

process.loadEnvFile(".env.local");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const input = buildInput({ description: "My toaster clicks down but never heats" });

type Variant = { name: string; model: string; thinking?: string; schema: boolean; system: boolean };

const variants: Variant[] = (process.argv[2] ? JSON.parse(process.argv[2]) : null) ?? [
  { name: "tiny, no schema", model: "gemini-4-hydrogen", schema: false, system: false },
  { name: "full, thinking low", model: "gemini-4-hydrogen", thinking: "low", schema: true, system: true },
  { name: "full, thinking minimal", model: "gemini-4-hydrogen", thinking: "minimal", schema: true, system: true },
  { name: "full, flash-lite", model: "gemini-3.5-flash-lite", thinking: "minimal", schema: true, system: true },
];

for (const v of variants) {
  const started = Date.now();
  try {
    const res = await ai.interactions.create({
      model: v.model,
      store: false,
      ...(v.system ? { system_instruction: SYSTEM_PROMPT } : {}),
      input: v.schema ? [{ type: "user_input", content: input }] : "Say hi in three words.",
      ...(v.thinking ? { generation_config: { thinking_level: v.thinking } } : {}),
      ...(v.schema ? { response_format: { type: "text", mime_type: "application/json", schema: AI_JSON_SCHEMA } } : {}),
    });
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    const usage = (res as unknown as { usage?: unknown }).usage;
    console.log(`${v.name}: ${seconds}s, ${res.output_text?.length ?? 0} chars, usage=${JSON.stringify(usage)}`);
  } catch (err) {
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    console.log(`${v.name}: FAILED after ${seconds}s: ${(err as Error).message.slice(0, 300)}`);
  }
}

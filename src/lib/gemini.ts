import "server-only";
import { GoogleGenAI } from "@google/genai";
import { AiReplyError, type GenerateFn } from "./diagnose";

export class MissingKeyError extends Error {
  constructor() {
    super("GEMINI_API_KEY is not set.");
    this.name = "MissingKeyError";
  }
}

// Flash-Lite answers a diagnosis in about 3 seconds. Gemini 4 Hydrogen was often
// overloaded and allows only 20 requests a day on the free tier, so it is opt-in.
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_FALLBACK = "gemini-3.1-flash-lite";

/** Each attempt gets this long. Two attempts must fit inside the route's 60 s limit. */
const ATTEMPT_TIMEOUT_MS = 25_000;

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new MissingKeyError();
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

function modelChain(): string[] {
  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const fallback = process.env.GEMINI_FALLBACK_MODEL || DEFAULT_FALLBACK;
  return [...new Set([primary, fallback])];
}

/** Lite models support "minimal" thinking; the larger ones need at least "low". */
export function thinkingLevelFor(model: string): string {
  return process.env.GEMINI_THINKING_LEVEL || (model.includes("lite") ? "minimal" : "low");
}

export function errorStatus(err: unknown): number | undefined {
  const status = (err as { status?: unknown } | null)?.status;
  return typeof status === "number" ? status : undefined;
}

/** Rate limits, overload, timeouts, unknown models and bad replies are worth one try on the other model. */
function worthFallback(err: unknown): boolean {
  if (err instanceof AiReplyError) return true;
  const status = errorStatus(err);
  return status === undefined || status === 404 || status === 408 || status === 429 || status >= 500;
}

export const geminiGenerate: GenerateFn = async ({ system, input, schema }) => {
  const ai = getClient();
  let lastError: unknown;

  for (const model of modelChain()) {
    try {
      const interaction = await ai.interactions.create(
        {
          model,
          system_instruction: system,
          // The stable v1 API takes a list of steps; our text and photo form one user turn.
          input: [{ type: "user_input", content: input }],
          store: false,
          generation_config: { thinking_level: thinkingLevelFor(model) },
          response_format: { type: "text", mime_type: "application/json", schema },
        },
        // No silent SDK retries: they turned one overloaded call into minutes of waiting.
        // We move to the fallback model instead.
        { timeout_ms: ATTEMPT_TIMEOUT_MS, retries: { strategy: "none" } },
      );
      const text = interaction.output_text;
      if (!text) throw new AiReplyError("The AI returned an empty reply.");
      return { text, model };
    } catch (err) {
      lastError = err;
      if (!worthFallback(err)) break;
    }
  }

  throw lastError;
};

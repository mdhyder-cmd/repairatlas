import "server-only";
import { GoogleGenAI } from "@google/genai";
import { AiReplyError, type GenerateFn } from "./diagnose";

export class MissingKeyError extends Error {
  constructor() {
    super("GEMINI_API_KEY is not set.");
    this.name = "MissingKeyError";
  }
}

const DEFAULT_MODEL = "gemini-4-hydrogen";
const DEFAULT_FALLBACK = "gemini-3.5-flash-lite";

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

export function errorStatus(err: unknown): number | undefined {
  const status = (err as { status?: unknown } | null)?.status;
  return typeof status === "number" ? status : undefined;
}

/** Rate limits, server errors, unknown models and network failures are worth one more try. */
function worthFallback(err: unknown): boolean {
  if (err instanceof AiReplyError) return true;
  const status = errorStatus(err);
  return status === undefined || status === 404 || status === 429 || status >= 500;
}

export const geminiGenerate: GenerateFn = async ({ system, input, schema }) => {
  const ai = getClient();
  let lastError: unknown;

  for (const model of modelChain()) {
    try {
      const interaction = await ai.interactions.create({
        model,
        system_instruction: system,
        input,
        store: false,
        response_format: { type: "text", mime_type: "application/json", schema },
      });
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

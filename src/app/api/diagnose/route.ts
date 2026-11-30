import { AiReplyError, runDiagnosis } from "@/lib/diagnose";
import { errorStatus, geminiGenerate, MissingKeyError } from "@/lib/gemini";
import { decodeImagePayload } from "@/lib/image";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";
import { DiagnoseRequestSchema } from "@/lib/schema";

export const maxDuration = 60;

const MAX_BODY_BYTES = 4_000_000;
const limiter = createRateLimiter({ limit: 8, windowMs: 5 * 60 * 1000 });

function fail(status: number, error: string, headers?: HeadersInit) {
  return Response.json({ error }, { status, headers });
}

export async function POST(request: Request) {
  const rate = limiter.check(clientIp(request.headers));
  if (!rate.ok) {
    return fail(429, "Too many diagnoses in a short time. Wait a few minutes and try again.", {
      "Retry-After": String(rate.retryAfterSec),
    });
  }

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return fail(413, "That photo is too large. Try a smaller one.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "The request was not valid JSON.");
  }

  const parsed = DiagnoseRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fail(400, parsed.error.issues[0]?.message ?? "Invalid request.");
  }

  if (parsed.data.image) {
    const decoded = decodeImagePayload(parsed.data.image.data, parsed.data.image.mimeType);
    if (!decoded.ok) return fail(400, decoded.error);
  }

  try {
    const result = await runDiagnosis(parsed.data, geminiGenerate);
    return Response.json(result);
  } catch (err) {
    if (err instanceof MissingKeyError) {
      return fail(503, "The lab's AI key isn't set up yet. Add GEMINI_API_KEY to .env.local.");
    }
    if (err instanceof AiReplyError) {
      return fail(502, "The AI gave an answer we couldn't use. Try again.");
    }
    if (errorStatus(err) === 429) {
      return fail(429, "The AI is busy right now (free limit reached). Try again in a minute.");
    }
    // The API's own message helps debugging and never contains the key. Keep it short.
    const detail = err instanceof Error ? err.message.slice(0, 500) : "unknown error";
    console.error("diagnose failed:", errorStatus(err) ?? "", detail);
    return fail(502, "The AI couldn't be reached. Check your connection and try again.");
  }
}

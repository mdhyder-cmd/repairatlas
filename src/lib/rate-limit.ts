export type RateLimitResult = { ok: true } | { ok: false; retryAfterSec: number };

/**
 * Sliding-window limiter kept in memory. On serverless hosts each instance has
 * its own memory, so this is a speed bump against abuse, not a hard guarantee.
 */
export function createRateLimiter(opts: { limit: number; windowMs: number; now?: () => number }) {
  const { limit, windowMs, now = Date.now } = opts;
  const hits = new Map<string, number[]>();

  return {
    check(key: string): RateLimitResult {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((ts) => t - ts < windowMs);

      if (recent.length >= limit) {
        hits.set(key, recent);
        return { ok: false, retryAfterSec: Math.max(1, Math.ceil((recent[0] + windowMs - t) / 1000)) };
      }

      recent.push(t);
      hits.set(key, recent);

      if (hits.size > 5000) {
        for (const [k, list] of hits) {
          if (list.every((ts) => t - ts >= windowMs)) hits.delete(k);
        }
      }
      return { ok: true };
    },
  };
}

export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}

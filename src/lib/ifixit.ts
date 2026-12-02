import { z } from "zod";

export { IFIXIT_LICENSE } from "./ifixit-meta";
export const IFIXIT_API = "https://www.ifixit.com/api/2.0";

const IMAGE_HOST = "https://guide-images.cdn.ifixit.com/";
const SITE_HOST = "https://www.ifixit.com/";

export type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

export class IFixitError extends Error {
  constructor(public status: number) {
    super(`iFixit responded with ${status}`);
    this.name = "IFixitError";
  }
}

export type GuideSummary = {
  id: number;
  title: string;
  url: string;
  difficulty: string | null;
  time: string | null;
  image: string | null;
  device: string;
};

export type LineKind = "text" | "caution" | "warning" | "note" | "reminder";

export type GuideStep = {
  id: number;
  title: string;
  lines: { text: string; kind: LineKind; level: number }[];
  images: string[];
};

export type Guide = {
  id: number;
  title: string;
  url: string;
  difficulty: string | null;
  time: string | null;
  author: string;
  device: string;
  introduction: string;
  tools: string[];
  parts: string[];
  steps: GuideStep[];
};

const ImageSchema = z.object({ standard: z.string().optional() }).passthrough().nullish();

const SearchSchema = z.object({
  results: z.array(
    z
      .object({
        dataType: z.string(),
        guideid: z.number().optional(),
        title: z.string().optional(),
        url: z.string().optional(),
        difficulty: z.string().nullish(),
        time_required_max: z.number().nullish(),
        category: z.string().nullish(),
        image: ImageSchema,
      })
      .passthrough(),
  ),
});

const GuideSchema = z
  .object({
    guideid: z.number(),
    title: z.string(),
    url: z.string(),
    difficulty: z.string().nullish(),
    time_required: z.string().nullish(),
    category: z.string().nullish(),
    introduction_rendered: z.string().nullish(),
    author: z.object({ username: z.string() }).passthrough().nullish(),
    tools: z.array(z.object({ text: z.string() }).passthrough()).nullish(),
    parts: z.array(z.object({ text: z.string() }).passthrough()).nullish(),
    steps: z.array(
      z
        .object({
          stepid: z.number(),
          title: z.string().nullish(),
          lines: z.array(
            z
              .object({
                text_rendered: z.string().nullish(),
                bullet: z.string().nullish(),
                level: z.number().nullish(),
              })
              .passthrough(),
          ),
          media: z
            .object({
              type: z.string(),
              data: z.unknown(),
            })
            .passthrough()
            .nullish(),
        })
        .passthrough(),
    ),
  })
  .passthrough();

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  deg: "°",
  times: "×",
};

/** Turns iFixit's rendered HTML into plain text. The result is never injected as HTML. */
export function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|li|div|h\d)>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
      if (code[0] === "#") {
        const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
      }
      return ENTITIES[code.toLowerCase()] ?? match;
    })
    .replace(/\s+/g, " ")
    .trim();
}

export function formatSeconds(seconds: number | null | undefined): string | null {
  if (!seconds || seconds <= 0) return null;
  if (seconds < 3600) return `${Math.max(1, Math.round(seconds / 60))} min`;
  const hours = Math.round((seconds / 3600) * 2) / 2;
  return `up to ${hours} ${hours === 1 ? "hour" : "hours"}`;
}

function lineKind(bullet: string | null | undefined): LineKind {
  switch (bullet) {
    case "icon_caution":
      return "caution";
    case "icon_warning":
      return "warning";
    case "icon_note":
      return "note";
    case "icon_reminder":
      return "reminder";
    default:
      return "text";
  }
}

const safeImage = (url: unknown): string | null =>
  typeof url === "string" && url.startsWith(IMAGE_HOST) ? url : null;

const safeSiteUrl = (url: string): string | null => (url.startsWith(SITE_HOST) ? url : null);

function stepImages(media: { type: string; data: unknown } | null | undefined): string[] {
  if (!media || media.type !== "image" || !Array.isArray(media.data)) return [];
  return media.data
    .map((d) => safeImage((d as { standard?: unknown })?.standard))
    .filter((u): u is string => u !== null)
    .slice(0, 3);
}

/**
 * iFixit's search needs every word to match, so filler words like "repair" or
 * "internal" make it find nothing. These are dropped or swapped for the words
 * iFixit's guide titles actually use.
 */
const FILLER_WORDS = new Set([
  "repair", "repairs", "repairing", "fix", "fixing", "how", "to", "test", "testing", "the", "a", "an",
  "internal", "inside", "issue", "problem", "broken", "faulty", "damaged", "failure", "guide",
]);
const SYNONYMS: Record<string, string> = {
  smartphone: "phone",
  mobile: "phone",
  cellphone: "phone",
  wiring: "wire",
  wires: "wire",
};

const MAX_VARIANTS = 5;

/** Query variants from most to least specific, used when a search finds nothing. */
export function queryVariants(query: string): string[] {
  const words = query.trim().replace(/\s+/g, " ").split(" ").filter(Boolean);
  const plain = words
    .map((w) => SYNONYMS[w.toLowerCase()] ?? w)
    .filter((w) => !FILLER_WORDS.has(w.toLowerCase()));
  const noModel = plain.filter((w) => !/\d/.test(w));
  const variants = [
    words.join(" "),
    plain.join(" "),
    noModel.join(" "),
    noModel.slice(-3).join(" "),
    noModel.slice(-2).join(" "),
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of variants) {
    const key = v.toLowerCase().slice(0, 100);
    if (key.length < 3 || seen.has(key)) continue;
    seen.add(key);
    out.push(v.slice(0, 100));
  }
  return out.slice(0, MAX_VARIANTS);
}

export async function searchGuides(query: string, fetchFn: FetchFn = fetch): Promise<GuideSummary[]> {
  for (const q of queryVariants(query)) {
    const res = await fetchFn(`${IFIXIT_API}/search/${encodeURIComponent(q)}?filter=guide&limit=10`, {
      headers: { accept: "application/json" },
    });
    if (!res.ok) throw new IFixitError(res.status);
    const parsed = SearchSchema.safeParse(await res.json());
    if (!parsed.success) throw new IFixitError(502);

    const guides: GuideSummary[] = [];
    for (const r of parsed.data.results) {
      if (r.dataType !== "guide" || !r.guideid || !r.title || !r.url) continue;
      const url = safeSiteUrl(r.url);
      if (!url) continue;
      guides.push({
        id: r.guideid,
        title: htmlToText(r.title),
        url,
        difficulty: r.difficulty ?? null,
        time: formatSeconds(r.time_required_max),
        image: safeImage(r.image?.standard),
        device: r.category ?? "",
      });
      if (guides.length === 5) break;
    }
    if (guides.length > 0) return guides;
  }
  return [];
}

export async function getGuide(id: number, fetchFn: FetchFn = fetch): Promise<Guide> {
  if (!Number.isInteger(id) || id <= 0) throw new IFixitError(400);
  const res = await fetchFn(`${IFIXIT_API}/guides/${id}`, { headers: { accept: "application/json" } });
  if (!res.ok) throw new IFixitError(res.status);
  const parsed = GuideSchema.safeParse(await res.json());
  if (!parsed.success) throw new IFixitError(502);
  const g = parsed.data;

  const url = safeSiteUrl(g.url);
  if (!url) throw new IFixitError(502);

  return {
    id: g.guideid,
    title: htmlToText(g.title),
    url,
    difficulty: g.difficulty ?? null,
    time: g.time_required?.trim() || null,
    author: g.author?.username ?? "iFixit contributors",
    device: g.category ?? "",
    introduction: htmlToText(g.introduction_rendered),
    tools: (g.tools ?? []).map((t) => t.text.trim()).filter(Boolean),
    parts: (g.parts ?? []).map((p) => p.text.trim()).filter(Boolean),
    steps: g.steps.map((s, i) => ({
      id: s.stepid,
      title: htmlToText(s.title) || `Step ${i + 1}`,
      lines: s.lines
        .map((l) => ({ text: htmlToText(l.text_rendered), kind: lineKind(l.bullet), level: l.level ?? 0 }))
        .filter((l) => l.text.length > 0),
      images: stepImages(s.media),
    })),
  };
}

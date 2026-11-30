export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_EDGE_PX = 1024;

/** Types a browser can usually decode. HEIC/HEIF decode only on Safari. */
export const ACCEPTED_INPUT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

export type FileCheck = { ok: true } | { ok: false; error: string };

export function checkImageFile(file: { type: string; size: number; name?: string }): FileCheck {
  const type = file.type.toLowerCase();
  const looksHeic = /\.(heic|heif)$/i.test(file.name ?? "");
  if (!(ACCEPTED_INPUT_TYPES as readonly string[]).includes(type) && !(type === "" && looksHeic)) {
    return { ok: false, error: "That file isn't a photo we can read. Use a JPEG, PNG, WebP or HEIC image." };
  }
  if (file.size === 0) {
    return { ok: false, error: "That photo is empty. Try taking it again." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "That photo is over 15 MB. Pick a smaller one or take a new photo." };
  }
  return { ok: true };
}

/** Scales a size down to fit within `max` on its long side. Never scales up. */
export function fitWithin(width: number, height: number, max = MAX_EDGE_PX): { width: number; height: number } {
  if (width <= 0 || height <= 0) throw new Error("Image has no size.");
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** Detects the real image type from the first bytes, ignoring what the client claims. */
export function sniffImageType(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

/** Decodes base64 image data and confirms it really is the claimed image type. */
export function decodeImagePayload(
  data: string,
  claimedType: string,
): { ok: true; bytes: Uint8Array } | { ok: false; error: string } {
  if (data.length % 4 !== 0 || !BASE64_RE.test(data)) {
    return { ok: false, error: "The photo data is damaged. Try again." };
  }
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const realType = sniffImageType(bytes);
  if (!realType || realType !== claimedType) {
    return { ok: false, error: "That doesn't look like a valid photo." };
  }
  return { ok: true, bytes };
}

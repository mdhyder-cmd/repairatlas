import { describe, expect, it } from "vitest";
import { checkImageFile, decodeImagePayload, fitWithin, MAX_UPLOAD_BYTES, sniffImageType } from "./image";

const b64 = (bytes: number[]) => btoa(String.fromCharCode(...bytes));
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const WEBP = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];

describe("checkImageFile", () => {
  it("accepts common photo types", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp", "image/heic"]) {
      expect(checkImageFile({ type, size: 1000 }).ok).toBe(true);
    }
  });

  it("accepts HEIC files that arrive without a type", () => {
    expect(checkImageFile({ type: "", size: 1000, name: "IMG_0001.HEIC" }).ok).toBe(true);
  });

  it("rejects other files", () => {
    expect(checkImageFile({ type: "application/pdf", size: 1000 }).ok).toBe(false);
    expect(checkImageFile({ type: "image/svg+xml", size: 1000 }).ok).toBe(false);
  });

  it("rejects empty and oversized files", () => {
    expect(checkImageFile({ type: "image/jpeg", size: 0 }).ok).toBe(false);
    expect(checkImageFile({ type: "image/jpeg", size: MAX_UPLOAD_BYTES + 1 }).ok).toBe(false);
  });
});

describe("fitWithin", () => {
  it("shrinks the long side to the limit and keeps the shape", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1024, height: 768 });
    expect(fitWithin(3000, 4000)).toEqual({ width: 768, height: 1024 });
  });

  it("never scales up", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });

  it("rejects zero sizes", () => {
    expect(() => fitWithin(0, 100)).toThrow();
  });
});

describe("sniffImageType and decodeImagePayload", () => {
  it("detects real types from magic bytes", () => {
    expect(sniffImageType(new Uint8Array(JPEG))).toBe("image/jpeg");
    expect(sniffImageType(new Uint8Array(PNG))).toBe("image/png");
    expect(sniffImageType(new Uint8Array(WEBP))).toBe("image/webp");
    expect(sniffImageType(new Uint8Array([1, 2, 3, 4]))).toBeNull();
  });

  it("accepts data that matches its claimed type", () => {
    expect(decodeImagePayload(b64(JPEG), "image/jpeg").ok).toBe(true);
  });

  it("rejects a PNG pretending to be a JPEG", () => {
    expect(decodeImagePayload(b64(PNG), "image/jpeg").ok).toBe(false);
  });

  it("rejects non-base64 data", () => {
    expect(decodeImagePayload("not base64!!", "image/jpeg").ok).toBe(false);
    expect(decodeImagePayload(btoa("<script>alert(1)</script>"), "image/jpeg").ok).toBe(false);
  });
});

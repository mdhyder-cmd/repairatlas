import { fitWithin, MAX_EDGE_PX } from "./image";

export type PreparedPhoto = {
  /** Base64 JPEG without the data: prefix. */
  data: string;
  mimeType: "image/jpeg";
  width: number;
  height: number;
  /** Object URL for the on-screen preview. Revoke it when done. */
  previewUrl: string;
};

/** Decodes, rotates per EXIF, shrinks to 1024 px and re-encodes as JPEG. Browser only. */
export async function preparePhoto(file: Blob): Promise<PreparedPhoto> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This browser can't open that photo. Try a JPEG or PNG, or take a new photo.");
  }

  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_EDGE_PX);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser blocked image processing.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Couldn't compress the photo."))),
      "image/jpeg",
      0.85,
    ),
  );

  const data = await blobToBase64(blob);
  return { data, mimeType: "image/jpeg", width, height, previewUrl: URL.createObjectURL(blob) };
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = () => reject(new Error("Couldn't read the photo."));
    reader.readAsDataURL(blob);
  });
}

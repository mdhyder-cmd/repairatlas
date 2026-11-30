"use client";

import { Camera, ImageUp, RotateCcw } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import type { ReactNode } from "react";

type Props = {
  previewUrl: string | null;
  scanning: boolean;
  locked: boolean;
  onFile: (file: File) => void;
  onClear: () => void;
  /** Drawn on top of the photo, e.g. the specimen tag. */
  children?: ReactNode;
};

/** The zinc slab the broken device is laid on. Handles camera, upload and drag-and-drop. */
export function Slab({ previewUrl, scanning, locked, onFile, onClear, children }: Props) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = (input: HTMLInputElement | null) => {
    const file = input?.files?.[0];
    if (file) onFile(file);
    if (input) input.value = "";
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (locked) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  return (
    <div
      className={`slab relative flex w-full flex-col overflow-hidden rounded-[16px] lg:h-full lg:min-h-[34rem] ${
        previewUrl ? "" : "aspect-[4/5] sm:aspect-[5/6] lg:aspect-auto"
      } ${dragging ? "ring-2 ring-volt" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!locked) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => pick(e.currentTarget)}
      />
      <input
        ref={libraryRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => pick(e.currentTarget)}
      />

      {previewUrl ? (
        <div
          className={`relative flex flex-1 items-center justify-center p-4 sm:p-6 lg:min-h-0 ${children ? "lg:pb-52" : ""}`}
        >
          {/* A blob: URL from the user's own photo, so next/image adds nothing here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Your photo of the broken device"
            className="max-h-[60vh] max-w-full rounded-[10px] object-contain shadow-[0_14px_30px_-12px_oklch(0_0_0/0.8)] lg:max-h-full"
          />
          {scanning && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="scan-arc absolute inset-x-0 top-0 h-[10%]">
                <div className="absolute inset-x-0 bottom-0 h-px bg-volt shadow-[0_0_18px_4px_oklch(0.88_0.21_138/0.55)]" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-volt/15" />
              </div>
            </div>
          )}
          {!locked && (
            <button
              type="button"
              onClick={onClear}
              className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ground-deep/85 px-3 py-1.5 text-sm text-bone-dim backdrop-blur-sm transition-colors hover:text-bone"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Change photo
            </button>
          )}
        </div>
      ) : locked ? (
        <div className="flex flex-1 items-start justify-center p-8 pt-16 text-center">
          <p className="max-w-[26ch] text-bone-dim">No photo on the slab. The lab is working from your description.</p>
        </div>
      ) : (
        <div className="m-4 flex flex-1 flex-col items-center justify-center gap-6 rounded-[12px] border-2 border-dashed border-seam p-6 text-center sm:m-6">
          <div className="max-w-[22ch]">
            <p className="nameplate text-3xl text-bone sm:text-4xl">Lay the patient on the slab</p>
            <p className="mt-3 text-bone-dim">A clear photo of the broken device. Show any damage, labels or model numbers.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              disabled={locked}
              className="pointer-fine:hidden inline-flex min-h-12 items-center gap-2 rounded-full bg-bone px-5 font-bold text-ground-deep transition-colors hover:bg-white disabled:opacity-50"
            >
              <Camera className="size-5" aria-hidden="true" />
              Take a photo
            </button>
            <button
              type="button"
              onClick={() => libraryRef.current?.click()}
              disabled={locked}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-bone-faint px-5 font-bold text-bone transition-colors hover:border-bone disabled:opacity-50"
            >
              <ImageUp className="size-5" aria-hidden="true" />
              Upload a photo
            </button>
          </div>
          <p className="hidden text-sm text-bone-faint pointer-fine:block">or drop an image here</p>
        </div>
      )}

      {children}
    </div>
  );
}

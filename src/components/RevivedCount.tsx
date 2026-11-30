"use client";

import { HeartPulse } from "lucide-react";
import { useRevivedCount } from "./useRevived";

/** Shown in the header once this browser has revived at least one device. */
export function RevivedCount() {
  const count = useRevivedCount();
  if (count === 0) return null;
  return (
    <p className="inline-flex items-center gap-2 font-bold text-volt">
      <HeartPulse className="size-4" aria-hidden="true" />
      <span className="tabular-nums">{count}</span>
      {count === 1 ? "device" : "devices"} brought back to life on this browser
    </p>
  );
}

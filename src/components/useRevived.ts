"use client";

import { useSyncExternalStore } from "react";
import { addRevived, readRevived } from "@/lib/revival";

const EVENT = "repairatlas:revived";

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useRevivedCount(): number {
  return useSyncExternalStore(subscribe, () => readRevived(storage()), () => 0);
}

export function markRevived(): number {
  const n = addRevived(storage());
  window.dispatchEvent(new Event(EVENT));
  return n;
}

/** Counts devices the user brought back to life. Stored only in this browser. */

export const REVIVED_KEY = "repairatlas:revived";

type Store = Pick<Storage, "getItem" | "setItem">;

export function readRevived(store: Store | null): number {
  if (!store) return 0;
  try {
    const n = Number.parseInt(store.getItem(REVIVED_KEY) ?? "0", 10);
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function addRevived(store: Store | null): number {
  const next = readRevived(store) + 1;
  try {
    store?.setItem(REVIVED_KEY, String(next));
  } catch {
    // Private mode or full storage: the celebration still shows, the count just doesn't persist.
  }
  return next;
}

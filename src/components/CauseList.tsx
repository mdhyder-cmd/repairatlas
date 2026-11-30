import { ChevronRight, Crosshair, Sparkles } from "lucide-react";
import { toPercentages, type RankedCause } from "@/lib/ranking";

export function CauseList({
  causes,
  selectedId,
  markedIds,
  highlightId,
  onSelect,
  onShowOnPhoto,
}: {
  causes: RankedCause[];
  selectedId: string | null;
  /** Causes that have parts marked on the photo. */
  markedIds: ReadonlySet<string>;
  /** The cause whose parts are currently drawn on the photo. */
  highlightId: string | null;
  onSelect: (cause: RankedCause) => void;
  onShowOnPhoto: (cause: RankedCause) => void;
}) {
  const percents = toPercentages(causes.map((c) => c.score));

  return (
    <ol className="divide-y divide-seam">
      {causes.map((c, i) => {
        const selected = c.id === selectedId;
        const marked = markedIds.has(c.id);
        const onPhoto = marked && c.id === highlightId;
        return (
          <li key={c.id} className="py-4 first:pt-0 last:pb-0">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-lg font-bold leading-snug">{c.title}</h3>
              <span className="shrink-0 text-lg font-bold tabular-nums text-volt">{percents[i]}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ground-deep" aria-hidden="true">
              <div
                className="h-full rounded-full bg-volt-deep transition-[width] duration-500 ease-[var(--ease-out-expo)]"
                style={{ width: `${percents[i]}%` }}
              />
            </div>
            <p className="mt-2 text-bone-dim">{c.why}</p>
            {c.quickCheck && (
              <p className="mt-3 flex gap-2 text-sm">
                <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-full bg-panel-raised px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-bone-dim">
                  <Sparkles className="size-3" aria-hidden="true" />
                  AI tip
                </span>
                <span>{c.quickCheck}</span>
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelect(c)}
                aria-pressed={selected}
                className={`inline-flex min-h-11 items-center gap-1 rounded-full px-4 font-bold transition-colors ${
                  selected ? "bg-bone text-ground-deep" : "border border-seam text-bone hover:border-bone-faint"
                }`}
              >
                {selected ? "Showing repair guides" : "Find repair guides"}
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
              {marked && (
                <button
                  type="button"
                  onClick={() => onShowOnPhoto(c)}
                  aria-pressed={onPhoto}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 font-bold transition-colors ${
                    onPhoto ? "text-volt" : "text-bone-dim hover:text-bone"
                  }`}
                >
                  <Crosshair className="size-4" aria-hidden="true" />
                  {onPhoto ? "Marked on your photo" : "Show on photo"}
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

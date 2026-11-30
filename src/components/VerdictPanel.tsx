import { Clock, Gauge, MapPin, Package, Recycle, Store, ThumbsUp, Wrench } from "lucide-react";
import type { RankedCause } from "@/lib/ranking";
import type { Difficulty } from "@/lib/schema";
import {
  DIFFICULTY_LABEL,
  formatMinutes,
  PART_COST_LABEL,
  repairVerdict,
  type VerdictKind,
} from "@/lib/verdict";

const MAPS = "https://www.google.com/maps/search/";

const LOOK: Record<VerdictKind, { icon: typeof ThumbsUp; chip: string }> = {
  fix: { icon: ThumbsUp, chip: "bg-volt text-volt-ink" },
  try: { icon: Wrench, chip: "bg-bone text-ground-deep" },
  pro: { icon: Store, chip: "bg-amber text-amber-ink" },
  recycle: { icon: Recycle, chip: "bg-bone-faint text-ground-deep" },
};

/**
 * Fix-or-recycle verdict for one cause. When an iFixit guide is open, its real
 * difficulty and time replace the AI's estimates, and the label says so.
 */
export function VerdictPanel({
  cause,
  device,
  guide,
}: {
  cause: RankedCause;
  device: string;
  guide: { difficulty: Difficulty | null; time: string | null } | null;
}) {
  const difficulty = guide?.difficulty ?? cause.difficulty;
  const fromGuide = guide?.difficulty != null;
  const verdict = repairVerdict(difficulty, cause.partCost);
  const { icon: Icon, chip } = LOOK[verdict.kind];
  const time = guide?.time ?? formatMinutes(cause.minutes);

  return (
    <section aria-labelledby="verdict-title" className="rounded-[12px] bg-panel-raised p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-full ${chip}`}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 id="verdict-title" className="nameplate text-3xl">
            {verdict.title}
          </h3>
          <p className="mt-1">{verdict.reason}</p>
        </div>
      </div>

      <dl className="mt-4 flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap sm:gap-x-6">
        <div className="flex items-center gap-2">
          <Gauge className="size-4 shrink-0 text-bone-faint" aria-hidden="true" />
          <dt className="sr-only">Difficulty</dt>
          <dd>
            {DIFFICULTY_LABEL[difficulty]}{" "}
            <span className="text-bone-faint">({fromGuide ? "iFixit guide" : "AI estimate"})</span>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="size-4 shrink-0 text-bone-faint" aria-hidden="true" />
          <dt className="sr-only">Time</dt>
          <dd>
            {time} <span className="text-bone-faint">({guide?.time ? "iFixit guide" : "AI estimate"})</span>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <Package className="size-4 shrink-0 text-bone-faint" aria-hidden="true" />
          <dt className="sr-only">Part cost</dt>
          <dd>
            {PART_COST_LABEL[cause.partCost]} <span className="text-bone-faint">(AI estimate)</span>
          </dd>
        </div>
      </dl>

      {(verdict.kind === "pro" || verdict.kind === "recycle") && (
        <div className="mt-4 border-t border-seam pt-4">
          {verdict.kind === "recycle" && (
            <p className="text-bone-dim">
              Don&apos;t put it in the bin. Electronics hold metals that can be recovered and batteries that can start
              fires in rubbish trucks. Take it to an e-waste collection point or a shop take-back scheme. If it has a
              battery you can remove without tools, take it out and tape over the metal ends.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={`${MAPS}${encodeURIComponent(`${device} repair shop near me`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-bone px-4 font-bold text-ground-deep transition-colors hover:bg-white"
            >
              <MapPin className="size-4" aria-hidden="true" />
              Find a repair shop
            </a>
            {verdict.kind === "recycle" && (
              <a
                href={`${MAPS}${encodeURIComponent("e-waste recycling near me")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-bone-faint px-4 font-bold text-bone transition-colors hover:border-bone"
              >
                <Recycle className="size-4" aria-hidden="true" />
                Find e-waste recycling
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

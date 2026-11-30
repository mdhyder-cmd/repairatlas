import { OctagonX, ShieldCheck, TriangleAlert, MapPin, Recycle } from "lucide-react";
import type { SafetyVerdict } from "@/lib/schema";

const MAPS = "https://www.google.com/maps/search/";

/** The danger check verdict. STOP replaces the whole repair procedure. */
export function DangerPanel({ verdict, device }: { verdict: SafetyVerdict; device: string }) {
  if (verdict.level === "stop") {
    const stops = verdict.findings.filter((f) => f.level === "stop");
    return (
      <section aria-labelledby="stop-title" className="overflow-hidden rounded-[14px] bg-hazard text-hazard-ink">
        <div className="flex items-start gap-4 p-5 sm:p-6">
          <OctagonX className="mt-1 size-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="stop-title" className="nameplate text-4xl sm:text-5xl">
              Stop. Don&apos;t repair this at home.
            </h2>
            <p className="mt-2 text-lg">This needs a professional. Here&apos;s why, and what to do right now.</p>
          </div>
        </div>
        <ul className="space-y-px bg-hazard-ink/15">
          {stops.map((f) => (
            <li key={f.ruleId} className="bg-hazard px-5 py-4 sm:px-6">
              <p className="font-bold">{f.reason}</p>
              <p className="mt-1">{f.advice}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3 bg-ground-deep/25 p-5 sm:px-6">
          <a
            href={`${MAPS}${encodeURIComponent(`${device} repair shop near me`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-hazard-ink px-5 font-bold text-hazard transition-opacity hover:opacity-90"
          >
            <MapPin className="size-5" aria-hidden="true" />
            Find a repair shop
          </a>
          <a
            href={`${MAPS}${encodeURIComponent("e-waste recycling near me")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-hazard-ink/70 px-5 font-bold text-hazard-ink transition-colors hover:bg-hazard-ink/10"
          >
            <Recycle className="size-5" aria-hidden="true" />
            Recycle it safely
          </a>
        </div>
      </section>
    );
  }

  if (verdict.level === "caution") {
    return (
      <section aria-labelledby="caution-title" className="rounded-[14px] bg-amber p-5 text-amber-ink sm:p-6">
        <div className="flex items-center gap-3">
          <TriangleAlert className="size-7 shrink-0" aria-hidden="true" />
          <h2 id="caution-title" className="nameplate text-3xl">
            Careful. Read this before you start.
          </h2>
        </div>
        <ul className="mt-4 space-y-3">
          {verdict.findings.map((f) => (
            <li key={f.ruleId}>
              <span className="font-bold">{f.reason}</span> {f.advice}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section aria-labelledby="ok-title" className="flex items-start gap-3 rounded-[14px] bg-panel p-5 sm:p-6">
      <ShieldCheck className="mt-0.5 size-7 shrink-0 text-volt" aria-hidden="true" />
      <div>
        <h2 id="ok-title" className="nameplate text-3xl">
          No special dangers found
        </h2>
        <p className="mt-1 text-bone-dim">Still work slowly, keep screws in order and take photos as you go.</p>
      </div>
    </section>
  );
}

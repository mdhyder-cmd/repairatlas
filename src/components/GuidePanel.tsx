"use client";

import { ArrowLeft, ExternalLink, HeartPulse, Info, LoaderCircle, TriangleAlert, Wrench } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Guide, GuideSummary, LineKind } from "@/lib/ifixit";
import { IFIXIT_LICENSE, IFIXIT_LICENSE_URL } from "@/lib/ifixit-meta";
import type { RankedCause } from "@/lib/ranking";
import { parseIFixitDifficulty } from "@/lib/verdict";
import { markRevived, useRevivedCount } from "./useRevived";
import { VerdictPanel } from "./VerdictPanel";

type Load<T> = { state: "loading" } | { state: "error"; message: string } | { state: "ready"; data: T };

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? "Something went wrong.");
  return body as T;
}

function useLoad<T>(url: string | null, pick: (body: never) => T): Load<T> | null {
  const [result, setResult] = useState<{ url: string; load: Load<T> } | null>(null);

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    getJson<never>(url, controller.signal)
      .then((body) => setResult({ url, load: { state: "ready", data: pick(body) } }))
      .catch((err: Error) => {
        if (!controller.signal.aborted) setResult({ url, load: { state: "error", message: err.message } });
      });
    return () => controller.abort();
    // `pick` is a static selector; re-running on its identity would refetch every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  if (!url) return null;
  return result?.url === url ? result.load : { state: "loading" };
}

const aiTip = (
  <span className="mr-2 rounded-full bg-panel-raised px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-bone-dim">
    AI tip
  </span>
);

export function GuidePanel({ cause, device }: { cause: RankedCause; device: string }) {
  const query = cause.ifixitQuery;
  const [openId, setOpenId] = useState<number | null>(null);
  const list = useLoad(`/api/guides?q=${encodeURIComponent(query)}`, (b: { guides: GuideSummary[] }) => b.guides);

  if (openId !== null) {
    return <GuideChecklist id={openId} cause={cause} device={device} onBack={() => setOpenId(null)} />;
  }

  let body;
  if (!list || list.state === "loading") {
    body = (
      <p className="flex items-center gap-2 text-bone-dim" role="status">
        <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
        Searching iFixit for &ldquo;{query}&rdquo;…
      </p>
    );
  } else if (list.state === "error" || list.data.length === 0) {
    body = (
      <div className="space-y-3">
        <p className="text-bone-dim">
          {list.state === "error" ? list.message : `iFixit has no guide for “${query}” yet.`} Try the quick check
          below, or search iFixit yourself.
        </p>
        {cause.quickCheck && (
          <p>
            {aiTip}
            {cause.quickCheck}
          </p>
        )}
        <a
          href={`https://www.ifixit.com/Search?query=${encodeURIComponent(query)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-volt underline"
        >
          Search iFixit <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </div>
    );
  } else {
    body = (
      <div>
        <h3 className="mb-3 font-bold">Pick a repair guide</h3>
        <ul className="space-y-3">
          {list.data.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                onClick={() => setOpenId(g.id)}
                className="flex w-full items-center gap-4 rounded-[12px] bg-panel-raised p-3 text-left transition-colors hover:bg-seam"
              >
                {g.image ? (
                  <Image
                    src={g.image}
                    alt=""
                    width={96}
                    height={72}
                    unoptimized
                    className="h-[72px] w-24 shrink-0 rounded-[8px] object-cover"
                  />
                ) : (
                  <span className="grid h-[72px] w-24 shrink-0 place-items-center rounded-[8px] bg-ground-deep">
                    <Wrench className="size-6 text-bone-faint" aria-hidden="true" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block font-bold leading-snug">{g.title}</span>
                  <span className="mt-1 flex flex-wrap gap-x-3 text-sm text-bone-dim">
                    {g.difficulty && <span>{g.difficulty}</span>}
                    {g.time && <span>{g.time}</span>}
                    {g.device && <span>{g.device}</span>}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <VerdictPanel cause={cause} device={device} guide={null} />
      {body}
    </div>
  );
}

const LINE_STYLE: Record<LineKind, string> = {
  text: "",
  caution: "text-amber font-bold",
  warning: "text-amber font-bold",
  note: "text-bone-dim",
  reminder: "text-bone-dim",
};

function GuideChecklist({
  id,
  cause,
  device,
  onBack,
}: {
  id: number;
  cause: RankedCause;
  device: string;
  onBack: () => void;
}) {
  const load = useLoad(`/api/guides/${id}`, (b: { guide: Guide }) => b.guide);
  const [done, setDone] = useState<Set<number>>(new Set());

  const back = (
    <button type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-1 font-bold text-bone-dim hover:text-bone">
      <ArrowLeft className="size-4" aria-hidden="true" />
      All guides
    </button>
  );

  if (!load || load.state === "loading") {
    return (
      <div className="space-y-4">
        {back}
        <p className="flex items-center gap-2 text-bone-dim" role="status">
          <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          Opening the guide…
        </p>
      </div>
    );
  }

  if (load.state === "error") {
    return (
      <div className="space-y-4">
        {back}
        <p className="text-bone-dim">{load.message}</p>
      </div>
    );
  }

  const guide = load.data;
  const toggle = (stepId: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      return next;
    });

  return (
    <div className="space-y-5">
      {back}
      <header>
        <h3 className="text-2xl font-bold leading-tight">{guide.title}</h3>
        <p className="mt-2 text-sm text-bone-dim">
          From iFixit, guide by {guide.author}. Licensed{" "}
          <a href={IFIXIT_LICENSE_URL} target="_blank" rel="noopener noreferrer" className="underline">
            {IFIXIT_LICENSE}
          </a>
          .{" "}
          <a href={guide.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-volt underline">
            Open the original <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </p>
        {guide.tools.length > 0 && (
          <p className="mt-3 text-sm">
            <span className="font-bold">Tools: </span>
            <span className="text-bone-dim">{guide.tools.join(", ")}</span>
          </p>
        )}
      </header>

      <VerdictPanel
        cause={cause}
        device={device}
        guide={{ difficulty: parseIFixitDifficulty(guide.difficulty), time: guide.time }}
      />

      <p className="font-bold tabular-nums" role="status">
        {done.size} of {guide.steps.length} steps done
      </p>

      <ol className="space-y-4">
        {guide.steps.map((step, i) => {
          const checked = done.has(step.id);
          return (
            <li key={step.id} className={`rounded-[12px] bg-panel-raised p-4 transition-opacity ${checked ? "opacity-60" : ""}`}>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(step.id)}
                  className="mt-1 size-5 shrink-0 accent-[var(--color-volt)]"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-bold">
                      <span className="mr-1.5 tabular-nums text-bone-faint">{i + 1}.</span>
                      {step.title}
                    </span>
                    <span className="rounded-full bg-ground-deep px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-bone-dim">
                      From iFixit
                    </span>
                  </span>
                </span>
              </label>
              {step.lines.length > 0 && (
                <ul className="mt-3 space-y-1.5 pl-8">
                  {step.lines.map((line, j) => (
                    <li key={j} className={`flex gap-2 ${LINE_STYLE[line.kind]}`} style={{ marginLeft: `${line.level}rem` }}>
                      {line.kind === "caution" || line.kind === "warning" ? (
                        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      ) : line.kind !== "text" ? (
                        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      ) : null}
                      <span>{line.text}</span>
                    </li>
                  ))}
                </ul>
              )}
              {step.images.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2 pl-8 sm:grid-cols-3">
                  {step.images.map((src) => (
                    <Image
                      key={src}
                      src={src}
                      alt={`Step ${i + 1}: ${step.title}`}
                      width={592}
                      height={444}
                      unoptimized
                      className="h-auto w-full rounded-[8px] bg-ground-deep"
                    />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <Revival allDone={done.size === guide.steps.length && guide.steps.length > 0} />
    </div>
  );
}

/** The end of the procedure: the user reports the patient is alive. */
function Revival({ allDone }: { allDone: boolean }) {
  const [revived, setRevived] = useState(false);
  const total = useRevivedCount();

  if (revived) {
    return (
      <section className="rounded-[14px] bg-volt p-5 text-volt-ink sm:p-6" role="status">
        <p className="nameplate text-5xl sm:text-6xl">It&apos;s alive!</p>
        <p className="mt-2 text-lg font-bold">
          {total === 1
            ? "Your first device brought back to life on this browser."
            : `That's ${total} devices brought back to life on this browser.`}{" "}
          One less thing in the bin.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-[14px] bg-panel-raised p-5 sm:p-6">
      <h3 className="nameplate text-3xl">Did it work?</h3>
      <p className="mt-1 text-bone-dim">
        {allDone ? "All steps done. Plug it in or power it on and test it." : "When you're done, test the device and tell the lab."}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={() => {
            markRevived();
            setRevived(true);
          }}
          className={`inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-bold transition-colors ${
            allDone ? "bg-volt text-volt-ink hover:bg-[oklch(0.92_0.2_138)]" : "border border-volt text-volt hover:bg-volt/10"
          }`}
        >
          <HeartPulse className="size-5" aria-hidden="true" />
          It works again
        </button>
        <p className="text-sm text-bone-dim">Still broken? Try the next likely cause, or find a repair shop.</p>
      </div>
    </section>
  );
}

"use client";

import { ArrowLeft, Clock, ExternalLink, Gauge, Info, LoaderCircle, TriangleAlert, Wrench } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Guide, GuideSummary, LineKind } from "@/lib/ifixit";
import { IFIXIT_LICENSE, IFIXIT_LICENSE_URL } from "@/lib/ifixit-meta";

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

export function GuidePanel({ query, fallbackTip }: { query: string; fallbackTip: string }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const list = useLoad(`/api/guides?q=${encodeURIComponent(query)}`, (b: { guides: GuideSummary[] }) => b.guides);

  if (openId !== null) {
    return <GuideChecklist id={openId} onBack={() => setOpenId(null)} />;
  }

  if (!list || list.state === "loading") {
    return (
      <p className="flex items-center gap-2 text-bone-dim" role="status">
        <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
        Searching iFixit for &ldquo;{query}&rdquo;…
      </p>
    );
  }

  if (list.state === "error" || list.data.length === 0) {
    return (
      <div className="space-y-3">
        <p className="text-bone-dim">
          {list.state === "error"
            ? list.message
            : `iFixit has no guide for “${query}” yet.`}{" "}
          Try the quick check below, or search iFixit yourself.
        </p>
        {fallbackTip && (
          <p>
            <span className="mr-2 rounded-full bg-panel-raised px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-bone-dim">
              AI tip
            </span>
            {fallbackTip}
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
  }

  return (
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
  );
}

const LINE_STYLE: Record<LineKind, string> = {
  text: "",
  caution: "text-amber font-bold",
  warning: "text-amber font-bold",
  note: "text-bone-dim",
  reminder: "text-bone-dim",
};

function GuideChecklist({ id, onBack }: { id: number; onBack: () => void }) {
  const load = useLoad(`/api/guides/${id}`, (b: { guide: Guide }) => b.guide);
  const [done, setDone] = useState<Set<number>>(new Set());

  const back = (
    <button type="button" onClick={onBack} className="inline-flex items-center gap-1 font-bold text-bone-dim hover:text-bone">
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
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {guide.difficulty && (
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="size-4 text-bone-faint" aria-hidden="true" /> {guide.difficulty}
            </span>
          )}
          {guide.time && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-bone-faint" aria-hidden="true" /> {guide.time}
            </span>
          )}
          <span className="tabular-nums" role="status">
            {done.size} of {guide.steps.length} steps done
          </span>
        </div>
        {guide.tools.length > 0 && (
          <p className="mt-3 text-sm">
            <span className="font-bold">Tools: </span>
            <span className="text-bone-dim">{guide.tools.join(", ")}</span>
          </p>
        )}
      </header>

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
                      className="h-auto w-full rounded-[8px]"
                    />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

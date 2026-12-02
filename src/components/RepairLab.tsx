"use client";

import { LoaderCircle, RotateCcw, Zap } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { checkImageFile } from "@/lib/image";
import { preparePhoto, type PreparedPhoto } from "@/lib/image-browser";
import { rankCauses, type RankedCause } from "@/lib/ranking";
import { checkSafety, repairAllowed } from "@/lib/safety";
import { SAMPLES, type Sample } from "@/lib/samples";
import type { Answer, DiagnoseResponse } from "@/lib/schema";
import { CauseList } from "./CauseList";
import { SamplePicker } from "./SamplePicker";
import { DangerPanel } from "./DangerPanel";
import { DoctorQuestions } from "./DoctorQuestions";
import { GuidePanel } from "./GuidePanel";
import { Slab } from "./Slab";
import { SpecimenTag } from "./SpecimenTag";
import { Station } from "./Station";

type Phase =
  | { kind: "intake" }
  | { kind: "scanning" }
  | { kind: "result"; result: DiagnoseResponse; sample?: Sample }
  | { kind: "error"; message: string };

/** Long enough for the scan arc to sweep once, so a sample still feels like a diagnosis. */
const SAMPLE_SCAN_MS = 1600;

const EXAMPLES = [
  "Toaster clicks down but never heats",
  "Phone won't charge with any cable",
  "Fan hums but the blades don't spin",
  "Laptop shows nothing when I press power",
];

const SCAN_LINES = ["Examining the patient…", "Checking for danger…", "Writing up the likely causes…"];
const MAX_DESCRIPTION = 1000;

export function RepairLab() {
  const [photo, setPhoto] = useState<PreparedPhoto | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "intake" });
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [selectedCauseId, setSelectedCauseId] = useState<string | null>(null);
  const [pointedCauseId, setPointedCauseId] = useState<string | null>(null);
  const [scanLine, setScanLine] = useState(0);
  const repairRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const slabRef = useRef<HTMLDivElement>(null);

  const scanning = phase.kind === "scanning";
  const result = phase.kind === "result" ? phase.result : null;

  useEffect(() => {
    if (!scanning) return;
    const timer = setInterval(() => setScanLine((n) => Math.min(n + 1, SCAN_LINES.length - 1)), 1800);
    return () => clearInterval(timer);
  }, [scanning]);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.previewUrl);
  }, [photo]);

  const ranked: RankedCause[] = useMemo(
    () => (result ? rankCauses(result.diagnosis.causes, result.diagnosis.questions, answers) : []),
    [result, answers],
  );
  const selectedCause = ranked.find((c) => c.id === selectedCauseId) ?? null;

  // Point at the part: the cause the user asked to see, else the one they're repairing, else the top cause.
  const parts = useMemo(() => (result ? result.diagnosis.parts : []), [result]);
  const markedIds = useMemo(() => new Set(parts.map((p) => p.causeId)), [parts]);
  const pointedId = pointedCauseId ?? selectedCauseId ?? ranked.find((c) => markedIds.has(c.id))?.id ?? null;
  const markers =
    result && repairAllowed(result.safety)
      ? parts.filter((p) => p.causeId === pointedId).map(({ label, box }) => ({ label, box }))
      : [];

  async function handleFile(file: File) {
    setPhotoError(null);
    const check = checkImageFile(file);
    if (!check.ok) {
      setPhotoError(check.error);
      return;
    }
    setPreparing(true);
    try {
      setPhoto(await preparePhoto(file));
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Couldn't open that photo.");
    } finally {
      setPreparing(false);
    }
  }

  async function diagnose() {
    const text = description.trim();
    if (!photo && text.length < 5) {
      setFormError("Add a photo or describe the problem in a few words.");
      return;
    }
    setFormError(null);
    setAnswers({});
    setSelectedCauseId(null);
    setPointedCauseId(null);
    setScanLine(0);
    setPhase({ kind: "scanning" });

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          description: text,
          image: photo ? { data: photo.data, mimeType: photo.mimeType } : undefined,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "The lab couldn't finish the diagnosis. Try again.");
      setPhase({ kind: "result", result: body as DiagnoseResponse });
      // On phones the verdict sits below the slab; bring it into view.
      if (window.matchMedia("(max-width: 1023px)").matches) {
        requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    } catch (err) {
      const message =
        err instanceof TypeError
          ? "You seem to be offline. Check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Try again.";
      setPhase({ kind: "error", message });
    }
  }

  async function openSample(sample: Sample) {
    setFormError(null);
    setPhotoError(null);
    setAnswers({});
    setSelectedCauseId(null);
    setPointedCauseId(null);
    setDescription(sample.description);
    setPreparing(true);
    try {
      const res = await fetch(sample.photo);
      if (!res.ok) throw new Error();
      setPhoto(await preparePhoto(await res.blob()));
    } catch {
      setPreparing(false);
      setFormError("Couldn't load that sample. Try another one.");
      return;
    }
    setPreparing(false);
    setScanLine(0);
    setPhase({ kind: "scanning" });
    await new Promise((r) => setTimeout(r, SAMPLE_SCAN_MS));

    // The saved part is only the AI's answer. The danger check always runs on today's rules.
    const safety = checkSafety({
      category: sample.diagnosis.device.category,
      deviceName: sample.diagnosis.device.name,
      description: sample.description,
      hazards: sample.diagnosis.hazards,
    });
    setPhase({ kind: "result", result: { diagnosis: sample.diagnosis, safety, model: sample.model }, sample });
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  function startOver() {
    setPhoto(null);
    setPhotoError(null);
    setDescription("");
    setFormError(null);
    setAnswers({});
    setSelectedCauseId(null);
    setPointedCauseId(null);
    setPhase({ kind: "intake" });
  }

  function selectCause(cause: RankedCause) {
    setSelectedCauseId(cause.id);
    setPointedCauseId(null);
    requestAnimationFrame(() => repairRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function showOnPhoto(cause: RankedCause) {
    setPointedCauseId(cause.id);
    // On phones the photo is far above the list.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => slabRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  const locked = scanning || result !== null;

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <div
        ref={slabRef}
        className={`scroll-mt-4 lg:sticky lg:top-6 lg:col-span-5 lg:self-start ${
          result && !photo ? "" : "lg:h-[min(48rem,calc(100dvh-3rem))]"
        }`}
      >
        {result && !photo ? (
          <SpecimenTag diagnosis={result.diagnosis} floating={false} />
        ) : (
          <Slab
            previewUrl={photo?.previewUrl ?? null}
            scanning={scanning}
            locked={locked || preparing}
            onFile={handleFile}
            onClear={() => setPhoto(null)}
            markers={markers}
          >
            {result && <SpecimenTag diagnosis={result.diagnosis} />}
          </Slab>
        )}
        {preparing && (
          <p className="mt-3 flex items-center gap-2 text-bone-dim" role="status">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Preparing your photo…
          </p>
        )}
        {photoError && (
          <p className="mt-3 font-bold text-amber" role="alert">
            {photoError}
          </p>
        )}
      </div>

      <div ref={resultsRef} className="scroll-mt-4 space-y-6 lg:col-span-7">
        {phase.kind !== "result" ? (
          <Station title="Symptoms">
            <label htmlFor="symptoms" className="block text-lg font-bold">
              What&apos;s wrong with it?
            </label>
            <textarea
              id="symptoms"
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, MAX_DESCRIPTION))}
              disabled={scanning}
              rows={4}
              placeholder="e.g. It clicks down, but the wires inside never glow."
              className="mt-2 w-full resize-y rounded-[12px] border border-seam bg-ground-deep px-4 py-3 text-lg text-bone placeholder:text-bone-faint focus:border-volt focus:outline-none disabled:opacity-60"
              aria-describedby="symptoms-hint"
            />
            <div id="symptoms-hint" className="mt-1 flex justify-between gap-4 text-sm text-bone-faint">
              <span>Say what happens, what doesn&apos;t, and when it started.</span>
              <span className="tabular-nums">
                {description.length}/{MAX_DESCRIPTION}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  disabled={scanning}
                  onClick={() => setDescription(ex)}
                  className="rounded-full border border-seam px-3 py-1.5 text-sm text-bone-dim transition-colors hover:border-bone-faint hover:text-bone disabled:opacity-50"
                >
                  {ex}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={diagnose}
                disabled={scanning || preparing}
                className="inline-flex min-h-14 items-center gap-2 rounded-full bg-volt px-8 text-lg font-bold text-volt-ink shadow-[0_10px_30px_-10px_oklch(0.88_0.21_138/0.6)] transition-[transform,background-color] hover:bg-[oklch(0.92_0.2_138)] active:translate-y-px disabled:cursor-wait disabled:opacity-70"
              >
                {scanning ? (
                  <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Zap className="size-5" aria-hidden="true" />
                )}
                {scanning ? "Diagnosing…" : "Diagnose"}
              </button>
              <p className="text-bone-dim" role="status" aria-live="polite">
                {scanning ? SCAN_LINES[scanLine] : "About 10 seconds. The danger check runs before any advice."}
              </p>
            </div>
            {(formError || phase.kind === "error") && (
              <div className="mt-4 rounded-[10px] bg-ground-deep px-4 py-3" role="alert">
                <p className="font-bold text-amber">{formError ?? (phase.kind === "error" ? phase.message : "")}</p>
                {phase.kind === "error" && (
                  <p className="mt-1 text-sm text-bone-dim">You can still try one of the sample patients below.</p>
                )}
              </div>
            )}

            {!scanning && <SamplePicker samples={SAMPLES} disabled={preparing} onPick={openSample} />}
          </Station>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-panel px-5 py-4">
            <p className="min-w-0 text-bone-dim">
              {phase.sample ? (
                <>
                  Sample patient: <span className="text-bone">&ldquo;{phase.sample.description}&rdquo;</span>
                  <span className="mt-0.5 block text-sm text-bone-faint">
                    Saved result from a real AI diagnosis. The danger check just ran live.
                  </span>
                </>
              ) : description.trim() ? (
                <>
                  You said: <span className="text-bone">&ldquo;{description.trim()}&rdquo;</span>
                </>
              ) : (
                "Diagnosed from your photo."
              )}
            </p>
            <button
              type="button"
              onClick={startOver}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-seam px-4 font-bold text-bone transition-colors hover:border-bone-faint"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              New patient
            </button>
          </div>
        )}

        {result && (
          <>
            <DangerPanel verdict={result.safety} device={result.diagnosis.device.name} />

            {repairAllowed(result.safety) && (
              <>
                {result.diagnosis.questions.length > 0 && (
                  <Station
                    title="A few questions"
                    aside={<span className="text-sm text-bone-faint">The causes below re-rank as you answer</span>}
                  >
                    <DoctorQuestions
                      questions={result.diagnosis.questions}
                      answers={answers}
                      onAnswer={(id, a) => setAnswers((prev) => ({ ...prev, [id]: a }))}
                    />
                  </Station>
                )}

                <Station title="Likely causes">
                  <CauseList
                    causes={ranked}
                    selectedId={selectedCauseId}
                    markedIds={photo ? markedIds : new Set<string>()}
                    highlightId={pointedId}
                    onSelect={selectCause}
                    onShowOnPhoto={showOnPhoto}
                  />
                </Station>

                <div ref={repairRef} className="scroll-mt-6">
                  {selectedCause && (
                    <Station title="Repair">
                      <p className="mb-4 text-bone-dim">
                        Guides for <span className="font-bold text-bone">{selectedCause.title}</span>
                      </p>
                      <GuidePanel key={selectedCause.id} cause={selectedCause} device={result.diagnosis.device.name} />
                    </Station>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

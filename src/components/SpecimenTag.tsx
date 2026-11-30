import type { Diagnosis } from "@/lib/schema";

/**
 * The typed manila tag tied to the patient: what the lab thinks this device is.
 * `floating` pins it to the slab over the photo; `inline` is used when there is no photo.
 */
export function SpecimenTag({ diagnosis, floating = true }: { diagnosis: Diagnosis; floating?: boolean }) {
  const { device, summary } = diagnosis;
  const certainty = Math.round(device.confidence * 100);

  return (
    <div
      className={
        floating
          ? // Phones: tied on below the photo. Desktop: pinned over the slab's lower corner.
            "tag-drop relative z-10 mx-4 -mt-1 mb-5 sm:mx-6 lg:pointer-events-none lg:absolute lg:bottom-6 lg:left-6 lg:right-8 lg:m-0 lg:max-w-md"
          : "tag-drop"
      }
    >
      <div className="relative rounded-[6px] bg-manila py-4 pl-11 pr-5 text-manila-ink shadow-[0_14px_28px_-10px_oklch(0_0_0/0.75)]">
        <span
          aria-hidden="true"
          className="absolute left-4 top-1/2 size-3 -translate-y-1/2 rounded-full bg-ground ring-[3px] ring-manila-ink/20"
        />
        <dl className="font-typed text-[0.95rem] leading-snug">
          <div className="grid grid-cols-[6.25rem_1fr] gap-x-2">
            <dt className="font-bold uppercase">Patient</dt>
            <dd className="font-bold">{device.name}</dd>
          </div>
          <div className="mt-1.5 grid grid-cols-[6.25rem_1fr] gap-x-2">
            <dt className="font-bold uppercase">Condition</dt>
            <dd>{summary}</dd>
          </div>
          <div className="mt-1.5 grid grid-cols-[6.25rem_1fr] gap-x-2">
            <dt className="font-bold uppercase">Certainty</dt>
            <dd className="tabular-nums">
              {certainty}%{certainty < 50 ? ", a guess. The questions will help." : ""}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

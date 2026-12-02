import Image from "next/image";
import type { Sample } from "@/lib/samples";

/** "No broken device handy?" Lets anyone try the lab in one click. */
export function SamplePicker({
  samples,
  disabled,
  onPick,
}: {
  samples: readonly Sample[];
  disabled: boolean;
  onPick: (sample: Sample) => void;
}) {
  return (
    <div className="mt-6 border-t border-seam pt-5">
      <h3 className="font-bold">No broken device handy? Try a sample patient.</h3>
      <p className="mt-1 text-sm text-bone-faint">Opens instantly with a saved result from a real AI diagnosis.</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {samples.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(s)}
              className="group block w-full overflow-hidden rounded-[12px] bg-panel-raised text-left transition-colors hover:bg-seam disabled:cursor-wait disabled:opacity-60"
            >
              <Image
                src={s.photo}
                alt=""
                width={240}
                height={240}
                className="aspect-square w-full object-cover transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
              />
              <span className="block px-3 py-2 text-sm font-bold leading-snug">{s.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

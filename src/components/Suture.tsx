import { useId } from "react";

/** A stitched seam where two lab panels meet. Pure geometry, no illustration. */
export function Suture({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden="true" className={`block h-3 w-full ${className}`} preserveAspectRatio="none">
      <defs>
        <pattern id={id} width="22" height="12" patternUnits="userSpaceOnUse">
          <line x1="6" y1="2" x2="16" y2="10" stroke="var(--color-bone-faint)" strokeWidth="1.6" strokeLinecap="round" />
        </pattern>
      </defs>
      <line x1="0" y1="6" x2="100%" y2="6" stroke="var(--color-seam)" strokeWidth="1" />
      <rect width="100%" height="12" fill={`url(#${id})`} />
    </svg>
  );
}

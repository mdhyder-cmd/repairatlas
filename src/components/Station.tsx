import type { ReactNode } from "react";

/** One station of the procedure, headed by an engraved nameplate. */
export function Station({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[14px] bg-panel p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="nameplate text-2xl text-bone">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

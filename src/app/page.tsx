import { RepairLab } from "@/components/RepairLab";
import { RevivedCount } from "@/components/RevivedCount";
import { Suture } from "@/components/Suture";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 pb-4">
        <div>
          <h1 className="nameplate text-5xl text-bone sm:text-6xl">
            Repair<span className="text-volt">Atlas</span>
          </h1>
          <p className="mt-2 text-lg text-bone-dim">Bring broken things back to life.</p>
        </div>
        <div className="max-w-md space-y-1">
          <RevivedCount />
          <p className="text-bone-faint">Danger check first. Real repair guides from iFixit. Free and open source.</p>
        </div>
      </header>
      <Suture className="mb-6" />
      <RepairLab />
      <footer className="mt-12 space-y-1 text-sm text-bone-faint">
        <p>AI can be wrong. If anything feels unsafe, stop and ask a professional.</p>
        <p>Your photo and description are sent to Google&apos;s Gemini AI for the diagnosis. RepairAtlas doesn&apos;t store them.</p>
        <p>Repair guides are by their authors on iFixit, licensed CC BY-NC-SA 3.0. Built for Kiroween 2026.</p>
      </footer>
    </main>
  );
}

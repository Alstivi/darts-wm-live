import { Suspense } from "react";
import { connection } from "next/server";
import { DartsWmApp } from "@/components/DartsWmApp";
import { getTournamentData } from "@/lib/data-provider";

async function LiveTournamentLoader() {
  await connection();
  const { payload } = await getTournamentData("live");
  return <DartsWmApp initialData={payload} />;
}

function ArenaLoadingShell() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#070A0D] px-4 text-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#00843D] border-t-[#00C853]" />
      <p className="mt-4 text-sm font-semibold text-slate-300">
        Lade Ally Pally Live-Daten 2026/27 …
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<ArenaLoadingShell />}>
      <LiveTournamentLoader />
    </Suspense>
  );
}

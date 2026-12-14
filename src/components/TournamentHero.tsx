"use client";

import { AlertTriangle, Award, Flame, MapPin, Target, Trophy } from "lucide-react";
import { DataMode, TournamentSummary } from "@/types/tournament";
import { CountryFlag } from "./CountryFlag";

interface TournamentHeroProps {
  tournament: TournamentSummary;
  modeActive: DataMode;
  fallbackActive: boolean;
  fallbackReason?: string;
  lastUpdatedLabel: string;
  onSwitchToDemo: () => void;
  onFilterGermans: () => void;
}

export function TournamentHero({
  tournament,
  modeActive,
  fallbackActive,
  fallbackReason,
  lastUpdatedLabel,
  onSwitchToDemo,
  onFilterGermans,
}: TournamentHeroProps) {
  return (
    <section className="space-y-4">
      {/* Transparent Fallback Notice Banner */}
      {fallbackActive && fallbackReason && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/[0.08] px-4 py-3 text-sm text-[#F7E3A1] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
            <p className="leading-snug text-xs sm:text-sm">
              <span className="font-semibold text-[#F5D675]">Hinweis zum Datenstatus: </span>
              {fallbackReason}
            </p>
          </div>
          {modeActive !== "demo" && (
            <button
              type="button"
              onClick={onSwitchToDemo}
              className="shrink-0 self-start rounded-lg bg-[#D4AF37]/20 px-3 py-1.5 text-xs font-semibold text-[#F5D675] transition hover:bg-[#D4AF37]/30 sm:self-auto"
            >
              Voll-Demo starten
            </button>
          )}
        </div>
      )}

      {/* Tournament Title & Arena Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0F171D] via-[#0B1116] to-[#0B1812] p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-300">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#00843D]/20 px-2.5 py-1 text-[#4ADE80] ring-1 ring-[#00C853]/25">
                <MapPin className="h-3.5 w-3.5" />
                {tournament.venue}, {tournament.city}
              </span>
              <span className="rounded-md bg-white/[0.05] px-2.5 py-1 text-slate-300 tabular-nums">
                {tournament.datesLabel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#D4AF37]/15 px-2.5 py-1 text-[#F0D068] ring-1 ring-[#D4AF37]/25">
                <Trophy className="h-3.5 w-3.5" />
                Titelverteidiger: {tournament.defendingChampion}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {tournament.sponsorName} <span className="text-[#00C853]">2026/27</span>
            </h1>

            <p className="max-w-2xl text-sm text-slate-400">
              128 Spieler kämpfen erstmals in der Great Hall um die Sid Waddell Trophy und{" "}
              <span className="font-semibold text-[#F0D068] tabular-nums">
                {tournament.prizePoolLabel}
              </span>{" "}
              Gesamtpreisgeld ({tournament.winnerPrizeLabel} für den Weltmeister).
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 lg:flex-col lg:items-end">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] px-3 py-1 font-medium text-slate-300 ring-1 ring-white/[0.07]">
              <span
                className={`h-2 w-2 rounded-full ${
                  modeActive === "live" ? "bg-[#00C853]" : "bg-[#D4AF37]"
                }`}
              />
              {modeActive === "live" ? "Offizieller Turnierstand" : "Interaktiver Demo-Modus"}
            </span>
            <span className="tabular-nums text-[11px] text-slate-500">
              Aktualisiert: {lastUpdatedLabel}
            </span>
          </div>
        </div>

        {/* Compact KPI Strip */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-white/[0.07] pt-5 sm:gap-3 lg:grid-cols-4">
          <div className="min-w-0 overflow-hidden rounded-xl bg-black/25 px-3 py-3 ring-1 ring-white/[0.05] sm:px-3.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-normal text-slate-400 sm:text-[11px] sm:tracking-wider">
              <Award className="h-3.5 w-3.5 shrink-0 text-[#00C853]" />
              <span className="truncate">Turnierstand</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-lg font-bold text-white sm:text-xl">{tournament.completedMatches}</span>
              <span className="truncate text-[11px] font-medium text-slate-400 sm:text-xs">/ {tournament.totalMatches} Spiele</span>
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-xl bg-black/25 px-3 py-3 ring-1 ring-white/[0.05] sm:px-3.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-normal text-slate-400 sm:text-[11px] sm:tracking-wider">
              <Flame className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
              <span className="truncate">Top-Average</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
              <span className="shrink-0 text-lg font-bold text-[#F0D068] sm:text-xl">
                {tournament.highestAverage.avg.toFixed(2).replace(".", ",")}
              </span>
              <span className="truncate text-[11px] text-slate-300 sm:text-xs">{tournament.highestAverage.player}</span>
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-xl bg-black/25 px-3 py-3 ring-1 ring-white/[0.05] sm:px-3.5">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-normal text-slate-400 sm:text-[11px] sm:tracking-wider">
              <Target className="h-3.5 w-3.5 shrink-0 text-[#00C853]" />
              <span className="truncate">High Finish</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
              <span className="shrink-0 text-lg font-bold text-white sm:text-xl">{tournament.highestCheckouts.score}</span>
              <span className="truncate text-[11px] text-slate-300 sm:text-xs">
                {tournament.highestCheckouts.players.join(", ")}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onFilterGermans}
            className="min-w-0 overflow-hidden rounded-xl bg-black/25 px-3 py-3 text-left ring-1 ring-white/[0.05] transition hover:bg-white/[0.04] hover:ring-[#00C853]/40 sm:px-3.5"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-normal text-slate-400 sm:text-[11px] sm:tracking-wider">
              <CountryFlag code="GER" title="Deutschland" size="xs" />
              <span className="truncate">Deutsche</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
              <span className="shrink-0 text-lg font-bold text-white sm:text-xl">{tournament.germanPlayersRemaining}</span>
              <span className="truncate text-[11px] text-slate-400 sm:text-xs">
                von {tournament.germanPlayersTotal} aktiv →
              </span>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}

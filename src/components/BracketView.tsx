"use client";

import { useMemo, useRef, useState } from "react";
import { Crown, GitBranch, List, RotateCcw, Trophy, ZoomIn, ZoomOut } from "lucide-react";
import { MatchData, PlayerInfo } from "@/types/tournament";

interface BracketViewProps {
  matches: MatchData[];
  onSelectMatch: (match: MatchData) => void;
  onSwitchToSchedule: () => void;
}

type BracketRegion = "q1" | "q2" | "q3" | "q4" | "finals" | "all";

const REGION_TABS: Array<{ id: BracketRegion; label: string; subtitle: string }> = [
  { id: "q1", label: "Obere Hälfte 1", subtitle: "Littler · Greaves · Clemens · Pietreczko" },
  { id: "q2", label: "Obere Hälfte 2", subtitle: "Humphries · Clayton · Schindler · Krohne" },
  { id: "q3", label: "Untere Hälfte 1", subtitle: "van Veen · Anderson · Bunting · Wenig" },
  { id: "q4", label: "Untere Hälfte 2", subtitle: "Price · van Gerwen · Hopp · Springer" },
  { id: "finals", label: "Viertelfinale bis Finale", subtitle: "Sid Waddell Trophy · 1.–3. Jan." },
  { id: "all", label: "Alle 128", subtitle: "Kompletter Baum" },
];

function BracketPlayerRow({
  player,
  sets,
  isWinner,
  isLive,
  highlightGerman,
}: {
  player: PlayerInfo | null;
  sets: number;
  isWinner: boolean;
  isLive: boolean;
  highlightGerman: boolean;
}) {
  const isGerman = player?.country === "GER";
  return (
    <div
      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs ${
        isWinner
          ? "bg-[#00843D]/20 text-white"
          : highlightGerman && isGerman
            ? "bg-[#D4AF37]/15 text-[#F5D675]"
            : "text-slate-300"
      }`}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="shrink-0 text-xs leading-none">{player?.flag ?? "·"}</span>
        {player?.seed != null && (
          <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
            {player.seed}
          </span>
        )}
        <span
          className={`truncate ${
            !player
              ? "italic text-slate-500"
              : isWinner
                ? "font-bold text-white"
                : isGerman && highlightGerman
                  ? "font-bold text-[#F5D675]"
                  : "font-medium"
          }`}
        >
          {player?.name ?? "TBD"}
        </span>
        {player?.isDefendingChampion && <Crown className="h-3 w-3 shrink-0 text-[#D4AF37]" />}
      </div>
      <span
        className={`shrink-0 font-mono text-xs font-extrabold tabular-nums ${
          isLive
            ? "text-[#FCA5A5]"
            : isWinner
              ? "text-[#4ADE80]"
              : "text-slate-500"
        }`}
      >
        {player && (sets > 0 || isWinner || isLive) ? sets : "–"}
      </span>
    </div>
  );
}

function BracketMatchNode({
  match,
  onSelect,
  highlightGerman,
  isFinal,
}: {
  match: MatchData;
  onSelect: (m: MatchData) => void;
  highlightGerman: boolean;
  isFinal?: boolean;
}) {
  const isLive = match.status === "live";
  const hasGerman =
    highlightGerman &&
    (match.player1?.country === "GER" || match.player2?.country === "GER");

  return (
    <button
      id={`bracket-match-${match.id}`}
      type="button"
      onClick={() => onSelect(match)}
      className={`group relative w-[228px] overflow-hidden rounded-xl border text-left transition-all hover:scale-[1.015] focus:outline-none focus:ring-2 focus:ring-[#00C853] ${
        isLive
          ? "border-[#EF4444]/60 bg-[#141418] shadow-md shadow-[#EF4444]/10"
          : isFinal
            ? "border-[#D4AF37]/60 bg-gradient-to-b from-[#171612] to-[#0E1419] shadow-lg shadow-[#D4AF37]/10"
            : hasGerman
              ? "border-[#D4AF37]/50 bg-[#0E1419]"
              : "border-white/[0.09] bg-[#0E1419] hover:border-[#00C853]/50"
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-black/30 px-2.5 py-1 text-[10px]">
        <span className={`font-semibold ${isFinal ? "text-[#F0D068]" : "text-slate-400"}`}>
          {isFinal ? "🏆 FINALE (Best of 13)" : `${match.roundLabel} · Bo${match.bestOfSets}`}
        </span>
        {isLive ? (
          <span className="inline-flex items-center gap-1 font-extrabold text-[#F87171]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444] animate-live-dot" />
            LIVE
          </span>
        ) : match.status === "finished" ? (
          <span className="text-[#4ADE80] font-semibold">Ende</span>
        ) : (
          <span className="font-mono text-slate-500 tabular-nums">{match.scheduledTimeCet}</span>
        )}
      </div>

      <div className="divide-y divide-white/[0.06]">
        <BracketPlayerRow
          player={match.player1}
          sets={match.p1Sets}
          isWinner={match.winner === 1}
          isLive={isLive}
          highlightGerman={highlightGerman}
        />
        <BracketPlayerRow
          player={match.player2}
          sets={match.p2Sets}
          isWinner={match.winner === 2}
          isLive={isLive}
          highlightGerman={highlightGerman}
        />
      </div>
    </button>
  );
}

function QuarterBracketTree({
  quarter,
  title,
  matches,
  onSelectMatch,
  highlightGerman,
}: {
  quarter: 1 | 2 | 3 | 4;
  title: string;
  matches: MatchData[];
  onSelectMatch: (m: MatchData) => void;
  highlightGerman: boolean;
}) {
  const r1 = matches.filter((m) => m.round === 1 && m.quarter === quarter).sort((a, b) => a.bracketSlot - b.bracketSlot);
  const r2 = matches.filter((m) => m.round === 2 && m.quarter === quarter).sort((a, b) => a.bracketSlot - b.bracketSlot);
  const r3 = matches.filter((m) => m.round === 3 && m.quarter === quarter).sort((a, b) => a.bracketSlot - b.bracketSlot);
  const r4 = matches.filter((m) => m.round === 4 && m.quarter === quarter).sort((a, b) => a.bracketSlot - b.bracketSlot);
  const qf = matches.filter((m) => m.round === 5 && m.quarter === quarter);

  const columns: Array<{ title: string; subtitle: string; items: MatchData[] }> = [
    { title: "1. Runde", subtitle: "11.–19. Dez. · Bo5", items: r1 },
    { title: "2. Runde", subtitle: "20.–23. Dez. · Bo5", items: r2 },
    { title: "3. Runde", subtitle: "27.–29. Dez. · Bo7", items: r3 },
    { title: "Achtelfinale", subtitle: "29.–30. Dez. · Bo7", items: r4 },
    { title: "Viertelfinale", subtitle: "1. Jan. · Bo9", items: qf },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#00C853]" />
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#F0D068]">{title}</h3>
      </div>

      <div className="flex gap-8 pb-4">
        {columns.map((col, colIdx) => (
          <div key={col.title} className="flex shrink-0 flex-col">
            <div className="mb-3 rounded-lg bg-white/[0.04] px-3 py-1.5 text-center ring-1 ring-white/[0.06]">
              <p className="text-xs font-bold text-white">{col.title}</p>
              <p className="text-[10px] text-slate-400">{col.subtitle}</p>
            </div>

            <div className="flex flex-1 flex-col justify-around gap-3">
              {col.items.map((match) => (
                <div key={match.id} className="relative flex items-center">
                  {/* Left incoming connector */}
                  {colIdx > 0 && (
                    <div className="pointer-events-none -ml-4 h-px w-4 bg-white/[0.15]" />
                  )}
                  <BracketMatchNode
                    match={match}
                    onSelect={onSelectMatch}
                    highlightGerman={highlightGerman}
                  />
                  {/* Right outgoing connector */}
                  {colIdx < columns.length - 1 && (
                    <div className="pointer-events-none h-px w-4 bg-white/[0.15]" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BracketView({
  matches,
  onSelectMatch,
  onSwitchToSchedule,
}: BracketViewProps) {
  const [region, setRegion] = useState<BracketRegion>("q1");
  const [zoom, setZoom] = useState<number>(100);
  const [highlightGerman, setHighlightGerman] = useState<boolean>(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const finalsData = useMemo(() => {
    return {
      qf: matches.filter((m) => m.round === 5).sort((a, b) => a.bracketSlot - b.bracketSlot),
      sf: matches.filter((m) => m.round === 6).sort((a, b) => a.bracketSlot - b.bracketSlot),
      final: matches.filter((m) => m.round === 7),
    };
  }, [matches]);

  const handleZoom = (delta: number) => {
    setZoom((z) => Math.max(65, Math.min(120, z + delta)));
  };

  return (
    <section className="space-y-5" aria-labelledby="bracket-heading">
      {/* Header + View Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="bracket-heading" className="flex items-center gap-2 text-xl font-extrabold text-white">
            <GitBranch className="h-5 w-5 text-[#00C853]" />
            Interaktiver 128er-Turnierbaum
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Horizontal scrollbar & zoombar · Klicke auf ein beliebiges Match für alle Statistiken
          </p>
        </div>

        <div className="inline-flex self-start rounded-xl bg-[#0E1419] p-1 ring-1 ring-white/[0.08] sm:self-auto">
          <button
            id="switch-to-schedule-from-bracket"
            type="button"
            onClick={onSwitchToSchedule}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:text-white"
          >
            <List className="h-3.5 w-3.5" />
            Listenansicht
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg bg-[#00843D] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <GitBranch className="h-3.5 w-3.5" />
            Turnierbaum (128er)
          </button>
        </div>
      </div>

      {/* Quick Navigation + Zoom Toolbar */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0E1419] p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {REGION_TABS.map((tab) => {
            const active = region === tab.id;
            return (
              <button
                key={tab.id}
                id={`bracket-region-${tab.id}`}
                type="button"
                onClick={() => {
                  setRegion(tab.id);
                  scrollContainerRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                }}
                className={`rounded-xl px-3 py-2 text-left transition ${
                  active
                    ? tab.id === "finals"
                      ? "bg-[#D4AF37] text-[#090C10] shadow-sm"
                      : "bg-[#00843D] text-white shadow-sm"
                    : "bg-white/[0.04] text-slate-300 ring-1 ring-white/[0.06] hover:bg-white/[0.09]"
                }`}
              >
                <p className="text-xs font-bold leading-tight">{tab.label}</p>
                <p
                  className={`mt-0.5 truncate text-[10px] ${
                    active
                      ? tab.id === "finals"
                        ? "text-[#090C10]/75"
                        : "text-emerald-100/80"
                      : "text-slate-400"
                  }`}
                >
                  {tab.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Zoom & Highlight Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
          <button
            type="button"
            onClick={() => setHighlightGerman((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              highlightGerman
                ? "bg-[#D4AF37]/20 text-[#F0D068] ring-1 ring-[#D4AF37]/40"
                : "bg-white/[0.04] text-slate-400 hover:text-white"
            }`}
          >
            <span>🇩🇪 Deutsche Spieler hervorheben</span>
          </button>

          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-xs text-slate-400">Zoom:</span>
            <button
              id="bracket-zoom-out"
              type="button"
              onClick={() => handleZoom(-10)}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-slate-200 hover:bg-white/[0.12]"
              aria-label="Verkleinern"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="w-12 text-center font-mono text-xs font-bold text-white tabular-nums">
              {zoom}%
            </span>
            <button
              id="bracket-zoom-in"
              type="button"
              onClick={() => handleZoom(10)}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.05] text-slate-200 hover:bg-white/[0.12]"
              aria-label="Vergrößern"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(100)}
              title="Zoom zurücksetzen"
              className="flex h-8 items-center gap-1 rounded-lg bg-white/[0.05] px-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.12] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              100%
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable & Zoomable Bracket Canvas */}
      <div
        ref={scrollContainerRef}
        className="arena-scroll overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#0A0F14] p-5"
      >
        <div
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: "top left",
            width: `${100 / (zoom / 100)}%`,
          }}
          className="min-w-max space-y-10 transition-transform duration-150"
        >
          {(region === "q1" || region === "all") && (
            <QuarterBracketTree
              quarter={1}
              title="Obere Hälfte · Viertel 1 (Sektion 1 & 2)"
              matches={matches}
              onSelectMatch={onSelectMatch}
              highlightGerman={highlightGerman}
            />
          )}
          {(region === "q2" || region === "all") && (
            <QuarterBracketTree
              quarter={2}
              title="Obere Hälfte · Viertel 2 (Sektion 3 & 4)"
              matches={matches}
              onSelectMatch={onSelectMatch}
              highlightGerman={highlightGerman}
            />
          )}
          {(region === "q3" || region === "all") && (
            <QuarterBracketTree
              quarter={3}
              title="Untere Hälfte · Viertel 3 (Sektion 5 & 6)"
              matches={matches}
              onSelectMatch={onSelectMatch}
              highlightGerman={highlightGerman}
            />
          )}
          {(region === "q4" || region === "all") && (
            <QuarterBracketTree
              quarter={4}
              title="Untere Hälfte · Viertel 4 (Sektion 7 & 8)"
              matches={matches}
              onSelectMatch={onSelectMatch}
              highlightGerman={highlightGerman}
            />
          )}

          {(region === "finals" || region === "all") && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#D4AF37]" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#F0D068]">
                  Finalrunde · Viertelfinale bis Finale (1.–3. Januar 2027)
                </h3>
              </div>

              <div className="flex items-stretch gap-10 pb-2">
                {/* QF Column */}
                <div className="flex flex-col">
                  <div className="mb-3 rounded-lg bg-white/[0.04] px-3 py-1.5 text-center ring-1 ring-white/[0.06]">
                    <p className="text-xs font-bold text-white">Viertelfinale</p>
                    <p className="text-[10px] text-slate-400">1. Jan. · Best of 9 Sets</p>
                  </div>
                  <div className="flex flex-1 flex-col justify-around gap-5">
                    {finalsData.qf.map((m) => (
                      <div key={m.id} className="flex items-center">
                        <BracketMatchNode
                          match={m}
                          onSelect={onSelectMatch}
                          highlightGerman={highlightGerman}
                        />
                        <div className="h-px w-5 bg-white/[0.18]" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* SF Column */}
                <div className="flex flex-col">
                  <div className="mb-3 rounded-lg bg-white/[0.04] px-3 py-1.5 text-center ring-1 ring-white/[0.06]">
                    <p className="text-xs font-bold text-white">Halbfinale</p>
                    <p className="text-[10px] text-slate-400">2. Jan. · Best of 11 Sets</p>
                  </div>
                  <div className="flex flex-1 flex-col justify-around gap-12">
                    {finalsData.sf.map((m) => (
                      <div key={m.id} className="flex items-center">
                        <div className="h-px w-5 bg-white/[0.18]" />
                        <BracketMatchNode
                          match={m}
                          onSelect={onSelectMatch}
                          highlightGerman={highlightGerman}
                        />
                        <div className="h-px w-5 bg-[#D4AF37]/40" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Final Column */}
                <div className="flex flex-col">
                  <div className="mb-3 rounded-lg bg-[#D4AF37]/15 px-3 py-1.5 text-center ring-1 ring-[#D4AF37]/40">
                    <p className="text-xs font-extrabold text-[#F0D068]">WM-Finale</p>
                    <p className="text-[10px] text-[#F0D068]/80">3. Jan. · Best of 13 Sets · 1 Mio. £</p>
                  </div>
                  <div className="flex flex-1 flex-col justify-center">
                    {finalsData.final.map((m) => (
                      <div key={m.id} className="flex items-center">
                        <div className="h-px w-5 bg-[#D4AF37]/50" />
                        <BracketMatchNode
                          match={m}
                          onSelect={onSelectMatch}
                          highlightGerman={highlightGerman}
                          isFinal
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowRight, Crown, GitBranch, List, RotateCcw, Trophy, ZoomIn, ZoomOut } from "lucide-react";
import { formatDeDecimal } from "@/lib/format";
import { MatchData, PlayerInfo } from "@/types/tournament";
import { CountryFlag } from "./CountryFlag";

interface BracketViewProps {
  matches: MatchData[];
  onSelectMatch: (match: MatchData) => void;
  onSwitchToSchedule: () => void;
}

type BracketRegion = "q1" | "q2" | "q3" | "q4" | "finals" | "all";

const REGION_TABS: Array<{ id: BracketRegion; label: string; subtitle: string; matchCountLabel: string }> = [
  { id: "q1", label: "Obere Hälfte 1", subtitle: "Littler · Greaves · Clemens", matchCountLabel: "31 Spiele (Viertel 1)" },
  { id: "q2", label: "Obere Hälfte 2", subtitle: "Humphries · Clayton · Schindler", matchCountLabel: "31 Spiele (Viertel 2)" },
  { id: "q3", label: "Untere Hälfte 1", subtitle: "van Veen · Anderson · Wenig", matchCountLabel: "31 Spiele (Viertel 3)" },
  { id: "q4", label: "Untere Hälfte 2", subtitle: "Price · van Gerwen · Hopp", matchCountLabel: "31 Spiele (Viertel 4)" },
  { id: "finals", label: "Viertelfinale bis Finale", subtitle: "1.–3. Jan. · Sid Waddell Trophy", matchCountLabel: "7 Finalspiele" },
  { id: "all", label: "Kompletter 128er-Baum", subtitle: "Alle 7 Runden · 127 Spiele", matchCountLabel: "Alle 127 Spiele" },
];

// Mathematically exact bracket geometry (px, unscaled)
const CARD_W = 248;
const CARD_H = 88;
const BASE_GAP = 14;
const UNIT_H = CARD_H + BASE_GAP; // 102px per Round-1 row
const COL_GAP = 42;
const COL_W = CARD_W + COL_GAP; // 290px per round column
const HEADER_H = 56;
const CANVAS_PAD_X = 16;
const CANVAS_PAD_BOTTOM = 20;

interface BracketColumn {
  key: string;
  title: string;
  subtitle: string;
  isFinalCol?: boolean;
  matches: MatchData[];
}

function BracketPlayerRow({
  player,
  sets,
  avg,
  isWinner,
  isFinished,
  isLive,
  highlightGerman,
}: {
  player: PlayerInfo | null;
  sets: number;
  avg?: number;
  isWinner: boolean;
  isFinished: boolean;
  isLive: boolean;
  highlightGerman: boolean;
}) {
  const isGerman = player?.country === "GER";
  const showScore = Boolean(player) && (isFinished || isLive);

  return (
    <div
      className={`flex h-8 items-center justify-between gap-1.5 px-2.5 text-xs ${
        isWinner
          ? "bg-[#00843D]/22 text-white"
          : highlightGerman && isGerman
            ? "bg-[#D4AF37]/15 text-[#F5D675]"
            : "text-slate-200"
      }`}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        {player ? (
          <CountryFlag code={player.country} title={player.countryNameDe} size="xs" />
        ) : (
          <span className="inline-block h-3 w-[18px] shrink-0 rounded-[2px] bg-white/[0.06]" />
        )}
        {player?.seed != null && (
          <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-400 tabular-nums">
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
                  : "font-medium text-slate-200"
          }`}
        >
          {player?.name ?? "Noch offen"}
        </span>
        {player?.isDefendingChampion && <Crown className="h-3 w-3 shrink-0 text-[#D4AF37]" />}
      </div>

      <div className="flex shrink-0 items-center gap-2 tabular-nums">
        {avg != null && showScore && (
          <span className="font-mono text-[10px] text-slate-400">
            {formatDeDecimal(avg, 1)}
          </span>
        )}
        <span
          className={`inline-flex min-w-[20px] items-center justify-center rounded px-1 py-0.5 font-mono text-xs font-extrabold ${
            isLive
              ? "bg-[#EF4444]/20 text-[#FCA5A5]"
              : isWinner
                ? "bg-[#00C853]/20 text-[#4ADE80]"
                : showScore
                  ? "bg-white/[0.07] text-slate-200"
                  : "text-slate-500"
          }`}
        >
          {showScore ? sets : "–"}
        </span>
      </div>
    </div>
  );
}

function BracketMatchCard({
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
  const isFinished = match.status === "finished";
  const hasGerman =
    highlightGerman &&
    (match.player1?.country === "GER" || match.player2?.country === "GER");

  return (
    <button
      id={`bracket-match-${match.id}`}
      type="button"
      onClick={() => onSelect(match)}
      style={{ width: CARD_W, height: CARD_H }}
      className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors focus:outline-none focus:ring-2 focus:ring-[#00C853] ${
        isLive
          ? "border-[#EF4444]/70 bg-[#151519] shadow-md shadow-[#EF4444]/10"
          : isFinal
            ? "border-[#D4AF37]/70 bg-gradient-to-b from-[#1A1811] to-[#0E1419] shadow-lg shadow-[#D4AF37]/15"
            : hasGerman
              ? "border-[#D4AF37]/50 bg-[#0E1419] hover:border-[#F0D068]"
              : "border-white/[0.11] bg-[#0E1419] hover:border-[#00C853]/60 hover:bg-[#121A21]"
      }`}
    >
      {/* Top 24px bar */}
      <div className="flex h-6 shrink-0 items-center justify-between border-b border-white/[0.07] bg-black/35 px-2.5 text-[10px]">
        <span className={`truncate font-semibold ${isFinal ? "text-[#F0D068]" : "text-slate-400"}`}>
          {isFinal ? "WM-FINALE · Best of 13" : `${match.roundLabel} · Bo${match.bestOfSets}`}
        </span>
        {isLive ? (
          <span className="inline-flex shrink-0 items-center gap-1 font-extrabold text-[#F87171]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444] animate-live-dot" />
            LIVE
          </span>
        ) : isFinished ? (
          <span className="shrink-0 font-semibold text-[#4ADE80]">Beendet</span>
        ) : (
          <span className="shrink-0 font-mono text-slate-400 tabular-nums">
            {match.dayLabel.split(",")[0].slice(0, 2)}. {match.scheduledTimeCet}
          </span>
        )}
      </div>

      {/* Two 32px player rows = 64px (+ 24px header = 88px exact) */}
      <div className="divide-y divide-white/[0.07]">
        <BracketPlayerRow
          player={match.player1}
          sets={match.p1Sets}
          avg={match.stats?.player1.threeDartAvg}
          isWinner={match.winner === 1}
          isFinished={isFinished}
          isLive={isLive}
          highlightGerman={highlightGerman}
        />
        <BracketPlayerRow
          player={match.player2}
          sets={match.p2Sets}
          avg={match.stats?.player2.threeDartAvg}
          isWinner={match.winner === 2}
          isFinished={isFinished}
          isLive={isLive}
          highlightGerman={highlightGerman}
        />
      </div>
    </button>
  );
}

function ExactBracketCanvas({
  columns,
  zoom,
  highlightGerman,
  onSelectMatch,
  showQuarterBands,
}: {
  columns: BracketColumn[];
  zoom: number;
  highlightGerman: boolean;
  onSelectMatch: (m: MatchData) => void;
  showQuarterBands?: boolean;
}) {
  const scale = zoom / 100;
  const firstColCount = Math.max(1, columns[0]?.matches.length ?? 1);
  const canvasW = CANVAS_PAD_X * 2 + columns.length * COL_W - COL_GAP;
  const canvasH = HEADER_H + firstColCount * UNIT_H + CANVAS_PAD_BOTTOM;

  // Compute exact SVG connector paths between column (c-1) and column c
  const connectors = useMemo(() => {
    const paths: Array<{ id: string; d: string; color: string; strokeWidth: number }> = [];
    for (let colIdx = 1; colIdx < columns.length; colIdx++) {
      const prevCol = columns[colIdx - 1];
      const curCol = columns[colIdx];
      const stride = UNIT_H * (1 << colIdx);
      const prevStride = stride / 2;
      const xStart = CANVAS_PAD_X + (colIdx - 1) * COL_W + CARD_W;
      const xMid = xStart + COL_GAP / 2;
      const xEnd = CANVAS_PAD_X + colIdx * COL_W;
      const isGoldEdge = Boolean(curCol.isFinalCol);

      for (let i = 0; i < curCol.matches.length; i++) {
        const y1 = HEADER_H + prevStride * (i * 2) + prevStride / 2;
        const y2 = HEADER_H + prevStride * (i * 2 + 1) + prevStride / 2;
        const ym = (y1 + y2) / 2;

        const mTop = prevCol.matches[i * 2];
        const mBot = prevCol.matches[i * 2 + 1];
        const topDone = mTop?.status === "finished";
        const botDone = mBot?.status === "finished";

        // Top branch -> mid -> target
        paths.push({
          id: `c-${colIdx}-${i}-top`,
          d: `M ${xStart} ${y1} H ${xMid} V ${ym} H ${xEnd}`,
          color: isGoldEdge
            ? "rgba(212, 175, 55, 0.55)"
            : topDone
              ? "rgba(0, 200, 83, 0.65)"
              : "rgba(148, 163, 184, 0.24)",
          strokeWidth: topDone || isGoldEdge ? 2 : 1.5,
        });

        // Bottom branch -> mid (and overlap horizontal stub if bottom is done and top is not)
        paths.push({
          id: `c-${colIdx}-${i}-bot`,
          d: botDone && !topDone
            ? `M ${xStart} ${y2} H ${xMid} V ${ym} H ${xEnd}`
            : `M ${xStart} ${y2} H ${xMid} V ${ym}`,
          color: isGoldEdge
            ? "rgba(212, 175, 55, 0.55)"
            : botDone
              ? "rgba(0, 200, 83, 0.65)"
              : "rgba(148, 163, 184, 0.24)",
          strokeWidth: botDone || isGoldEdge ? 2 : 1.5,
        });
      }
    }
    return paths;
  }, [columns]);

  return (
    /* Outer spacer takes the EXACT scaled layout dimensions so scrollbars never clip or leave empty gaps */
    <div
      style={{
        width: Math.ceil(canvasW * scale),
        height: Math.ceil(canvasH * scale),
        position: "relative",
      }}
    >
      <div
        style={{
          width: canvasW,
          height: canvasH,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "absolute",
          top: 0,
          left: 0,
        }}
      >
        {/* Subtle Quarter Divider Bands for the full 128-player view */}
        {showQuarterBands &&
          [
            { idx: 0, label: "OBERE HÄLFTE · VIERTEL 1" },
            { idx: 1, label: "OBERE HÄLFTE · VIERTEL 2" },
            { idx: 2, label: "UNTERE HÄLFTE · VIERTEL 3" },
            { idx: 3, label: "UNTERE HÄLFTE · VIERTEL 4" },
          ].map((q) => {
            const top = HEADER_H + q.idx * 16 * UNIT_H;
            const height = 16 * UNIT_H;
            return (
              <div
                key={q.idx}
                style={{ top, height, left: 0, width: canvasW }}
                className={`pointer-events-none absolute border-t border-white/[0.08] ${
                  q.idx % 2 === 1 ? "bg-white/[0.015]" : ""
                }`}
              >
                <span
                  style={{ marginLeft: CANVAS_PAD_X + COL_W }}
                  className="inline-block rounded-b-lg bg-[#00843D]/25 px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest text-[#86EFAC]"
                >
                  {q.label}
                </span>
              </div>
            );
          })}

        {/* Column Headers */}
        {columns.map((col, colIdx) => (
          <div
            key={col.key}
            style={{
              position: "absolute",
              top: 0,
              left: CANVAS_PAD_X + colIdx * COL_W,
              width: CARD_W,
              height: HEADER_H - 12,
            }}
            className={`flex flex-col items-center justify-center rounded-xl px-3 text-center ring-1 ${
              col.isFinalCol
                ? "bg-[#D4AF37]/15 ring-[#D4AF37]/45"
                : "bg-[#111920] ring-white/[0.08]"
            }`}
          >
            <p className={`text-xs font-extrabold ${col.isFinalCol ? "text-[#F0D068]" : "text-white"}`}>
              {col.title}
            </p>
            <p className={`text-[10px] ${col.isFinalCol ? "text-[#F0D068]/80" : "text-slate-400"}`}>
              {col.subtitle}
            </p>
          </div>
        ))}

        {/* Exact SVG Bracket Connector Lines */}
        <svg
          width={canvasW}
          height={canvasH}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          {connectors.map((c) => (
            <path
              key={c.id}
              d={c.d}
              fill="none"
              stroke={c.color}
              strokeWidth={c.strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>

        {/* Match Cards at mathematically exact coordinates */}
        {columns.map((col, colIdx) => {
          const stride = UNIT_H * (1 << colIdx);
          const left = CANVAS_PAD_X + colIdx * COL_W;
          return col.matches.map((match, idx) => {
            const centerY = HEADER_H + stride * idx + stride / 2;
            const top = centerY - CARD_H / 2;
            return (
              <div
                key={match.id}
                style={{ position: "absolute", top, left }}
              >
                <BracketMatchCard
                  match={match}
                  onSelect={onSelectMatch}
                  highlightGerman={highlightGerman}
                  isFinal={match.round === 7}
                />
              </div>
            );
          });
        })}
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

  const columns = useMemo<BracketColumn[]>(() => {
    const byRound = (r: number, q?: number) =>
      matches
        .filter((m) => m.round === r && (q == null || m.quarter === q))
        .sort((a, b) => a.bracketSlot - b.bracketSlot);

    if (region === "q1" || region === "q2" || region === "q3" || region === "q4") {
      const qNum = Number(region.slice(1));
      return [
        { key: "r1", title: "1. Runde (16 Spiele)", subtitle: "11.–19. Dez. · Best of 5", matches: byRound(1, qNum) },
        { key: "r2", title: "2. Runde (8 Spiele)", subtitle: "20.–23. Dez. · Best of 5", matches: byRound(2, qNum) },
        { key: "r3", title: "3. Runde (4 Spiele)", subtitle: "27.–29. Dez. · Best of 7", matches: byRound(3, qNum) },
        { key: "r4", title: "Achtelfinale (2 Spiele)", subtitle: "29.–30. Dez. · Best of 7", matches: byRound(4, qNum) },
        { key: "r5", title: "Viertelfinale", subtitle: "1. Jan. · Best of 9", matches: byRound(5, qNum) },
      ];
    }

    if (region === "finals") {
      return [
        { key: "r5", title: "Viertelfinale (4 Spiele)", subtitle: "1. Jan. · Best of 9 Sets", matches: byRound(5) },
        { key: "r6", title: "Halbfinale (2 Spiele)", subtitle: "2. Jan. · Best of 11 Sets", matches: byRound(6) },
        {
          key: "r7",
          title: "WM-Finale",
          subtitle: "3. Jan. · Best of 13 · 1 Mio. £",
          isFinalCol: true,
          matches: byRound(7),
        },
      ];
    }

    // Complete 128-player knockout tree: ALL 7 rounds connected seamlessly (64 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1)
    return [
      { key: "r1", title: "1. Runde (64 Spiele)", subtitle: "11.–19. Dez. · Best of 5", matches: byRound(1) },
      { key: "r2", title: "2. Runde (32 Spiele)", subtitle: "20.–23. Dez. · Best of 5", matches: byRound(2) },
      { key: "r3", title: "3. Runde (16 Spiele)", subtitle: "27.–29. Dez. · Best of 7", matches: byRound(3) },
      { key: "r4", title: "Achtelfinale (8 Spiele)", subtitle: "29.–30. Dez. · Best of 7", matches: byRound(4) },
      { key: "r5", title: "Viertelfinale (4 Spiele)", subtitle: "1. Jan. · Best of 9", matches: byRound(5) },
      { key: "r6", title: "Halbfinale (2 Spiele)", subtitle: "2. Jan. · Best of 11", matches: byRound(6) },
      {
        key: "r7",
        title: "WM-Finale",
        subtitle: "3. Jan. · Best of 13 · 1 Mio. £",
        isFinalCol: true,
        matches: byRound(7),
      },
    ];
  }, [matches, region]);

  const handleSelectRegion = (next: BracketRegion) => {
    setRegion(next);
    // Use comfortable overview zoom when switching to full 128-player tree
    setZoom(next === "all" ? 75 : 100);
    scrollContainerRef.current?.scrollTo({ left: 0, top: 0, behavior: "smooth" });
  };

  const handleZoom = (delta: number) => {
    setZoom((z) => Math.max(50, Math.min(120, z + delta)));
  };

  const jumpToRightEnd = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
  };

  const activeRegionMeta = REGION_TABS.find((t) => t.id === region);
  const totalDisplayedMatches = columns.reduce((sum, c) => sum + c.matches.length, 0);

  return (
    <section className="space-y-5" aria-labelledby="bracket-heading">
      {/* Header + View Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="bracket-heading" className="flex items-center gap-2 text-xl font-extrabold text-white">
            <GitBranch className="h-5 w-5 text-[#00C853]" />
            Interaktiver 128er-Turnierbaum
          </h2>
          <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
            {activeRegionMeta?.label}: {totalDisplayedMatches} Spiele · Gesamtturnier: 128 Spieler / {matches.length} Spiele · Klick öffnet Statistiken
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
                onClick={() => handleSelectRegion(tab.id)}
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
                        : "text-emerald-100/85"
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
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHighlightGerman((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                highlightGerman
                  ? "bg-[#D4AF37]/20 text-[#F0D068] ring-1 ring-[#D4AF37]/40"
                  : "bg-white/[0.04] text-slate-400 hover:text-white"
              }`}
            >
              <CountryFlag code="GER" title="Deutschland" size="xs" />
              <span>Deutsche hervorheben</span>
            </button>

            {region === "all" && (
              <button
                type="button"
                onClick={jumpToRightEnd}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/[0.1]"
              >
                <Trophy className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>Zum Finale scrollen</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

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
              onClick={() => setZoom(region === "all" ? 75 : 100)}
              title="Zoom zurücksetzen"
              className="flex h-8 items-center gap-1 rounded-lg bg-white/[0.05] px-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.12] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable & Zoomable Bracket Canvas (bounded vertical height in full 128 view for smooth navigation) */}
      <div
        ref={scrollContainerRef}
        className={`arena-scroll overflow-auto rounded-2xl border border-white/[0.09] bg-[#090D12] p-4 ${
          region === "all" ? "max-h-[78vh]" : ""
        }`}
      >
        <ExactBracketCanvas
          columns={columns}
          zoom={zoom}
          highlightGerman={highlightGerman}
          onSelectMatch={onSelectMatch}
          showQuarterBands={region === "all"}
        />
      </div>
    </section>
  );
}

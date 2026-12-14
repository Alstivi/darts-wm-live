"use client";

import { useEffect } from "react";
import { Award, Crown, Music, Sparkles, Target, Trophy, X } from "lucide-react";
import { getCheckoutSuggestion } from "@/lib/checkout-table";
import { formatCheckoutStat, formatDeDecimal } from "@/lib/format";
import { MatchData, PlayerInfo } from "@/types/tournament";
import { CountryFlag } from "./CountryFlag";

interface MatchDetailModalProps {
  match: MatchData | null;
  onClose: () => void;
}

function StatCompareBar({
  label,
  leftDisplay,
  rightDisplay,
  leftValue,
  rightValue,
  highlightGold,
}: {
  label: string;
  leftDisplay: string;
  rightDisplay: string;
  leftValue: number;
  rightValue: number;
  highlightGold?: boolean;
}) {
  const total = leftValue + rightValue;
  const leftPct = total > 0 ? Math.max(8, Math.min(92, (leftValue / total) * 100)) : 50;
  const rightPct = total > 0 ? 100 - leftPct : 50;
  const leftLeads = leftValue > rightValue;
  const rightLeads = rightValue > leftValue;

  return (
    <div className="space-y-1.5 py-2">
      <div className="grid grid-cols-[1fr_auto_1fr] items-baseline gap-2 text-xs sm:text-sm">
        <span
          className={`font-mono tabular-nums ${
            leftLeads
              ? highlightGold
                ? "font-extrabold text-[#F0D068]"
                : "font-extrabold text-[#4ADE80]"
              : "font-semibold text-slate-200"
          }`}
        >
          {leftDisplay}
        </span>
        <span className="text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <span
          className={`text-right font-mono tabular-nums ${
            rightLeads
              ? highlightGold
                ? "font-extrabold text-[#F0D068]"
                : "font-extrabold text-[#4ADE80]"
              : "font-semibold text-slate-200"
          }`}
        >
          {rightDisplay}
        </span>
      </div>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.06] gap-0.5">
        <div
          className={`h-full rounded-l-full transition-all duration-500 ${
            leftLeads
              ? highlightGold
                ? "bg-gradient-to-r from-[#A68421] to-[#F0D068]"
                : "bg-gradient-to-r from-[#00843D] to-[#00E676]"
              : "bg-slate-600/70"
          }`}
          style={{ width: `${leftPct}%` }}
        />
        <div
          className={`h-full rounded-r-full transition-all duration-500 ${
            rightLeads
              ? highlightGold
                ? "bg-gradient-to-l from-[#A68421] to-[#F0D068]"
                : "bg-gradient-to-l from-[#00843D] to-[#00E676]"
              : "bg-slate-600/70"
          }`}
          style={{ width: `${rightPct}%` }}
        />
      </div>
    </div>
  );
}

function PlayerFactsCard({ player }: { player: PlayerInfo }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
      <div className="flex items-center gap-2.5">
        <CountryFlag code={player.country} title={player.countryNameDe} size="lg" />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h4 className="truncate text-sm font-bold text-white">{player.name}</h4>
            {player.isDefendingChampion && <Crown className="h-4 w-4 shrink-0 text-[#D4AF37]" />}
          </div>
          <p className="text-xs text-slate-400">
            {player.countryNameDe}
            {player.nickname ? ` · „${player.nickname}“` : ""}
          </p>
        </div>
      </div>

      <dl className="mt-3.5 space-y-2 border-t border-white/[0.06] pt-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-slate-400">Setzliste / Status</dt>
          <dd className="font-semibold text-white tabular-nums">
            {player.seed != null
              ? `Setzliste #${player.seed}`
              : player.isQualifier
                ? "Int. Qualifikant (Q)"
                : "Pro Tour Qualifikant"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="inline-flex items-center gap-1 text-slate-400">
            <Music className="h-3 w-3 text-[#00C853]" /> Walk-on
          </dt>
          <dd className="truncate font-medium text-slate-200">
            {player.walkOnSong ?? "PDC Arena Theme"}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-2">
          <dt className="inline-flex shrink-0 items-center gap-1 text-slate-400">
            <Award className="h-3 w-3 text-[#D4AF37]" /> Bestleistung
          </dt>
          <dd className="text-right font-medium text-[#F0D068]">
            {player.bestWorldResult ?? "PDC WM 2026/27 Teilnehmer"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function MatchDetailModal({ match, onClose }: MatchDetailModalProps) {
  useEffect(() => {
    if (!match) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [match, onClose]);

  if (!match) return null;

  const p1 = match.player1;
  const p2 = match.player2;
  const stats = match.stats;
  const p1Checkout = getCheckoutSuggestion(stats?.player1.currentRemaining);
  const p2Checkout = getCheckoutSuggestion(stats?.player2.currentRemaining);

  return (
    <div
      id="match-detail-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="arena-scroll max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/[0.12] bg-[#0B1015] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B1015]/95 px-5 py-4 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2">
            {match.status === "live" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EF4444]/15 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider text-[#F87171] ring-1 ring-[#EF4444]/40">
                <span className="h-2 w-2 rounded-full bg-[#EF4444] animate-live-dot" />
                LIVE
              </span>
            )}
            {match.status === "finished" && (
              <span className="rounded-full bg-[#00843D]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#4ADE80] ring-1 ring-[#00C853]/30">
                BEENDET
              </span>
            )}
            {match.status === "upcoming" && (
              <span className="rounded-full bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
                ANSTEHEND
              </span>
            )}
            <h2 id="match-modal-title" className="text-sm font-bold text-white sm:text-base">
              {match.roundLabel} · Best of {match.bestOfSets} Sets
            </h2>
            <span className="text-xs text-slate-400">
              {match.dayLabel} · {match.scheduledTimeCet} MEZ
            </span>
          </div>

          <button
            id="close-match-modal-btn"
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 transition hover:bg-white/[0.12] hover:text-white"
            aria-label="Statistik-Ansicht schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* Scoreboard Banner */}
          <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#111A21] to-[#0D1318] p-5">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
              {/* Player 1 */}
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {p1 && <CountryFlag code={p1.country} title={p1.countryNameDe} size="md" />}
                  {p1?.seed != null && (
                    <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-300 tabular-nums">
                      #{p1.seed}
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1.5 truncate text-base font-extrabold sm:text-xl ${
                    match.winner === 1 ? "text-[#4ADE80]" : "text-white"
                  }`}
                >
                  {p1?.name ?? "Noch offen (TBD)"}
                </p>
                {match.status === "live" && match.throwingPlayer === 1 && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#00C853]/20 px-2 py-0.5 text-[10px] font-bold text-[#4ADE80]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00E676]" />
                    Am Oche (Anwurf)
                  </span>
                )}
              </div>

              {/* Center Sets & Live Legs */}
              <div className="text-center">
                <div className="font-mono text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl">
                  <span className={match.winner === 1 ? "text-[#4ADE80]" : "text-white"}>
                    {match.status === "upcoming" ? "–" : match.p1Sets}
                  </span>
                  <span className="mx-2 text-slate-500">:</span>
                  <span className={match.winner === 2 ? "text-[#4ADE80]" : "text-white"}>
                    {match.status === "upcoming" ? "–" : match.p2Sets}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-widest text-[#F0D068]">
                  Sets (First to {match.firstToSets})
                </p>
                {match.status === "live" && (
                  <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-black/40 px-3 py-1 font-mono text-xs font-bold text-slate-200 ring-1 ring-white/[0.08] tabular-nums">
                    <span>Akt. Satz:</span>
                    <span className="text-[#4ADE80]">
                      {match.p1CurrentLegs} – {match.p2CurrentLegs} Legs
                    </span>
                  </div>
                )}
              </div>

              {/* Player 2 (Flag strictly BEFORE name) */}
              <div className="min-w-0 text-right">
                <div className="flex items-center justify-end gap-2">
                  {p2 && <CountryFlag code={p2.country} title={p2.countryNameDe} size="md" />}
                  {p2?.seed != null && (
                    <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-300 tabular-nums">
                      #{p2.seed}
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1.5 truncate text-base font-extrabold sm:text-xl ${
                    match.winner === 2 ? "text-[#4ADE80]" : "text-white"
                  }`}
                >
                  {p2?.name ?? "Noch offen (TBD)"}
                </p>
                {match.status === "live" && match.throwingPlayer === 2 && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#00C853]/20 px-2 py-0.5 text-[10px] font-bold text-[#4ADE80]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00E676]" />
                    Am Oche (Anwurf)
                  </span>
                )}
              </div>
            </div>

            {/* Live Remaining Score Bar */}
            {match.status === "live" && stats && (
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-4">
                <div className="rounded-xl bg-black/35 p-3 ring-1 ring-white/[0.06]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Restscore {p1?.name.split(" ").pop()}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-2xl font-extrabold text-[#4ADE80] tabular-nums">
                      {stats.player1.currentRemaining ?? 501}
                    </span>
                    {p1Checkout && (
                      <span className="rounded bg-[#00843D]/25 px-2 py-0.5 font-mono text-[11px] font-bold text-[#86EFAC]">
                        {p1Checkout}
                      </span>
                    )}
                  </div>
                </div>
                <div className="rounded-xl bg-black/35 p-3 text-right ring-1 ring-white/[0.06]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Restscore {p2?.name.split(" ").pop()}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    {p2Checkout ? (
                      <span className="rounded bg-[#00843D]/25 px-2 py-0.5 font-mono text-[11px] font-bold text-[#86EFAC]">
                        {p2Checkout}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="font-mono text-2xl font-extrabold text-[#4ADE80] tabular-nums">
                      {stats.player2.currentRemaining ?? 501}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Detailed Side-by-Side Comparison Statistics */}
          {stats && p1 && p2 ? (
            <div className="rounded-2xl border border-white/[0.08] bg-[#0F151B] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Target className="h-4 w-4 text-[#00C853]" />
                  Match-Statistiken im Direktvergleich
                </h3>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <Sparkles className="h-3 w-3 text-[#D4AF37]" />
                  {stats.statsOrigin === "live-telemetry"
                    ? "Live-Simulation (6-Sek.-Takt)"
                    : "Offizieller Avg & Satzverlauf · erweiterte Detailwerte"}
                </span>
              </div>

              <div className="divide-y divide-white/[0.05]">
                <StatCompareBar
                  label="3-Dart-Average (Gesamt)"
                  leftDisplay={formatDeDecimal(stats.player1.threeDartAvg)}
                  rightDisplay={formatDeDecimal(stats.player2.threeDartAvg)}
                  leftValue={stats.player1.threeDartAvg}
                  rightValue={stats.player2.threeDartAvg}
                />
                <StatCompareBar
                  label="First-9-Average"
                  leftDisplay={formatDeDecimal(stats.player1.firstNineAvg)}
                  rightDisplay={formatDeDecimal(stats.player2.firstNineAvg)}
                  leftValue={stats.player1.firstNineAvg}
                  rightValue={stats.player2.firstNineAvg}
                />
                <StatCompareBar
                  label="Doppelquote / Checkout"
                  leftDisplay={formatCheckoutStat(
                    stats.player1.checkoutPct,
                    stats.player1.checkoutHits,
                    stats.player1.checkoutAttempts
                  )}
                  rightDisplay={formatCheckoutStat(
                    stats.player2.checkoutPct,
                    stats.player2.checkoutHits,
                    stats.player2.checkoutAttempts
                  )}
                  leftValue={stats.player1.checkoutPct}
                  rightValue={stats.player2.checkoutPct}
                />
                <StatCompareBar
                  label="180er"
                  leftDisplay={String(stats.player1.count180)}
                  rightDisplay={String(stats.player2.count180)}
                  leftValue={stats.player1.count180}
                  rightValue={stats.player2.count180}
                  highlightGold
                />
                <StatCompareBar
                  label="140+ Aufnahmen"
                  leftDisplay={String(stats.player1.count140Plus)}
                  rightDisplay={String(stats.player2.count140Plus)}
                  leftValue={stats.player1.count140Plus}
                  rightValue={stats.player2.count140Plus}
                />
                <StatCompareBar
                  label="100+ Aufnahmen"
                  leftDisplay={String(stats.player1.count100Plus)}
                  rightDisplay={String(stats.player2.count100Plus)}
                  leftValue={stats.player1.count100Plus}
                  rightValue={stats.player2.count100Plus}
                />
                <StatCompareBar
                  label="Höchstes Checkout (High Finish)"
                  leftDisplay={stats.player1.highestCheckout > 0 ? String(stats.player1.highestCheckout) : "0"}
                  rightDisplay={stats.player2.highestCheckout > 0 ? String(stats.player2.highestCheckout) : "0"}
                  leftValue={stats.player1.highestCheckout}
                  rightValue={stats.player2.highestCheckout}
                  highlightGold
                />
                <StatCompareBar
                  label="100+ Finishes"
                  leftDisplay={String(stats.player1.tonPlusFinishes)}
                  rightDisplay={String(stats.player2.tonPlusFinishes)}
                  leftValue={stats.player1.tonPlusFinishes}
                  rightValue={stats.player2.tonPlusFinishes}
                />
                <StatCompareBar
                  label="Breaks / Hold of Throw"
                  leftDisplay={`${stats.player1.breaks} Breaks · ${stats.player1.holds} Holds`}
                  rightDisplay={`${stats.player2.breaks} Breaks · ${stats.player2.holds} Holds`}
                  leftValue={stats.player1.breaks + stats.player1.holds * 0.4}
                  rightValue={stats.player2.breaks + stats.player2.holds * 0.4}
                />
                <StatCompareBar
                  label="Gewonnene Legs (Leg-Verhältnis)"
                  leftDisplay={`${stats.player1.legsWon} Legs`}
                  rightDisplay={`${stats.player2.legsWon} Legs`}
                  leftValue={stats.player1.legsWon}
                  rightValue={stats.player2.legsWon}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.08] bg-[#0F151B] p-6 text-center">
              <Trophy className="mx-auto h-7 w-7 text-[#D4AF37]" />
              <p className="mt-2 text-sm font-semibold text-white">
                Match hat noch nicht begonnen
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Sobald die Spieler im Alexandra Palace ans Oche treten, erscheinen hier alle Live-Statistiken, Averages, Doppelquoten und der Satzverlauf.
              </p>
            </div>
          )}

          {/* Set-by-Set Breakdown */}
          {match.sets.length > 0 && p1 && p2 && (
            <div className="rounded-2xl border border-white/[0.08] bg-[#0F151B] p-5">
              <h3 className="mb-3 text-sm font-bold text-white">Satz-für-Satz-Verlauf (Set Breakdown)</h3>
              <div className="arena-scroll overflow-x-auto">
                <table className="w-full min-w-[360px] text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-2 pr-3 font-semibold">Spieler</th>
                      {match.sets.map((s) => (
                        <th key={s.setNumber} className="px-2.5 py-2 text-center font-semibold">
                          Satz {s.setNumber}
                        </th>
                      ))}
                      <th className="pl-3 py-2 text-right font-bold text-[#F0D068]">Sets</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-white">
                        <span className="inline-flex items-center gap-2">
                          <CountryFlag code={p1.country} title={p1.countryNameDe} size="xs" />
                          <span>{p1.name}</span>
                        </span>
                      </td>
                      {match.sets.map((s) => (
                        <td
                          key={s.setNumber}
                          className={`px-2.5 py-2.5 text-center font-mono text-sm ${
                            s.winner === 1
                              ? "font-extrabold text-[#4ADE80]"
                              : s.winner == null
                                ? "font-bold text-[#F0D068]"
                                : "font-semibold text-slate-300"
                          }`}
                        >
                          {s.p1Legs}
                        </td>
                      ))}
                      <td className="pl-3 py-2.5 text-right font-mono text-base font-extrabold text-[#F0D068]">
                        {match.p1Sets}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-white">
                        <span className="inline-flex items-center gap-2">
                          <CountryFlag code={p2.country} title={p2.countryNameDe} size="xs" />
                          <span>{p2.name}</span>
                        </span>
                      </td>
                      {match.sets.map((s) => (
                        <td
                          key={s.setNumber}
                          className={`px-2.5 py-2.5 text-center font-mono text-sm ${
                            s.winner === 2
                              ? "font-extrabold text-[#4ADE80]"
                              : s.winner == null
                                ? "font-bold text-[#F0D068]"
                                : "font-semibold text-slate-300"
                          }`}
                        >
                          {s.p2Legs}
                        </td>
                      ))}
                      <td className="pl-3 py-2.5 text-right font-mono text-base font-extrabold text-[#F0D068]">
                        {match.p2Sets}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Player Facts Cards */}
          {(p1 || p2) && (
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-white">Spieler-Fakten</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {p1 ? (
                  <PlayerFactsCard player={p1} />
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/[0.1] p-4 text-xs text-slate-500">
                    Spieler 1 wird in der Vorrunde ermittelt.
                  </div>
                )}
                {p2 ? (
                  <PlayerFactsCard player={p2} />
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/[0.1] p-4 text-xs text-slate-500">
                    Spieler 2 wird in der Vorrunde ermittelt.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

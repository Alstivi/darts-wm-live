"use client";

import { ArrowRight, BarChart3, CheckCircle2, Clock, Crown, Flame, Target } from "lucide-react";
import { getCheckoutSuggestion } from "@/lib/checkout-table";
import { formatCheckoutStat, formatDeDecimal } from "@/lib/format";
import { MatchData, PlayerInfo } from "@/types/tournament";
import { CountryFlag } from "./CountryFlag";

interface LiveMatchCenterProps {
  matches: MatchData[];
  onSelectMatch: (match: MatchData) => void;
  onOpenSchedule: () => void;
  onOpenBracket: () => void;
}

function PlayerNameCell({
  player,
  isThrowing,
  isWinner,
}: {
  player: PlayerInfo;
  isThrowing?: boolean;
  isWinner?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className="relative shrink-0">
        <CountryFlag code={player.country} title={player.countryNameDe} size="md" />
        {isThrowing && (
          <span
            title="Hat Anwurf (Throw)"
            className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#00E676] ring-2 ring-[#0E1419]"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          {player.seed != null && (
            <span className="shrink-0 rounded bg-white/[0.08] px-1 py-0.5 font-mono text-[10px] font-bold text-slate-300 tabular-nums">
              {player.seed}
            </span>
          )}
          <span
            className={`truncate text-[13px] font-bold sm:text-base ${
              isWinner ? "text-[#4ADE80]" : "text-white"
            }`}
          >
            {player.name}
          </span>
          {player.isDefendingChampion && (
            <Crown className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" aria-label="Titelverteidiger" />
          )}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[10px] sm:text-[11px]">
          {isThrowing && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#00C853]/20 px-1.5 py-0.5 font-bold uppercase tracking-wide text-[#4ADE80]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00E676]" />
              Anwurf
            </span>
          )}
          {player.nickname && (
            <span className="truncate text-slate-400">&bdquo;{player.nickname}&ldquo;</span>
          )}
        </div>
      </div>
    </div>
  );
}

function LiveMatchCard({
  match,
  onSelect,
}: {
  match: MatchData;
  onSelect: (m: MatchData) => void;
}) {
  const p1 = match.player1;
  const p2 = match.player2;
  const stats = match.stats;
  if (!p1 || !p2) return null;

  const p1Checkout = getCheckoutSuggestion(stats?.player1.currentRemaining);
  const p2Checkout = getCheckoutSuggestion(stats?.player2.currentRemaining);

  return (
    <article
      id={`live-match-card-${match.id}`}
      onClick={() => onSelect(match)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(match);
        }
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0E1419] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00C853]/45 hover:bg-[#111920] focus:outline-none focus:ring-2 focus:ring-[#00C853]"
    >
      {/* Broadcast Top Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-black/30 px-3.5 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EF4444]/15 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider text-[#F87171] ring-1 ring-[#EF4444]/40">
            <span className="h-2 w-2 rounded-full bg-[#EF4444] animate-live-dot" />
            LIVE
          </span>
          <span className="truncate text-xs font-semibold text-slate-300">
            {match.roundLabel} · Best of {match.bestOfSets} Sets
          </span>
        </div>
        {match.isSimulatedLive && (
          <span className="shrink-0 rounded bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-semibold text-[#F0D068]">
            Live-Sim
          </span>
        )}
      </div>

      {/* Broadcast Scoreboard Table */}
      <div className="p-3 sm:p-4">
        <div className="mb-2 grid grid-cols-[minmax(0,1fr)_32px_32px_58px] items-center gap-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:grid-cols-[minmax(0,1fr)_48px_48px_76px] sm:gap-2">
          <span>Spieler</span>
          <span className="text-center">Sets</span>
          <span className="text-center">Legs</span>
          <span className="text-right">Rest</span>
        </div>

        <div className="space-y-2">
          {/* Player 1 Row */}
          <div
            className={`grid grid-cols-[minmax(0,1fr)_32px_32px_58px] items-center gap-1.5 rounded-xl px-2.5 py-2.5 transition-colors sm:grid-cols-[minmax(0,1fr)_48px_48px_76px] sm:gap-2 sm:px-3 ${
              match.throwingPlayer === 1
                ? "bg-[#00843D]/[0.14] ring-1 ring-[#00C853]/30"
                : "bg-white/[0.03]"
            }`}
          >
            <PlayerNameCell player={p1} isThrowing={match.throwingPlayer === 1} />
            <div className="text-center font-mono text-lg font-extrabold text-[#F0D068] tabular-nums sm:text-xl">
              {match.p1Sets}
            </div>
            <div className="text-center font-mono text-base font-bold text-white tabular-nums sm:text-lg">
              {match.p1CurrentLegs}
            </div>
            <div className="text-right">
              <div className="font-mono text-lg font-extrabold text-[#4ADE80] tabular-nums sm:text-xl">
                {stats?.player1.currentRemaining ?? 501}
              </div>
              {stats?.player1.lastVisit != null && (
                <div
                  className={`font-mono text-[10px] font-bold whitespace-nowrap tabular-nums ${
                    stats.player1.lastVisit === 180 ? "text-[#F0D068]" : "text-slate-400"
                  }`}
                >
                  {stats.player1.lastVisit === 180 ? "180!" : `L: ${stats.player1.lastVisit}`}
                </div>
              )}
            </div>
          </div>

          {p1Checkout && match.throwingPlayer === 1 && (
            <div className="flex items-center justify-between rounded-lg bg-[#00843D]/20 px-3 py-1.5 text-xs">
              <span className="font-semibold text-[#86EFAC]">Checkout-Weg {p1.name.split(" ").pop()}:</span>
              <span className="font-mono font-bold text-white tabular-nums">{p1Checkout}</span>
            </div>
          )}

          {/* Player 2 Row */}
          <div
            className={`grid grid-cols-[minmax(0,1fr)_32px_32px_58px] items-center gap-1.5 rounded-xl px-2.5 py-2.5 transition-colors sm:grid-cols-[minmax(0,1fr)_48px_48px_76px] sm:gap-2 sm:px-3 ${
              match.throwingPlayer === 2
                ? "bg-[#00843D]/[0.14] ring-1 ring-[#00C853]/30"
                : "bg-white/[0.03]"
            }`}
          >
            <PlayerNameCell player={p2} isThrowing={match.throwingPlayer === 2} />
            <div className="text-center font-mono text-lg font-extrabold text-[#F0D068] tabular-nums sm:text-xl">
              {match.p2Sets}
            </div>
            <div className="text-center font-mono text-base font-bold text-white tabular-nums sm:text-lg">
              {match.p2CurrentLegs}
            </div>
            <div className="text-right">
              <div className="font-mono text-lg font-extrabold text-[#4ADE80] tabular-nums sm:text-xl">
                {stats?.player2.currentRemaining ?? 501}
              </div>
              {stats?.player2.lastVisit != null && (
                <div
                  className={`font-mono text-[10px] font-bold whitespace-nowrap tabular-nums ${
                    stats.player2.lastVisit === 180 ? "text-[#F0D068]" : "text-slate-400"
                  }`}
                >
                  {stats.player2.lastVisit === 180 ? "180!" : `L: ${stats.player2.lastVisit}`}
                </div>
              )}
            </div>
          </div>

          {p2Checkout && match.throwingPlayer === 2 && (
            <div className="flex items-center justify-between rounded-lg bg-[#00843D]/20 px-3 py-1.5 text-xs">
              <span className="font-semibold text-[#86EFAC]">Checkout-Weg {p2.name.split(" ").pop()}:</span>
              <span className="font-mono font-bold text-white tabular-nums">{p2Checkout}</span>
            </div>
          )}
        </div>

        {/* Inline Mini Stats Comparison */}
        {stats && (
          <div className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-xl bg-black/30 p-2.5 text-center ring-1 ring-white/[0.05] sm:mt-4 sm:gap-2 sm:p-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                3-Dart-Avg
              </p>
              <p className="mt-0.5 font-mono text-[11px] font-bold whitespace-nowrap text-white tabular-nums sm:text-xs">
                {formatDeDecimal(stats.player1.threeDartAvg, 1)} · {formatDeDecimal(stats.player2.threeDartAvg, 1)}
              </p>
            </div>
            <div className="min-w-0 border-x border-white/[0.07]">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                180er
              </p>
              <p className="mt-0.5 font-mono text-[11px] font-bold whitespace-nowrap text-[#F0D068] tabular-nums sm:text-xs">
                {stats.player1.count180} : {stats.player2.count180}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Checkout %
              </p>
              <p className="mt-0.5 font-mono text-[11px] font-bold whitespace-nowrap text-[#4ADE80] tabular-nums sm:text-xs">
                {formatDeDecimal(stats.player1.checkoutPct, 0)}% · {formatDeDecimal(stats.player2.checkoutPct, 0)}%
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="mt-auto flex items-center justify-between border-t border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-xs font-semibold text-slate-300 transition-colors group-hover:text-[#4ADE80]">
        <span className="inline-flex items-center gap-1.5">
          <BarChart3 className="h-3.5 w-3.5" />
          Vollständige Live-Statistiken & Satzverlauf
        </span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </article>
  );
}

export function LiveMatchCenter({
  matches,
  onSelectMatch,
  onOpenSchedule,
  onOpenBracket,
}: LiveMatchCenterProps) {
  const liveMatches = matches.filter((m) => m.status === "live");
  const finishedMatches = matches
    .filter((m) => m.status === "finished" && m.player1 && m.player2)
    .sort((a, b) => (b.matchNo ?? 0) - (a.matchNo ?? 0));
  const upcomingMatches = matches
    .filter((m) => m.status === "upcoming" && m.player1 && m.player2)
    .sort((a, b) => (a.matchNo ?? 999) - (b.matchNo ?? 999));

  const germanMatches = matches
    .filter(
      (m) =>
        m.round === 1 &&
        (m.player1?.country === "GER" || m.player2?.country === "GER")
    )
    .sort((a, b) => (a.matchNo ?? 99) - (b.matchNo ?? 99));

  return (
    <div className="space-y-8">
      {/* 1. Prominent LIVE Matches */}
      <section aria-labelledby="live-matches-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-3 w-3 rounded-full bg-[#EF4444] animate-live-dot" />
            <h2 id="live-matches-heading" className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
              Aktuell auf der Ally-Pally-Bühne
            </h2>
            <span className="rounded-full bg-[#EF4444]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#FCA5A5] tabular-nums">
              {liveMatches.length} LIVE
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Klicke auf ein Match für den kompletten Statistik-Vergleich
          </p>
        </div>

        {liveMatches.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {liveMatches.map((m) => (
              <LiveMatchCard key={m.id} match={m} onSelect={onSelectMatch} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0E1419] p-6 text-center text-sm text-slate-400">
            Momentan läuft kein Match. Schalte oben rechts auf den{" "}
            <span className="font-semibold text-[#F0D068]">Demo-Modus</span>, um das Live-Scoreboard jederzeit zu testen.
          </div>
        )}
      </section>

      {/* 2. Latest Results from Alexandra Palace */}
      <section aria-labelledby="recent-results-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[#00C853]" />
            <h2 id="recent-results-heading" className="text-lg font-bold text-white">
              Neueste Ergebnisse & WM-Highlights
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenSchedule}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4ADE80] hover:underline"
          >
            Alle {finishedMatches.length} Ergebnisse im Spielplan
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {finishedMatches.slice(0, 6).map((m) => {
            if (!m.player1 || !m.player2) return null;
            const isUpset =
              (m.winner === 2 && m.player1.seed != null && m.player2.seed == null) ||
              (m.winner === 1 && m.player2.seed != null && m.player1.seed == null);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMatch(m)}
                className="group flex flex-col rounded-2xl border border-white/[0.07] bg-[#0E1419] p-4 text-left transition hover:border-[#00C853]/40 hover:bg-[#131B22]"
              >
                <div className="mb-3 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300">
                    {m.roundLabel} · {m.dayLabel.split(",")[0]}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isUpset && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#D4AF37]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#F0D068]">
                        <Flame className="h-3 w-3" /> Sensation
                      </span>
                    )}
                    <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-medium text-slate-300">
                      Beendet
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {[
                    { p: m.player1, sets: m.p1Sets, avg: m.stats?.player1.threeDartAvg, won: m.winner === 1 },
                    { p: m.player2, sets: m.p2Sets, avg: m.stats?.player2.threeDartAvg, won: m.winner === 2 },
                  ].map((row, i) => (
                    <div key={i} className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <CountryFlag code={row.p.country} title={row.p.countryNameDe} size="sm" />
                        {row.p.seed != null && (
                          <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                            ({row.p.seed})
                          </span>
                        )}
                        <span
                          className={`truncate text-sm ${
                            row.won ? "font-bold text-white" : "font-medium text-slate-300"
                          }`}
                        >
                          {row.p.name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-3 tabular-nums">
                        {row.avg != null && (
                          <span className="font-mono text-[11px] text-slate-400">
                            {formatDeDecimal(row.avg)}
                          </span>
                        )}
                        <span
                          className={`w-5 text-right font-mono text-base font-extrabold ${
                            row.won ? "text-[#4ADE80]" : "text-slate-300"
                          }`}
                        >
                          {row.sets}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {m.stats && (
                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-400 tabular-nums">
                    <span>
                      180s: <strong className="text-slate-200">{m.stats.player1.count180}:{m.stats.player2.count180}</strong>
                    </span>
                    <span>
                      CQ:{" "}
                      <strong className="text-slate-200">
                        {formatCheckoutStat(
                          m.winner === 2 ? m.stats.player2.checkoutPct : m.stats.player1.checkoutPct,
                          m.winner === 2 ? m.stats.player2.checkoutHits : m.stats.player1.checkoutHits,
                          m.winner === 2 ? m.stats.player2.checkoutAttempts : m.stats.player1.checkoutAttempts
                        )}
                      </strong>
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. German Spotlight & Next Up Split */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Deutsche Teilnehmer */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1419] p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 truncate text-sm font-bold text-white sm:text-base">
                <CountryFlag code="GER" title="Deutschland" size="sm" />
                <span className="truncate">Deutsche Teilnehmer (9 Starter)</span>
              </h3>
              <p className="text-xs text-slate-400">Alle Erstrunden-Partien der DTB-Profis auf einen Blick</p>
            </div>
            <button
              type="button"
              onClick={onOpenBracket}
              className="shrink-0 rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.1] hover:text-white"
            >
              Im Baum
            </button>
          </div>
          <div className="space-y-2">
            {germanMatches.map((m) => {
              if (!m.player1 || !m.player2) return null;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMatch(m)}
                  className="flex w-full min-w-0 items-center justify-between gap-2.5 rounded-xl bg-white/[0.025] px-3 py-2.5 text-left transition hover:bg-white/[0.06]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-white">
                      <span className="inline-flex items-center gap-1.5">
                        <CountryFlag code={m.player1.country} title={m.player1.countryNameDe} size="xs" />
                        <span className={m.player1.country === "GER" ? "text-[#F0D068]" : ""}>
                          {m.player1.name}
                        </span>
                      </span>
                      <span className="text-slate-500">vs.</span>
                      <span className="inline-flex items-center gap-1.5">
                        <CountryFlag code={m.player2.country} title={m.player2.countryNameDe} size="xs" />
                        <span className={m.player2.country === "GER" ? "text-[#F0D068]" : ""}>
                          {m.player2.name}
                        </span>
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {m.dayLabel} · {m.scheduledTimeCet} MEZ
                    </p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    {m.status === "live" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EF4444]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#FCA5A5]">
                        LIVE {m.p1Sets}:{m.p2Sets}
                      </span>
                    ) : m.status === "finished" ? (
                      <span className="font-mono text-sm font-bold text-[#4ADE80]">
                        {m.p1Sets} : {m.p2Sets}
                      </span>
                    ) : (
                      <span className="rounded bg-white/[0.06] px-2 py-0.5 text-[11px] text-slate-300">
                        Anstehend
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Nächste Sessions */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1419] p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-[#D4AF37]" />
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-white sm:text-base">
                  Nächste Sessions im Ally Pally
                </h3>
                <p className="text-xs text-slate-400">Alle Uhrzeiten in MEZ (deutsche Ortszeit)</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="shrink-0 rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.1] hover:text-white"
            >
              Spielplan
            </button>
          </div>
          <div className="space-y-2">
            {upcomingMatches.slice(0, 8).map((m) => {
              if (!m.player1 || !m.player2) return null;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMatch(m)}
                  className="flex w-full min-w-0 items-center justify-between gap-2.5 rounded-xl bg-white/[0.025] px-3 py-2.5 text-left transition hover:bg-white/[0.06]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-white">
                      <span className="inline-flex items-center gap-1.5">
                        <CountryFlag code={m.player1.country} title={m.player1.countryNameDe} size="xs" />
                        <span>{m.player1.name}</span>
                      </span>
                      <span className="text-slate-500">vs.</span>
                      <span className="inline-flex items-center gap-1.5">
                        <CountryFlag code={m.player2.country} title={m.player2.countryNameDe} size="xs" />
                        <span>{m.player2.name}</span>
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {m.roundLabel} · {m.dayLabel}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 rounded-lg bg-[#00843D]/15 px-2 py-1 font-mono text-xs font-semibold text-[#86EFAC] tabular-nums">
                    <Target className="h-3 w-3" />
                    {m.scheduledTimeCet}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}


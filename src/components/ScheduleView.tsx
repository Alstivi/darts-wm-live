"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Crown, Filter, GitBranch, List, Moon, Search, Sun, X } from "lucide-react";
import { formatDeDecimal } from "@/lib/format";
import { MatchData, MatchStatus } from "@/types/tournament";
import { CountryFlag } from "./CountryFlag";

interface ScheduleViewProps {
  matches: MatchData[];
  onlyGermanInitial?: boolean;
  onSelectMatch: (match: MatchData) => void;
  onSwitchToBracket: () => void;
}

const ROUND_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 0, label: "Alle Runden" },
  { value: 1, label: "1. Runde (128er)" },
  { value: 2, label: "2. Runde (64er)" },
  { value: 3, label: "3. Runde (32er)" },
  { value: 4, label: "Achtelfinale" },
  { value: 5, label: "Viertelfinale" },
  { value: 6, label: "Halbfinale" },
  { value: 7, label: "Finale" },
];

export function ScheduleView({
  matches,
  onlyGermanInitial = false,
  onSelectMatch,
  onSwitchToBracket,
}: ScheduleViewProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | MatchStatus>("all");
  const [roundFilter, setRoundFilter] = useState<number>(0);
  const [onlyGerman, setOnlyGerman] = useState<boolean>(onlyGermanInitial);

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return matches
      .filter((m) => {
        if (statusFilter !== "all" && m.status !== statusFilter) return false;
        if (roundFilter !== 0 && m.round !== roundFilter) return false;
        if (onlyGerman) {
          const hasGer = m.player1?.country === "GER" || m.player2?.country === "GER";
          if (!hasGer) return false;
        }
        if (q) {
          const hay = [
            m.player1?.name,
            m.player2?.name,
            m.player1?.nickname,
            m.player2?.nickname,
            m.player1?.countryNameDe,
            m.player2?.countryNameDe,
            m.roundLabel,
            m.dayLabel,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.dayIso !== b.dayIso) return a.dayIso.localeCompare(b.dayIso);
        if (a.sessionType !== b.sessionType) return a.sessionType === "afternoon" ? -1 : 1;
        return (a.matchNo ?? a.bracketSlot + 100) - (b.matchNo ?? b.bracketSlot + 100);
      });
  }, [matches, query, statusFilter, roundFilter, onlyGerman]);

  // Group chronologically by day -> session
  const groupedDays = useMemo(() => {
    const dayMap = new Map<
      string,
      {
        dayIso: string;
        dayLabel: string;
        sessions: Map<string, { sessionType: "afternoon" | "evening"; sessionLabel: string; items: MatchData[] }>;
      }
    >();

    for (const m of filteredMatches) {
      let dayGroup = dayMap.get(m.dayIso);
      if (!dayGroup) {
        dayGroup = { dayIso: m.dayIso, dayLabel: m.dayLabel, sessions: new Map() };
        dayMap.set(m.dayIso, dayGroup);
      }
      const sessKey = `${m.sessionType}::${m.sessionLabel}`;
      let sessGroup = dayGroup.sessions.get(sessKey);
      if (!sessGroup) {
        sessGroup = { sessionType: m.sessionType, sessionLabel: m.sessionLabel, items: [] };
        dayGroup.sessions.set(sessKey, sessGroup);
      }
      sessGroup.items.push(m);
    }

    return Array.from(dayMap.values()).map((d) => ({
      ...d,
      sessions: Array.from(d.sessions.values()),
    }));
  }, [filteredMatches]);

  const hasActiveFilters = query !== "" || statusFilter !== "all" || roundFilter !== 0 || onlyGerman;

  return (
    <section className="space-y-5" aria-labelledby="schedule-heading">
      {/* Header + View Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="schedule-heading" className="flex items-center gap-2 text-xl font-extrabold text-white">
            <CalendarDays className="h-5 w-5 text-[#00C853]" />
            Spielplan & Ergebnisse
          </h2>
          <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
            {filteredMatches.length} von {matches.length} Turnierspielen angezeigt · Alle Zeiten in MEZ
          </p>
        </div>

        {/* Toggle between Listenansicht & Turnierbaum */}
        <div className="inline-flex self-start rounded-xl bg-[#0E1419] p-1 ring-1 ring-white/[0.08] sm:self-auto">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg bg-[#00843D] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <List className="h-3.5 w-3.5" />
            Listenansicht
          </button>
          <button
            id="switch-to-bracket-from-schedule"
            type="button"
            onClick={onSwitchToBracket}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:text-white"
          >
            <GitBranch className="h-3.5 w-3.5" />
            Turnierbaum (128er)
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0E1419] p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-[1fr_200px_auto]">
          {/* Search Input */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="schedule-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Spielername, Spitzname oder Nation suchen (z. B. Schindler, Littler)..."
              className="w-full rounded-xl border border-white/[0.09] bg-black/35 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#00C853] focus:outline-none focus:ring-1 focus:ring-[#00C853]"
            />
          </div>

          {/* Round Select */}
          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <select
              id="schedule-round-select"
              value={roundFilter}
              onChange={(e) => setRoundFilter(Number(e.target.value))}
              aria-label="Runde filtern"
              className="w-full appearance-none rounded-xl border border-white/[0.09] bg-black/35 py-2.5 pl-9 pr-8 text-sm font-medium text-white focus:border-[#00C853] focus:outline-none"
            >
              {ROUND_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#0E1419]">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* German Filter Button */}
          <button
            id="schedule-german-filter"
            type="button"
            onClick={() => setOnlyGerman((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              onlyGerman
                ? "bg-[#D4AF37] text-[#090C10] shadow-sm"
                : "bg-white/[0.05] text-slate-200 ring-1 ring-white/[0.09] hover:bg-white/[0.1]"
            }`}
          >
            <CountryFlag code="GER" title="Deutschland" size="xs" />
            <span>Deutsche Spieler</span>
          </button>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "Alle Status" },
                { id: "live", label: "Live" },
                { id: "finished", label: "Beendet" },
                { id: "upcoming", label: "Anstehend" },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                id={`schedule-status-${st.id}`}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st.id
                    ? "bg-[#00843D] text-white"
                    : "bg-white/[0.04] text-slate-300 hover:bg-white/[0.09]"
                }`}
              >
                {st.id === "live" && <span className="h-2 w-2 rounded-full bg-[#EF4444]" />}
                {st.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
                setRoundFilter(0);
                setOnlyGerman(false);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" /> Filter zurücksetzen
            </button>
          )}
        </div>
      </div>

      {/* Chronological Day & Session Groups */}
      {groupedDays.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0E1419] p-10 text-center">
          <p className="text-sm font-semibold text-white">Keine Matches für diese Filterauswahl gefunden.</p>
          <p className="mt-1 text-xs text-slate-400">
            Passe Suchbegriff, Runde oder Status-Filter an.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedDays.map((day) => (
            <div key={day.dayIso} className="space-y-3">
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#F0D068]">
                  {day.dayLabel}
                </h3>
                <div className="h-px flex-1 bg-white/[0.08]" />
              </div>

              <div className="space-y-4">
                {day.sessions.map((sess) => (
                  <div
                    key={`${day.dayIso}-${sess.sessionLabel}`}
                    className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1419]"
                  >
                    <div className="flex items-center justify-between border-b border-white/[0.07] bg-black/30 px-4 py-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                        {sess.sessionType === "afternoon" ? (
                          <Sun className="h-4 w-4 text-[#F0D068]" />
                        ) : (
                          <Moon className="h-4 w-4 text-[#4ADE80]" />
                        )}
                        <span>{sess.sessionLabel}</span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {sess.items.length} {sess.items.length === 1 ? "Match" : "Matches"}
                      </span>
                    </div>

                    <div className="divide-y divide-white/[0.05]">
                      {sess.items.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectMatch(m)}
                          className="grid w-full grid-cols-1 items-center gap-3 px-4 py-3 text-left transition hover:bg-white/[0.04] sm:grid-cols-[95px_1fr_92px_1fr_110px]"
                        >
                          {/* Meta Column */}
                          <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:gap-1">
                            <span className="rounded bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-300">
                              {m.roundLabel}
                            </span>
                            {m.status === "live" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#EF4444]/15 px-2 py-0.5 text-[10px] font-extrabold text-[#F87171]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#EF4444] animate-live-dot" />
                                LIVE
                              </span>
                            ) : (
                              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                {m.matchNo ? `Spiel #${String(m.matchNo).padStart(2, "0")}` : m.scheduledTimeCet}
                              </span>
                            )}
                          </div>

                          {/* Player 1 – Flag ALWAYS BEFORE name */}
                          <div className="flex min-w-0 items-center justify-start gap-2 sm:justify-end">
                            <div className="min-w-0 sm:text-right">
                              <div className="flex items-center gap-1.5 sm:justify-end">
                                {m.player1 && (
                                  <CountryFlag
                                    code={m.player1.country}
                                    title={m.player1.countryNameDe}
                                    size="sm"
                                  />
                                )}
                                {m.player1?.seed != null && (
                                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                                    ({m.player1.seed})
                                  </span>
                                )}
                                <span
                                  className={`truncate text-sm ${
                                    m.winner === 1
                                      ? "font-extrabold text-white"
                                      : m.player1?.country === "GER"
                                        ? "font-bold text-[#F0D068]"
                                        : "font-semibold text-slate-200"
                                  }`}
                                >
                                  {m.player1?.name ?? "TBD"}
                                </span>
                                {m.player1?.isDefendingChampion && (
                                  <Crown className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                                )}
                              </div>
                              {m.stats && (
                                <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                                  Avg {formatDeDecimal(m.stats.player1.threeDartAvg)}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Score Center – always shows 0 on 3:0 */}
                          <div className="flex items-center justify-center">
                            {m.status === "upcoming" ? (
                              <span className="rounded-lg bg-white/[0.05] px-3 py-1 font-mono text-xs font-semibold text-slate-400 tabular-nums">
                                vs.
                              </span>
                            ) : (
                              <div
                                className={`rounded-xl px-3 py-1 text-center font-mono text-base font-extrabold tabular-nums ${
                                  m.status === "live"
                                    ? "bg-[#EF4444]/15 text-white ring-1 ring-[#EF4444]/35"
                                    : "bg-black/40 text-white ring-1 ring-white/[0.08]"
                                }`}
                              >
                                <span className={m.winner === 1 ? "text-[#4ADE80]" : "text-slate-200"}>
                                  {m.p1Sets}
                                </span>
                                <span className="mx-1 text-slate-500">:</span>
                                <span className={m.winner === 2 ? "text-[#4ADE80]" : "text-slate-200"}>
                                  {m.p2Sets}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Player 2 – Flag ALWAYS BEFORE name */}
                          <div className="flex min-w-0 items-center justify-start gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                {m.player2 && (
                                  <CountryFlag
                                    code={m.player2.country}
                                    title={m.player2.countryNameDe}
                                    size="sm"
                                  />
                                )}
                                {m.player2?.seed != null && (
                                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                                    ({m.player2.seed})
                                  </span>
                                )}
                                <span
                                  className={`truncate text-sm ${
                                    m.winner === 2
                                      ? "font-extrabold text-white"
                                      : m.player2?.country === "GER"
                                        ? "font-bold text-[#F0D068]"
                                        : "font-semibold text-slate-200"
                                  }`}
                                >
                                  {m.player2?.name ?? "TBD"}
                                </span>
                                {m.player2?.isDefendingChampion && (
                                  <Crown className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                                )}
                              </div>
                              {m.stats && (
                                <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                                  Avg {formatDeDecimal(m.stats.player2.threeDartAvg)}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Right Action Tag */}
                          <div className="hidden justify-end sm:flex">
                            <span className="rounded-lg bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                              {m.stats ? "Statistiken →" : "Vorschau →"}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

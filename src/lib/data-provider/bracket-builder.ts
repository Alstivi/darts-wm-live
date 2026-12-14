import { getCountryMeta, getPlayerProfile, normalizePlayerKey } from "@/data/player-profiles";
import { MatchData, PlayerInfo, SessionType, SetBreakdown, TournamentSummary } from "@/types/tournament";
import { buildEnrichedStatsForFinishedMatch } from "./stats-engine";
import { RawScheduleEntry, RawSlot, RawTournamentDataset } from "./types";

const ROUND_META: Record<1 | 2 | 3 | 4 | 5 | 6 | 7, { label: string; bestOf: number; firstTo: number }> = {
  1: { label: "1. Runde", bestOf: 5, firstTo: 3 },
  2: { label: "2. Runde", bestOf: 5, firstTo: 3 },
  3: { label: "3. Runde", bestOf: 7, firstTo: 4 },
  4: { label: "Achtelfinale", bestOf: 7, firstTo: 4 },
  5: { label: "Viertelfinale", bestOf: 9, firstTo: 5 },
  6: { label: "Halbfinale", bestOf: 11, firstTo: 6 },
  7: { label: "Finale", bestOf: 13, firstTo: 7 },
};

const DAY_MAP: Record<string, { iso: string; de: string }> = {
  "Friday, 11 December 2026": { iso: "2026-12-11", de: "Freitag, 11. Dez. 2026" },
  "Saturday, 12 December 2026": { iso: "2026-12-12", de: "Samstag, 12. Dez. 2026" },
  "Sunday, 13 December 2026": { iso: "2026-12-13", de: "Sonntag, 13. Dez. 2026" },
  "Monday, 14 December 2026": { iso: "2026-12-14", de: "Montag, 14. Dez. 2026" },
  "Tuesday, 15 December 2026": { iso: "2026-12-15", de: "Dienstag, 15. Dez. 2026" },
  "Wednesday, 16 December 2026": { iso: "2026-12-16", de: "Mittwoch, 16. Dez. 2026" },
  "Thursday, 17 December 2026": { iso: "2026-12-17", de: "Donnerstag, 17. Dez. 2026" },
  "Friday, 18 December 2026": { iso: "2026-12-18", de: "Freitag, 18. Dez. 2026" },
  "Saturday, 19 December 2026": { iso: "2026-12-19", de: "Samstag, 19. Dez. 2026" },
  "Sunday, 20 December 2026": { iso: "2026-12-20", de: "Sonntag, 20. Dez. 2026" },
  "Monday, 21 December 2026": { iso: "2026-12-21", de: "Montag, 21. Dez. 2026" },
  "Tuesday, 22 December 2026": { iso: "2026-12-22", de: "Dienstag, 22. Dez. 2026" },
  "Wednesday, 23 December 2026": { iso: "2026-12-23", de: "Mittwoch, 23. Dez. 2026" },
  "Sunday, 27 December 2026": { iso: "2026-12-27", de: "Sonntag, 27. Dez. 2026" },
  "Monday, 28 December 2026": { iso: "2026-12-28", de: "Montag, 28. Dez. 2026" },
  "Tuesday, 29 December 2026": { iso: "2026-12-29", de: "Dienstag, 29. Dez. 2026" },
  "Wednesday, 30 December 2026": { iso: "2026-12-30", de: "Mittwoch, 30. Dez. 2026" },
  "Friday, 1 January 2027": { iso: "2027-01-01", de: "Freitag, 1. Jan. 2027" },
  "Saturday, 2 January 2027": { iso: "2027-01-02", de: "Samstag, 2. Jan. 2027" },
  "Sunday, 3 January 2027": { iso: "2027-01-03", de: "Sonntag, 3. Jan. 2027" },
};

const DEFAULT_ROUND_DATES: Record<number, { iso: string; de: string; session: SessionType; timeCet: string }> = {
  2: { iso: "2026-12-20", de: "20.–23. Dez. 2026", session: "evening", timeCet: "20:00" },
  3: { iso: "2026-12-27", de: "27.–29. Dez. 2026", session: "evening", timeCet: "20:00" },
  4: { iso: "2026-12-29", de: "29.–30. Dez. 2026", session: "evening", timeCet: "20:00" },
  5: { iso: "2027-01-01", de: "Freitag, 1. Jan. 2027", session: "evening", timeCet: "20:00" },
  6: { iso: "2027-01-02", de: "Samstag, 2. Jan. 2027", session: "evening", timeCet: "20:30" },
  7: { iso: "2027-01-03", de: "Sonntag, 3. Jan. 2027", session: "evening", timeCet: "21:00" },
};

function parseSessionInfo(rawLabel: string): { type: SessionType; labelDe: string; timeCet: string } {
  const lower = rawLabel.toLowerCase();
  const isAfternoon = lower.includes("afternoon");
  if (isAfternoon) {
    return { type: "afternoon", labelDe: "Nachmittagssession · 13:30 MEZ", timeCet: "13:30" };
  }
  if (lower.includes("20:00")) {
    return { type: "evening", labelDe: "Abendsession · 21:00 MEZ", timeCet: "21:00" };
  }
  if (lower.includes("19:30")) {
    return { type: "evening", labelDe: "Abendsession · 20:30 MEZ", timeCet: "20:30" };
  }
  return { type: "evening", labelDe: "Abendsession · 20:00 MEZ", timeCet: "20:00" };
}

function buildPlayerInfo(slot: RawSlot): PlayerInfo {
  const countryMeta = getCountryMeta(slot.country);
  const profile = getPlayerProfile(slot.name);
  return {
    id: normalizePlayerKey(slot.name).replace(/[^a-z0-9]+/g, "-"),
    name: slot.name,
    country: slot.country,
    flag: countryMeta.flag,
    countryNameDe: countryMeta.nameDe,
    seed: slot.seed,
    isQualifier: slot.qualifier,
    isDefendingChampion: profile.isDefendingChampion,
    nickname: profile.nickname,
    walkOnSong: profile.walkOnSong,
    bestWorldResult: profile.bestWorldResult,
  };
}

function getQuarterForSlot(round: number, bracketSlot: number): 0 | 1 | 2 | 3 | 4 {
  if (round >= 6) return 0;
  const matchesInRound = 64 >> (round - 1);
  const perQuarter = matchesInRound / 4;
  return (Math.floor(bracketSlot / perQuarter) + 1) as 1 | 2 | 3 | 4;
}

function buildPairKey(a: string, b: string): string {
  return [normalizePlayerKey(a), normalizePlayerKey(b)].sort().join("::");
}

export function buildTournamentFromRaw(dataset: RawTournamentDataset): {
  matches: MatchData[];
  summary: TournamentSummary;
} {
  // Index schedule entries by player-pair key for accurate date/session/set-breakdown lookup
  const scheduleByPair = new Map<string, RawScheduleEntry>();
  const scheduleByRoundSlot = new Map<string, RawScheduleEntry[]>();

  for (const entry of dataset.schedule) {
    if (entry.p1Name && entry.p2Name && !entry.p1Name.toLowerCase().includes("winner")) {
      scheduleByPair.set(buildPairKey(entry.p1Name, entry.p2Name), entry);
    }
    const list = scheduleByRoundSlot.get(`r${entry.round}`) ?? [];
    list.push(entry);
    scheduleByRoundSlot.set(`r${entry.round}`, list);
  }

  // Index all 128 players by normalized name
  const playerByKey = new Map<string, PlayerInfo>();
  const sortedSlots = [...dataset.slots].sort((a, b) => a.drawPos - b.drawPos);
  for (const s of sortedSlots) {
    const p = buildPlayerInfo(s);
    playerByKey.set(normalizePlayerKey(p.name), p);
  }

  const allMatches: MatchData[] = [];
  const matchesByRound = new Map<number, MatchData[]>();

  // Round 1: 64 matches from 128 draw slots
  const r1Matches: MatchData[] = [];
  for (let i = 0; i < 64; i++) {
    const s1 = sortedSlots[i * 2];
    const s2 = sortedSlots[i * 2 + 1];
    if (!s1 || !s2) continue;
    const p1 = buildPlayerInfo(s1);
    const p2 = buildPlayerInfo(s2);

    const sched = scheduleByPair.get(buildPairKey(p1.name, p2.name));
    const dayMeta = sched ? DAY_MAP[sched.dayTitle] : undefined;
    const sessionMeta = sched
      ? parseSessionInfo(sched.sessionLabel)
      : { type: "evening" as SessionType, labelDe: "Abendsession · 20:00 MEZ", timeCet: "20:00" };

    // Handle possible player order swap between draw bracket and schedule row
    const isSwapped =
      sched != null &&
      normalizePlayerKey(sched.p1Name) === normalizePlayerKey(p2.name) &&
      normalizePlayerKey(sched.p2Name) === normalizePlayerKey(p1.name);

    const p1Sets =
      sched && sched.p1Sets != null && sched.p2Sets != null
        ? isSwapped
          ? sched.p2Sets
          : sched.p1Sets
        : s1.score ?? 0;
    const p2Sets =
      sched && sched.p1Sets != null && sched.p2Sets != null
        ? isSwapped
          ? sched.p1Sets
          : sched.p2Sets
        : s2.score ?? 0;

    const p1Avg =
      sched && sched.p1Avg != null && sched.p2Avg != null
        ? isSwapped
          ? sched.p2Avg
          : sched.p1Avg
        : s1.avg;
    const p2Avg =
      sched && sched.p1Avg != null && sched.p2Avg != null
        ? isSwapped
          ? sched.p1Avg
          : sched.p2Avg
        : s2.avg;

    const hasResult =
      (sched?.p1Sets != null && sched?.p2Sets != null) || (s1.score != null && s2.score != null);
    const isFinished = hasResult && (p1Sets >= 3 || p2Sets >= 3);
    const isLive = hasResult && !isFinished && (p1Sets > 0 || p2Sets > 0);
    const winner: 1 | 2 | null = isFinished ? (p1Sets > p2Sets ? 1 : 2) : null;

    const sets: SetBreakdown[] = (sched?.sets ?? []).map(([l1, l2], idx) => {
      const a = isSwapped ? l2 : l1;
      const b = isSwapped ? l1 : l2;
      return {
        setNumber: idx + 1,
        p1Legs: a,
        p2Legs: b,
        winner: a > b ? 1 : b > a ? 2 : null,
      };
    });

    const matchId = `r1-m${String(i + 1).padStart(2, "0")}`;
    const stats =
      isFinished || isLive
        ? buildEnrichedStatsForFinishedMatch(
            matchId,
            p1.name,
            p2.name,
            p1Avg,
            p2Avg,
            sets,
            p1Sets,
            p2Sets
          )
        : undefined;

    r1Matches.push({
      id: matchId,
      matchNo: sched?.matchNo,
      round: 1,
      roundLabel: ROUND_META[1].label,
      bestOfSets: ROUND_META[1].bestOf,
      firstToSets: ROUND_META[1].firstTo,
      quarter: getQuarterForSlot(1, i),
      bracketSlot: i,
      dayIso: dayMeta?.iso ?? "2026-12-19",
      dayLabel: dayMeta?.de ?? "11.–19. Dez. 2026",
      sessionType: sessionMeta.type,
      sessionLabel: sessionMeta.labelDe,
      scheduledTimeCet: sessionMeta.timeCet,
      status: isFinished ? "finished" : isLive ? "live" : "upcoming",
      player1: p1,
      player2: p2,
      p1Sets,
      p2Sets,
      p1CurrentLegs: 0,
      p2CurrentLegs: 0,
      winner,
      sets,
      stats,
    });
  }

  matchesByRound.set(1, r1Matches);
  allMatches.push(...r1Matches);

  // Rounds 2..7: propagate winners through the full 128-player knockout tree
  for (let round = 2 as 2 | 3 | 4 | 5 | 6 | 7; round <= 7; round = (round + 1) as 2 | 3 | 4 | 5 | 6 | 7) {
    const prevRoundMatches = matchesByRound.get(round - 1) ?? [];
    const count = 64 >> (round - 1);
    const roundList: MatchData[] = [];
    const roundMeta = ROUND_META[round];
    const defaultDate = DEFAULT_ROUND_DATES[round];

    for (let slot = 0; slot < count; slot++) {
      const feeder1 = prevRoundMatches[slot * 2];
      const feeder2 = prevRoundMatches[slot * 2 + 1];
      const p1 =
        feeder1?.winner === 1
          ? feeder1.player1
          : feeder1?.winner === 2
            ? feeder1.player2
            : null;
      const p2 =
        feeder2?.winner === 1
          ? feeder2.player1
          : feeder2?.winner === 2
            ? feeder2.player2
            : null;

      const progress = dataset.bracketProgress?.[`r${round}-s${slot}`];
      const resolvedP1 =
        p1 ?? (progress?.p1Name ? playerByKey.get(normalizePlayerKey(progress.p1Name)) ?? null : null);
      const resolvedP2 =
        p2 ?? (progress?.p2Name ? playerByKey.get(normalizePlayerKey(progress.p2Name)) ?? null : null);

      const sched =
        resolvedP1 && resolvedP2
          ? scheduleByPair.get(buildPairKey(resolvedP1.name, resolvedP2.name))
          : undefined;
      const dayMeta = sched ? DAY_MAP[sched.dayTitle] : undefined;
      const sessionMeta = sched
        ? parseSessionInfo(sched.sessionLabel)
        : {
            type: defaultDate.session,
            labelDe:
              defaultDate.session === "afternoon"
                ? `Nachmittagssession · ${defaultDate.timeCet} MEZ`
                : `Abendsession · ${defaultDate.timeCet} MEZ`,
            timeCet: defaultDate.timeCet,
          };

      const isSwapped =
        sched != null &&
        resolvedP1 != null &&
        resolvedP2 != null &&
        normalizePlayerKey(sched.p1Name) === normalizePlayerKey(resolvedP2.name);

      const p1Sets =
        sched && sched.p1Sets != null && sched.p2Sets != null
          ? isSwapped
            ? sched.p2Sets
            : sched.p1Sets
          : progress?.p1Score ?? 0;
      const p2Sets =
        sched && sched.p1Sets != null && sched.p2Sets != null
          ? isSwapped
            ? sched.p1Sets
            : sched.p2Sets
          : progress?.p2Score ?? 0;

      const p1Avg =
        sched && sched.p1Avg != null && sched.p2Avg != null
          ? isSwapped
            ? sched.p2Avg
            : sched.p1Avg
          : progress?.p1Avg ?? null;
      const p2Avg =
        sched && sched.p1Avg != null && sched.p2Avg != null
          ? isSwapped
            ? sched.p1Avg
            : sched.p2Avg
          : progress?.p2Avg ?? null;

      const hasResult =
        (sched?.p1Sets != null && sched?.p2Sets != null) ||
        (progress?.p1Score != null && progress?.p2Score != null);
      const isFinished = hasResult && (p1Sets >= roundMeta.firstTo || p2Sets >= roundMeta.firstTo);
      const isLive = hasResult && !isFinished && (p1Sets > 0 || p2Sets > 0);
      const winner: 1 | 2 | null = isFinished ? (p1Sets > p2Sets ? 1 : 2) : null;

      const sets: SetBreakdown[] = (sched?.sets ?? []).map(([l1, l2], idx) => {
        const a = isSwapped ? l2 : l1;
        const b = isSwapped ? l1 : l2;
        return { setNumber: idx + 1, p1Legs: a, p2Legs: b, winner: a > b ? 1 : b > a ? 2 : null };
      });

      const matchId = `r${round}-m${String(slot + 1).padStart(2, "0")}`;
      const stats =
        (isFinished || isLive) && resolvedP1 && resolvedP2
          ? buildEnrichedStatsForFinishedMatch(
              matchId,
              resolvedP1.name,
              resolvedP2.name,
              p1Avg,
              p2Avg,
              sets,
              p1Sets,
              p2Sets
            )
          : undefined;

      roundList.push({
        id: matchId,
        matchNo: sched?.matchNo,
        round,
        roundLabel: roundMeta.label,
        bestOfSets: roundMeta.bestOf,
        firstToSets: roundMeta.firstTo,
        quarter: getQuarterForSlot(round, slot),
        bracketSlot: slot,
        dayIso: dayMeta?.iso ?? defaultDate.iso,
        dayLabel: dayMeta?.de ?? defaultDate.de,
        sessionType: sessionMeta.type,
        sessionLabel: sessionMeta.labelDe,
        scheduledTimeCet: sessionMeta.timeCet,
        status: isFinished ? "finished" : isLive ? "live" : "upcoming",
        player1: resolvedP1,
        player2: resolvedP2,
        p1Sets,
        p2Sets,
        p1CurrentLegs: 0,
        p2CurrentLegs: 0,
        winner,
        sets,
        stats,
      });
    }

    matchesByRound.set(round, roundList);
    allMatches.push(...roundList);
  }

  return {
    matches: allMatches,
    summary: computeTournamentSummary(allMatches, dataset.highCheckouts),
  };
}

export function computeTournamentSummary(
  matches: MatchData[],
  highCheckouts?: { score: number; players: string[] }
): TournamentSummary {
  const completedMatches = matches.filter((m) => m.status === "finished").length;
  const liveMatchesCount = matches.filter((m) => m.status === "live").length;

  const r1Matches = matches.filter((m) => m.round === 1);
  const allGermans = new Set<string>();
  const eliminatedGermans = new Set<string>();

  for (const m of r1Matches) {
    if (m.player1?.country === "GER") allGermans.add(m.player1.name);
    if (m.player2?.country === "GER") allGermans.add(m.player2.name);
  }
  for (const m of matches) {
    if (m.status === "finished" && m.winner) {
      const loser = m.winner === 1 ? m.player2 : m.player1;
      if (loser?.country === "GER") eliminatedGermans.add(loser.name);
    }
  }

  let bestAvg = { player: "Luke Littler", avg: 102.1, round: "1. Runde" };
  let total180s = 0;

  for (const m of matches) {
    if (!m.stats) continue;
    total180s += m.stats.player1.count180 + m.stats.player2.count180;
    if (m.player1 && m.stats.player1.threeDartAvg > bestAvg.avg) {
      bestAvg = { player: m.player1.name, avg: m.stats.player1.threeDartAvg, round: m.roundLabel };
    }
    if (m.player2 && m.stats.player2.threeDartAvg > bestAvg.avg) {
      bestAvg = { player: m.player2.name, avg: m.stats.player2.threeDartAvg, round: m.roundLabel };
    }
  }

  return {
    name: "PDC World Darts Championship 2026/27",
    sponsorName: "Paddy Power World Darts Championship",
    venue: "Alexandra Palace (Great Hall)",
    city: "London",
    datesLabel: "11. Dez. 2026 – 3. Jan. 2027",
    prizePoolLabel: "5.000.000 £",
    winnerPrizeLabel: "1.000.000 £",
    defendingChampion: "Luke Littler",
    totalPlayers: 128,
    totalMatches: matches.length,
    completedMatches,
    liveMatchesCount,
    germanPlayersRemaining: Math.max(0, allGermans.size - eliminatedGermans.size),
    germanPlayersTotal: allGermans.size || 9,
    highestCheckouts: highCheckouts ?? { score: 170, players: ["Scott Williams", "Chris Dobey"] },
    highestAverage: bestAvg,
    total180s,
  };
}

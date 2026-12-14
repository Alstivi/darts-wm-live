export type MatchStatus = "live" | "finished" | "upcoming";
export type DataMode = "live" | "demo";
export type SessionType = "afternoon" | "evening";

export interface PlayerInfo {
  id: string;
  name: string;
  country: string; // ISO/PDC 3-letter code e.g. ENG, GER, NED
  flag: string; // Emoji flag
  countryNameDe: string;
  seed: number | null;
  isQualifier: boolean;
  isDefendingChampion?: boolean;
  nickname?: string;
  walkOnSong?: string;
  bestWorldResult?: string;
}

export interface PlayerMatchStats {
  threeDartAvg: number;
  firstNineAvg: number;
  checkoutPct: number;
  checkoutHits: number;
  checkoutAttempts: number;
  count180: number;
  count140Plus: number;
  count100Plus: number;
  highestCheckout: number;
  tonPlusFinishes: number;
  breaks: number;
  holds: number;
  legsWon: number;
  currentRemaining?: number;
  lastVisit?: number;
}

export interface SetBreakdown {
  setNumber: number;
  p1Legs: number;
  p2Legs: number;
  winner?: 1 | 2 | null;
}

export interface MatchData {
  id: string;
  matchNo?: number;
  round: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  roundLabel: string;
  bestOfSets: number;
  firstToSets: number;
  /** 1 = Obere Hälfte 1, 2 = Obere Hälfte 2, 3 = Untere Hälfte 1, 4 = Untere Hälfte 2, 0 = Halbfinale/Finale */
  quarter: 0 | 1 | 2 | 3 | 4;
  bracketSlot: number;
  dayIso: string;
  dayLabel: string;
  sessionType: SessionType;
  sessionLabel: string;
  scheduledTimeCet: string;
  status: MatchStatus;
  player1: PlayerInfo | null;
  player2: PlayerInfo | null;
  p1Sets: number;
  p2Sets: number;
  p1CurrentLegs: number;
  p2CurrentLegs: number;
  throwingPlayer?: 1 | 2;
  winner?: 1 | 2 | null;
  sets: SetBreakdown[];
  stats?: {
    player1: PlayerMatchStats;
    player2: PlayerMatchStats;
    statsOrigin: "official-enriched" | "live-telemetry";
  };
  isSimulatedLive?: boolean;
  sourceNote?: string;
}

export interface TournamentSummary {
  name: string;
  sponsorName: string;
  venue: string;
  city: string;
  datesLabel: string;
  prizePoolLabel: string;
  winnerPrizeLabel: string;
  defendingChampion: string;
  totalPlayers: number;
  totalMatches: number;
  completedMatches: number;
  liveMatchesCount: number;
  germanPlayersRemaining: number;
  germanPlayersTotal: number;
  highestCheckouts: { score: number; players: string[] };
  highestAverage: { player: string; avg: number; round: string };
  total180s: number;
}

export interface TournamentResponse {
  modeRequested: DataMode;
  modeActive: DataMode;
  fallbackActive: boolean;
  fallbackReason?: string;
  providerName: string;
  sourceAttribution: string;
  lastUpdated: string;
  cacheTtlSeconds: number;
  serverTick: number;
  tournament: TournamentSummary;
  matches: MatchData[];
}

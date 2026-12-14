export interface RawSlot {
  section: number;
  slot: number;
  drawPos: number;
  name: string;
  country: string;
  seed: number | null;
  qualifier: boolean;
  avg: number | null;
  score: number | null;
}

export interface RawScheduleEntry {
  dayTitle: string;
  sessionLabel: string;
  matchNo: number;
  round: number;
  p1Name: string;
  p1Avg: number | null;
  p2Name: string;
  p2Avg: number | null;
  p1Sets: number | null;
  p2Sets: number | null;
  sets: [number, number][];
}

export interface RawBracketProgress {
  /** round (2..7) -> bracketSlot (0-based) -> { p1Name?, p2Name?, p1Score?, p2Score?, p1Avg?, p2Avg? } */
  [key: string]: {
    p1Name?: string;
    p2Name?: string;
    p1Score?: number | null;
    p2Score?: number | null;
    p1Avg?: number | null;
    p2Avg?: number | null;
  };
}

export interface RawTournamentDataset {
  slots: RawSlot[];
  schedule: RawScheduleEntry[];
  bracketProgress?: RawBracketProgress;
  highCheckouts?: { score: number; players: string[] };
  fetchedAt: string;
}

export interface TournamentDataProvider {
  readonly id: string;
  readonly name: string;
  readonly attribution: string;
  fetchRawTournament(): Promise<RawTournamentDataset>;
}

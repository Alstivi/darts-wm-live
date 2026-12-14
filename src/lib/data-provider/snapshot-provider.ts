import snapshotJson from "@/data/wm2027-snapshot.json";
import { RawScheduleEntry, RawSlot, RawTournamentDataset, TournamentDataProvider } from "./types";

interface SnapshotFileShape {
  slots: RawSlot[];
  schedule: RawScheduleEntry[];
}

const typedSnapshot = snapshotJson as SnapshotFileShape;

export class SnapshotFallbackProvider implements TournamentDataProvider {
  readonly id = "wm2027-snapshot";
  readonly name = "Ally Pally 2026/27 Verifizierter Snapshot + Live-Engine";
  readonly attribution = "Verifizierter 128er-Turnierstand (Stand 14.12.2026) + dynamische Live-Simulation";

  async fetchRawTournament(): Promise<RawTournamentDataset> {
    return {
      slots: typedSnapshot.slots,
      schedule: typedSnapshot.schedule,
      highCheckouts: { score: 170, players: ["Scott Williams", "Chris Dobey"] },
      fetchedAt: new Date().toISOString(),
    };
  }
}

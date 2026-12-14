import { DataMode, TournamentResponse } from "@/types/tournament";
import { buildTournamentFromRaw, computeTournamentSummary } from "./bracket-builder";
import { SnapshotFallbackProvider } from "./snapshot-provider";
import { applyDynamicLiveOverlay } from "./stats-engine";
import { RawTournamentDataset } from "./types";
import { WikipediaLiveProvider } from "./wikipedia-provider";

export const CACHE_TTL_SECONDS = 20;

const wikipediaProvider = new WikipediaLiveProvider();
const snapshotProvider = new SnapshotFallbackProvider();

interface CachedEntry {
  dataset: RawTournamentDataset;
  expiresAt: number;
}

let liveCache: CachedEntry | null = null;

async function fetchLiveDatasetWithCache(): Promise<{
  dataset: RawTournamentDataset;
  fromCache: boolean;
}> {
  const now = Date.now();
  if (liveCache && liveCache.expiresAt > now) {
    return { dataset: liveCache.dataset, fromCache: true };
  }

  const dataset = await wikipediaProvider.fetchRawTournament();
  liveCache = {
    dataset,
    expiresAt: now + CACHE_TTL_SECONDS * 1000,
  };
  return { dataset, fromCache: false };
}

export async function getTournamentData(modeRequested: DataMode): Promise<{
  payload: TournamentResponse;
  upstreamStatus: "live_ok" | "live_cached" | "fallback" | "demo";
}> {
  const serverTick = Math.floor(Date.now() / 6000);

  if (modeRequested === "demo") {
    const raw = await snapshotProvider.fetchRawTournament();
    const built = buildTournamentFromRaw(raw);
    const liveMatches = applyDynamicLiveOverlay(built.matches, serverTick, 3);
    const summary = computeTournamentSummary(liveMatches, raw.highCheckouts);

    return {
      upstreamStatus: "demo",
      payload: {
        modeRequested: "demo",
        modeActive: "demo",
        fallbackActive: false,
        providerName: snapshotProvider.name,
        sourceAttribution: snapshotProvider.attribution,
        lastUpdated: new Date().toISOString(),
        cacheTtlSeconds: CACHE_TTL_SECONDS,
        serverTick,
        tournament: summary,
        matches: liveMatches,
      },
    };
  }

  // Live mode: try official Wikipedia MediaWiki API first (with 20s server cache)
  try {
    const { dataset, fromCache } = await fetchLiveDatasetWithCache();
    const built = buildTournamentFromRaw(dataset);
    const hasRealLiveMatch = built.matches.some((m) => m.status === "live");

    if (hasRealLiveMatch) {
      return {
        upstreamStatus: fromCache ? "live_cached" : "live_ok",
        payload: {
          modeRequested: "live",
          modeActive: "live",
          fallbackActive: false,
          providerName: wikipediaProvider.name,
          sourceAttribution: wikipediaProvider.attribution,
          lastUpdated: dataset.fetchedAt,
          cacheTtlSeconds: CACHE_TTL_SECONDS,
          serverTick,
          tournament: built.summary,
          matches: built.matches,
        },
      };
    }

    // Real tournament results & schedule loaded, but no live match on stage right now:
    // transparently overlay dynamic Ally Pally live preview so Live-Match-Center stays interactive!
    const withLivePreview = applyDynamicLiveOverlay(built.matches, serverTick, 2);
    const summary = computeTournamentSummary(withLivePreview, dataset.highCheckouts);

    return {
      upstreamStatus: fromCache ? "live_cached" : "live_ok",
      payload: {
        modeRequested: "live",
        modeActive: "live",
        fallbackActive: true,
        fallbackReason:
          "Aktuell pausiert der Spielbetrieb im Alexandra Palace zwischen zwei Sessions. Alle offiziellen WM-Ergebnisse, Averages & der Turnierbaum sind live geladen – im Live-Match-Center laufen automatisch dynamische Demo-Live-Matches zum Testen.",
        providerName: wikipediaProvider.name,
        sourceAttribution: wikipediaProvider.attribution,
        lastUpdated: dataset.fetchedAt,
        cacheTtlSeconds: CACHE_TTL_SECONDS,
        serverTick,
        tournament: summary,
        matches: withLivePreview,
      },
    };
  } catch {
    // Upstream unreachable -> seamless transparent fallback to verified local snapshot + live demo
    const raw = await snapshotProvider.fetchRawTournament();
    const built = buildTournamentFromRaw(raw);
    const liveMatches = applyDynamicLiveOverlay(built.matches, serverTick, 3);
    const summary = computeTournamentSummary(liveMatches, raw.highCheckouts);

    return {
      upstreamStatus: "fallback",
      payload: {
        modeRequested: "live",
        modeActive: "demo",
        fallbackActive: true,
        fallbackReason:
          "Externe Live-Datenquelle aktuell nicht erreichbar. Die App nutzt automatisch den verifizierten WM-2026/27-Turnierstand mit dynamisch aktualisierten Live-Matches.",
        providerName: snapshotProvider.name,
        sourceAttribution: snapshotProvider.attribution,
        lastUpdated: new Date().toISOString(),
        cacheTtlSeconds: CACHE_TTL_SECONDS,
        serverTick,
        tournament: summary,
        matches: liveMatches,
      },
    };
  }
}

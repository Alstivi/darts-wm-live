"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatTimeDe } from "@/lib/format";
import { DataMode, MatchData, TournamentResponse } from "@/types/tournament";
import { BracketView } from "./BracketView";
import { Header, MainTab } from "./Header";
import { LiveMatchCenter } from "./LiveMatchCenter";
import { MatchDetailModal } from "./MatchDetailModal";
import { ScheduleView } from "./ScheduleView";
import { TournamentHero } from "./TournamentHero";

interface DartsWmAppProps {
  initialData: TournamentResponse;
}

export function DartsWmApp({ initialData }: DartsWmAppProps) {
  const [data, setData] = useState<TournamentResponse>(initialData);
  const [mode, setMode] = useState<DataMode>(initialData.modeRequested);
  const [activeTab, setActiveTab] = useState<MainTab>("live");
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [germanScheduleShortcut, setGermanScheduleShortcut] = useState(false);

  const fetchLatest = useCallback(async (targetMode: DataMode) => {
    setIsRefreshing(true);
    try {
      const res = await fetch(`/api/tournament?mode=${targetMode}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const next: TournamentResponse = await res.json();
      setData(next);
    } catch {
      // Retain existing state if network temporarily drops
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Switch mode immediately on toggle
  const handleModeChange = (nextMode: DataMode) => {
    setMode(nextMode);
    void fetchLatest(nextMode);
  };

  // Automatic live polling (every 8s in demo for lively ticking, every 20s in live mode)
  useEffect(() => {
    const intervalMs = mode === "demo" ? 8000 : 20000;
    const timer = setInterval(() => {
      void fetchLatest(mode);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [mode, fetchLatest]);

  // Keep open MatchDetailModal synchronized with latest polled live stats
  const selectedMatch: MatchData | null = useMemo(() => {
    if (!selectedMatchId) return null;
    return data.matches.find((m) => m.id === selectedMatchId) ?? null;
  }, [data.matches, selectedMatchId]);

  const lastUpdatedLabel = useMemo(() => formatTimeDe(data.lastUpdated), [data.lastUpdated]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab !== "schedule") setGermanScheduleShortcut(false);
        }}
        mode={mode}
        onModeChange={handleModeChange}
        liveCount={data.tournament.liveMatchesCount}
        lastUpdatedLabel={lastUpdatedLabel}
        isRefreshing={isRefreshing}
        onManualRefresh={() => void fetchLatest(mode)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <TournamentHero
          tournament={data.tournament}
          modeActive={data.modeActive}
          fallbackActive={data.fallbackActive}
          fallbackReason={data.fallbackReason}
          lastUpdatedLabel={lastUpdatedLabel}
          onSwitchToDemo={() => handleModeChange("demo")}
          onFilterGermans={() => {
            setGermanScheduleShortcut(true);
            setActiveTab("schedule");
          }}
        />

        {activeTab === "live" && (
          <LiveMatchCenter
            matches={data.matches}
            onSelectMatch={(m) => setSelectedMatchId(m.id)}
            onOpenSchedule={() => setActiveTab("schedule")}
            onOpenBracket={() => setActiveTab("bracket")}
          />
        )}

        {activeTab === "schedule" && (
          <ScheduleView
            key={germanScheduleShortcut ? "ger-on" : "ger-off"}
            matches={data.matches}
            onlyGermanInitial={germanScheduleShortcut}
            onSelectMatch={(m) => setSelectedMatchId(m.id)}
            onSwitchToBracket={() => setActiveTab("bracket")}
          />
        )}

        {activeTab === "bracket" && (
          <BracketView
            matches={data.matches}
            onSelectMatch={(m) => setSelectedMatchId(m.id)}
            onSwitchToSchedule={() => setActiveTab("schedule")}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-white/[0.07] bg-black/30">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            <strong className="text-slate-200">Darts WM Live 2026/27</strong> · Paddy Power World Darts Championship · Alexandra Palace, London
          </p>
          <p className="text-[11px] text-slate-500">
            Datenquelle: {data.sourceAttribution} · Server-Cache: {data.cacheTtlSeconds}s
          </p>
        </div>
      </footer>

      <MatchDetailModal
        match={selectedMatch}
        onClose={() => setSelectedMatchId(null)}
      />
    </div>
  );
}

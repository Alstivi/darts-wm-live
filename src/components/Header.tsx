"use client";

import { CalendarDays, GitBranch, Radio, RefreshCw, Sparkles, Trophy } from "lucide-react";
import { DataMode } from "@/types/tournament";

export type MainTab = "live" | "schedule" | "bracket";

interface HeaderProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
  mode: DataMode;
  onModeChange: (mode: DataMode) => void;
  liveCount: number;
  lastUpdatedLabel: string;
  isRefreshing: boolean;
  onManualRefresh: () => void;
}

export function Header({
  activeTab,
  onTabChange,
  mode,
  onModeChange,
  liveCount,
  lastUpdatedLabel,
  isRefreshing,
  onManualRefresh,
}: HeaderProps) {
  const navItems: Array<{ id: MainTab; label: string; icon: React.ReactNode; badge?: number }> = [
    {
      id: "live",
      label: "Live-Center",
      icon: <Radio className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
      badge: liveCount > 0 ? liveCount : undefined,
    },
    {
      id: "schedule",
      label: "Spielplan",
      icon: <CalendarDays className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
    },
    {
      id: "bracket",
      label: "Turnierbaum",
      icon: <GitBranch className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#070A0D]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-2 sm:h-16 sm:gap-3">
          {/* Brand Crest */}
          <button
            type="button"
            onClick={() => onTabChange("live")}
            className="flex min-w-0 items-center gap-2 text-left group focus:outline-none sm:gap-3"
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00843D] to-[#005226] shadow-inner ring-1 ring-[#00C853]/30 sm:h-10 sm:w-10">
              <Trophy className="h-4 w-4 text-[#F0D068] transition-transform duration-200 group-hover:scale-105 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="truncate text-xs font-extrabold tracking-tight text-white sm:text-base">
                  DARTS WM LIVE
                </span>
                <span className="hidden rounded bg-[#D4AF37]/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-[#F0D068] sm:inline-block">
                  2026/27
                </span>
              </div>
              <p className="hidden truncate text-[11px] font-medium text-slate-400 sm:block">
                Alexandra Palace · Great Hall
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Hauptnavigation"
            className="hidden items-center gap-1 rounded-xl bg-[#0E1419] p-1 ring-1 ring-white/[0.07] md:flex"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-desktop-${item.id}`}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all ${
                    active
                      ? "bg-[#00843D] text-white shadow-sm"
                      : "text-slate-300 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge != null && (
                    <span
                      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                        active ? "bg-[#EF4444] text-white" : "bg-[#EF4444]/20 text-[#FCA5A5]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Mode Switch + Refresh */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div
              role="group"
              aria-label="Datenmodus umschalten"
              className="flex items-center rounded-xl bg-[#0E1419] p-0.5 ring-1 ring-white/[0.08] sm:p-1"
            >
              <button
                id="mode-toggle-live"
                type="button"
                onClick={() => onModeChange("live")}
                className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-all sm:gap-1.5 sm:px-3 sm:text-xs ${
                  mode === "live"
                    ? "bg-[#00843D] text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2 ${
                    mode === "live" ? "bg-[#00E676] animate-live-dot" : "bg-slate-600"
                  }`}
                />
                <span className="sm:hidden">Live</span>
                <span className="hidden sm:inline">Live-Daten</span>
              </button>
              <button
                id="mode-toggle-demo"
                type="button"
                onClick={() => onModeChange("demo")}
                className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-all sm:gap-1.5 sm:px-3 sm:text-xs ${
                  mode === "demo"
                    ? "bg-[#D4AF37] text-[#090C10] shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sparkles className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                <span className="sm:hidden">Demo</span>
                <span className="hidden sm:inline">Demo-Modus</span>
              </button>
            </div>

            <button
              id="manual-refresh-btn"
              type="button"
              onClick={onManualRefresh}
              title={`Daten aktualisieren (Stand: ${lastUpdatedLabel})`}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0E1419] text-slate-300 ring-1 ring-white/[0.08] transition hover:bg-[#151D24] hover:text-white sm:h-9 sm:w-9"
            >
              <RefreshCw className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isRefreshing ? "animate-spin text-[#00C853]" : ""}`} />
              <span className="sr-only">Aktualisieren</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <nav aria-label="Mobile Navigation" className="grid grid-cols-3 gap-1.5 pb-2.5 md:hidden">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-mobile-${item.id}`}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold whitespace-nowrap transition-all ${
                  active
                    ? "bg-[#00843D] text-white"
                    : "bg-[#0E1419] text-slate-300 ring-1 ring-white/[0.06]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge != null && (
                  <span className="rounded-full bg-[#EF4444] px-1.5 text-[10px] font-bold text-white tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

import { metric } from "@vercel/functions";
import { NextRequest, NextResponse } from "next/server";
import { CACHE_TTL_SECONDS, getTournamentData } from "@/lib/data-provider";
import { DataMode } from "@/types/tournament";

export async function GET(request: NextRequest) {
  const startedAt = performance.now();
  const modeParam = request.nextUrl.searchParams.get("mode");
  const mode: DataMode = modeParam === "demo" ? "demo" : "live";

  try {
    const { payload, upstreamStatus } = await getTournamentData(mode);

    metric("tournament.api.requests", 1, {
      mode,
      outcome: "success",
      upstream: upstreamStatus,
      fallback: String(payload.fallbackActive),
    });

    const cacheHeader =
      mode === "demo"
        ? "no-store"
        : `public, s-maxage=${CACHE_TTL_SECONDS}, stale-while-revalidate=${CACHE_TTL_SECONDS * 2}`;

    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": cacheHeader,
        "X-Data-Provider": payload.modeActive,
      },
    });
  } catch (error) {
    metric("tournament.api.requests", 1, {
      mode,
      outcome: "error",
      upstream: "error",
      fallback: "false",
    });
    console.error("[/api/tournament] Error:", error);
    return NextResponse.json(
      { error: "Turnierdaten konnten nicht geladen werden." },
      { status: 500 }
    );
  } finally {
    metric("tournament.api.duration_ms", Math.round(performance.now() - startedAt), {
      mode,
    });
  }
}

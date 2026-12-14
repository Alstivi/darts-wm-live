import { normalizePlayerKey } from "@/data/player-profiles";
import {
  RawBracketProgress,
  RawScheduleEntry,
  RawSlot,
  RawTournamentDataset,
  TournamentDataProvider,
} from "./types";

const WIKIPEDIA_API_URL =
  "https://en.wikipedia.org/w/api.php?action=parse&page=2027_PDC_World_Darts_Championship&prop=wikitext&format=json";

function cleanWikiText(input: string): string {
  return input
    .replace(/’/g, "'")
    .replace(/`/g, "'")
    .replace(/&nbsp;/g, "")
    .replace(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g, "$1")
    .replace(/'''?/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseTeamCell(raw: string): { name: string | null; flag: string | null; avg: number | null } {
  let name: string | null = null;
  let flag: string | null = null;
  let avg: number | null = null;

  const pdcMatch = raw.match(/\{\{PDCFlag\|([^}]+)\}\}/);
  if (pdcMatch) {
    const parts = pdcMatch[1].split("|");
    for (const part of parts) {
      const p = part.trim();
      if (p.startsWith("txt=")) {
        name = cleanWikiText(p.slice(4));
      } else if (p.startsWith("flag=")) {
        flag = p.slice(5).trim();
      } else if (p.startsWith("avg=")) {
        const parsed = parseFloat(p.slice(4).trim());
        if (!Number.isNaN(parsed)) avg = parsed;
      } else if (!p.includes("=") && !name && p.length > 0) {
        name = cleanWikiText(p);
      }
    }
    return { name, flag, avg };
  }

  const fiMatch = raw.match(/\{\{flagicon\|([A-Z]{2,3})\}\}\s*(.+)/);
  if (fiMatch) {
    flag = fiMatch[1];
    name = cleanWikiText(fiMatch[2]);
    return { name, flag, avg };
  }

  return { name: null, flag: null, avg: null };
}

function parsePlayerWithAvg(cell: string): { name: string; avg: number | null } {
  const clean = cleanWikiText(cell);
  const avgMatch = clean.match(/(\d{2,3}\.\d{2})\s*$/);
  if (!avgMatch) return { name: clean, avg: null };
  return {
    name: clean.slice(0, avgMatch.index).trim(),
    avg: parseFloat(avgMatch[1]),
  };
}

export function parseWikipediaWikitext(wikitext: string): RawTournamentDataset {
  // 1. Extract country codes & canonical player names
  const flags = new Map<string, string>();
  const canonicalNames = new Map<string, string>();

  const qStart = wikitext.indexOf("====International qualifiers====");
  const qEnd = wikitext.indexOf("==Summary==");
  const qualSlice = qStart !== -1 && qEnd !== -1 ? wikitext.slice(qStart, qEnd) : wikitext;

  const flagAthleteRegex = /\{\{flagathlete\|([^}]+)\|([A-Z]{2,3})\}\}/g;
  let faMatch: RegExpExecArray | null;
  while ((faMatch = flagAthleteRegex.exec(qualSlice)) !== null) {
    const name = cleanWikiText(faMatch[1]);
    const country = faMatch[2];
    const key = normalizePlayerKey(name);
    flags.set(key, country);
    canonicalNames.set(key, name);
  }

  // 2. Parse Draw sections (1..8)
  const drawStart = wikitext.indexOf("==Draw==");
  const drawEnd = wikitext.indexOf("==Representation==");
  const drawSlice = drawStart !== -1 ? wikitext.slice(drawStart, drawEnd === -1 ? undefined : drawEnd) : "";

  const sectionParts = drawSlice.split(/====Section (\d+)====/);
  const slots: RawSlot[] = [];
  const bracketProgress: RawBracketProgress = {};

  for (let i = 1; i < sectionParts.length; i += 2) {
    const secNum = parseInt(sectionParts[i], 10);
    const secBody = sectionParts[i + 1] ?? "";

    // RD1: 16 slots per section (128 total)
    for (let slot = 1; slot <= 16; slot++) {
      const sStr = String(slot).padStart(2, "0");
      const seedM = secBody.match(new RegExp(`\\|\\s*RD1-seed${sStr}\\s*=\\s*([^\\n|]*)`));
      const teamM = secBody.match(new RegExp(`\\|\\s*RD1-team${sStr}\\s*=\\s*(.+?)(?=\\n|\\|\\s*RD1-score)`));
      const scoreM = secBody.match(new RegExp(`\\|\\s*RD1-score${sStr}\\s*=\\s*([^\\n|]*)`));

      const parsed = parseTeamCell(teamM?.[1]?.trim() ?? "");
      if (!parsed.name) continue;

      const key = normalizePlayerKey(parsed.name);
      const seedRaw = cleanWikiText(seedM?.[1] ?? "");
      const seed = /^\d+$/.test(seedRaw) ? parseInt(seedRaw, 10) : null;
      const qualifier = seedRaw === "Q";
      const scoreRaw = cleanWikiText(scoreM?.[1] ?? "");
      const score = /^\d+$/.test(scoreRaw) ? parseInt(scoreRaw, 10) : null;

      slots.push({
        section: secNum,
        slot,
        drawPos: (secNum - 1) * 16 + slot,
        name: canonicalNames.get(key) ?? parsed.name,
        country: parsed.flag ?? flags.get(key) ?? "ENG",
        seed,
        qualifier,
        avg: parsed.avg,
        score,
      });
    }

    // RD2..RD4 progress inside each section
    for (const rd of [2, 3, 4] as const) {
      const teamsInSec = 16 >> (rd - 1);
      const matchesInSec = teamsInSec / 2;
      for (let m = 0; m < matchesInSec; m++) {
        const s1 = String(m * 2 + 1).padStart(2, "0");
        const s2 = String(m * 2 + 2).padStart(2, "0");
        const t1 = parseTeamCell(
          secBody.match(new RegExp(`\\|\\s*RD${rd}-team${s1}\\s*=\\s*(.+?)(?=\\n|\\|\\s*RD${rd}-score)`))?.[1]?.trim() ?? ""
        );
        const t2 = parseTeamCell(
          secBody.match(new RegExp(`\\|\\s*RD${rd}-team${s2}\\s*=\\s*(.+?)(?=\\n|\\|\\s*RD${rd}-score)`))?.[1]?.trim() ?? ""
        );
        const sc1Raw = cleanWikiText(secBody.match(new RegExp(`\\|\\s*RD${rd}-score${s1}\\s*=\\s*([^\\n|]*)`))?.[1] ?? "");
        const sc2Raw = cleanWikiText(secBody.match(new RegExp(`\\|\\s*RD${rd}-score${s2}\\s*=\\s*([^\\n|]*)`))?.[1] ?? "");

        if (t1.name || t2.name) {
          const globalSlot = (secNum - 1) * matchesInSec + m;
          bracketProgress[`r${rd}-s${globalSlot}`] = {
            p1Name: t1.name ?? undefined,
            p2Name: t2.name ?? undefined,
            p1Score: /^\d+$/.test(sc1Raw) ? parseInt(sc1Raw, 10) : null,
            p2Score: /^\d+$/.test(sc2Raw) ? parseInt(sc2Raw, 10) : null,
            p1Avg: t1.avg,
            p2Avg: t2.avg,
          };
        }
      }
    }
  }

  // 3. Parse Finals (QF=5, SF=6, F=7)
  const finalsStart = drawSlice.indexOf("===Finals===");
  const q1Start = drawSlice.indexOf("===First quarter===");
  if (finalsStart !== -1 && q1Start !== -1) {
    const finalsSlice = drawSlice.slice(finalsStart, q1Start);
    const finalsRounds: Array<{ rd: number; round: number; matches: number }> = [
      { rd: 1, round: 5, matches: 4 },
      { rd: 2, round: 6, matches: 2 },
      { rd: 3, round: 7, matches: 1 },
    ];
    for (const fr of finalsRounds) {
      for (let m = 0; m < fr.matches; m++) {
        const s1 = String(m * 2 + 1);
        const s2 = String(m * 2 + 2);
        const t1 = parseTeamCell(
          finalsSlice.match(new RegExp(`\\|\\s*RD${fr.rd}-team${s1}\\s*=\\s*(.+?)(?=\\n|\\|\\s*RD${fr.rd}-score)`))?.[1]?.trim() ?? ""
        );
        const t2 = parseTeamCell(
          finalsSlice.match(new RegExp(`\\|\\s*RD${fr.rd}-team${s2}\\s*=\\s*(.+?)(?=\\n|\\|\\s*RD${fr.rd}-score)`))?.[1]?.trim() ?? ""
        );
        const sc1Raw = cleanWikiText(finalsSlice.match(new RegExp(`\\|\\s*RD${fr.rd}-score${s1}\\s*=\\s*([^\\n|]*)`))?.[1] ?? "");
        const sc2Raw = cleanWikiText(finalsSlice.match(new RegExp(`\\|\\s*RD${fr.rd}-score${s2}\\s*=\\s*([^\\n|]*)`))?.[1] ?? "");
        if (t1.name || t2.name) {
          bracketProgress[`r${fr.round}-s${m}`] = {
            p1Name: t1.name ?? undefined,
            p2Name: t2.name ?? undefined,
            p1Score: /^\d+$/.test(sc1Raw) ? parseInt(sc1Raw, 10) : null,
            p2Score: /^\d+$/.test(sc2Raw) ? parseInt(sc2Raw, 10) : null,
            p1Avg: t1.avg,
            p2Avg: t2.avg,
          };
        }
      }
    }
  }

  // 4. Parse Schedule tables
  const schedStart = wikitext.indexOf("==Schedule==");
  const schedSlice = schedStart !== -1 && drawStart !== -1 ? wikitext.slice(schedStart, drawStart) : "";
  const dayBlocks = schedSlice.split(/\{\{hidden begin\|[^}]*title=([^}]+)\}\}/);
  const schedule: RawScheduleEntry[] = [];

  for (let i = 1; i < dayBlocks.length; i += 2) {
    const dayTitle = dayBlocks[i].trim();
    const dayBody = dayBlocks[i + 1] ?? "";
    const tableMatches = dayBody.matchAll(/\{\|\s*class="wikitable"([\s\S]*?)\|\}/g);

    for (const tblMatch of tableMatches) {
      const tbl = tblMatch[1];
      const capM = tbl.match(/\|\+\s*(.+)/);
      const sessionLabel = cleanWikiText(capM?.[1] ?? "");
      const rows = tbl.split(/\n\|-\s*\n/).slice(1);
      let currentRound = 1;

      for (const row of rows) {
        const trimmed = row.trim().replace(/^\|/, "").trim();
        const cells = trimmed.split("||").map((c) => c.trim());
        if (cells.length < 4) continue;

        const matchNoRaw = cleanWikiText(cells[0]);
        if (!/^\d+$/.test(matchNoRaw)) continue;
        const matchNo = parseInt(matchNoRaw, 10);

        let idx = 1;
        const c1Clean = cleanWikiText(cells[1].replace(/.*\|/, ""));
        if (
          cells[1].includes("rowspan") ||
          /^\d+$/.test(c1Clean) ||
          ["QF", "SF", "F", "Final"].includes(c1Clean)
        ) {
          if (c1Clean === "QF") currentRound = 5;
          else if (c1Clean === "SF") currentRound = 6;
          else if (c1Clean === "F" || c1Clean === "Final") currentRound = 7;
          else if (/^\d+$/.test(c1Clean)) currentRound = parseInt(c1Clean, 10);
          idx = 2;
        }

        const p1 = parsePlayerWithAvg(cells[idx] ?? "");
        const scoreCell = cells[idx + 1] ?? "";
        const p2 = parsePlayerWithAvg(cells[idx + 2] ?? "");
        const setCells = cells.slice(idx + 3);

        const scM = scoreCell.match(/\{\{dart score\|(\d+)\|(\d+)\}\}/);
        const sets: [number, number][] = [];
        for (const sc of setCells) {
          const sm = sc.match(/\{\{dart score\|(\d+)\|(\d+)\}\}/);
          if (sm) {
            sets.push([parseInt(sm[1], 10), parseInt(sm[2], 10)]);
          }
        }

        schedule.push({
          dayTitle,
          sessionLabel,
          matchNo,
          round: currentRound,
          p1Name: p1.name,
          p1Avg: p1.avg,
          p2Name: p2.name,
          p2Avg: p2.avg,
          p1Sets: scM ? parseInt(scM[1], 10) : null,
          p2Sets: scM ? parseInt(scM[2], 10) : null,
          sets,
        });
      }
    }
  }

  // 5. Parse High Checkout from infobox
  let highCheckouts: { score: number; players: string[] } | undefined;
  const hcMatch = wikitext.match(/\|\s*high\s*checkout\s*=\s*([^\n]+)/i);
  if (hcMatch) {
    const scoreNum = hcMatch[1].match(/\b(1[0-7]\d)\b/);
    const players = Array.from(hcMatch[1].matchAll(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g)).map((m) =>
      cleanWikiText(m[1])
    );
    if (scoreNum) {
      highCheckouts = {
        score: parseInt(scoreNum[1], 10),
        players: players.length > 0 ? players : ["Scott Williams", "Chris Dobey"],
      };
    }
  }

  return {
    slots,
    schedule,
    bracketProgress,
    highCheckouts,
    fetchedAt: new Date().toISOString(),
  };
}

export class WikipediaLiveProvider implements TournamentDataProvider {
  readonly id = "wikipedia-live";
  readonly name = "Wikipedia MediaWiki Live-Feed (PDC WM 2026/27)";
  readonly attribution = "Live-Turnierdaten via Wikipedia MediaWiki API (CC BY-SA 4.0)";

  async fetchRawTournament(): Promise<RawTournamentDataset> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);

    try {
      const response = await fetch(WIKIPEDIA_API_URL, {
        headers: {
          "User-Agent": "DartsWMLive/1.0 (https://github.com/Alstivi/darts-wm-live)",
          Accept: "application/json",
        },
        signal: controller.signal,
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Wikipedia API HTTP ${response.status}`);
      }

      const json = (await response.json()) as {
        parse?: { wikitext?: { "*": string } };
      };
      const wikitext = json.parse?.wikitext?.["*"];
      if (!wikitext || wikitext.length < 5000) {
        throw new Error("Wikipedia API lieferte unvollständige Turnierdaten");
      }

      const dataset = parseWikipediaWikitext(wikitext);
      if (dataset.slots.length < 120) {
        throw new Error(`Ungültiges Draw-Format (${dataset.slots.length}/128 Spieler geparst)`);
      }
      return dataset;
    } finally {
      clearTimeout(timer);
    }
  }
}

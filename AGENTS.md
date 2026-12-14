# AGENTS.md – Verbindliche Projekt- & Deployment-Regeln

Dieses Projekt ist die Web-App **Darts WM Live** für die **PDC World Darts Championship 2026/27 (Alexandra Palace, London)**.
Alle KI-Agenten (lokal sowie in Remote-Sitzungen) müssen die folgenden Regeln strikt einhalten.

## 1. GitHub- & Deploy-Workflow (Verbindlich!)

1. **Niemals ungefragt pushen:**
   Führe **niemals** automatisch oder ungefragt einen `git push` aus. Ein Push darf **ausschließlich** dann erfolgen, wenn der Benutzer ausdrücklich ein Kommando wie **„Deploy“**, **„Push“**, **„Veröffentlichen“** oder **„Neue Version bauen“** gibt.

2. **Verbindliche Reihenfolge beim Deploy-Kommando:**
   Sobald der Benutzer eines dieser Kommandos gibt, führe automatisch exakt diese Schritte in genau dieser Reihenfolge aus:
   1. **Build & TypeScript-Check:** Führe `npx tsc --noEmit` und `npm run build` aus, um sicherzustellen, dass die Anwendung fehlerfrei kompiliert und baut. **Bei Fehlern sofort abbrechen** und die Fehler zuerst vollständig beheben.
   2. **Sicherheits- & Status-Check:** Prüfe `git status` und stelle sicher, dass **keine** geheimen Dateien (`.env`, `.env.local`, API-Keys, Tokens) oder unnötige Artefakte/Build-Dateien gestagt oder committet werden. Pflege `.gitignore` sauber.
   3. **Commit auf Deutsch:** Erstelle einen kurzen, verständlichen Commit-Text auf Deutsch, der klar beschreibt, was geändert wurde (z. B. `git commit -m "Spielplan-Filter und Live-Statistiken erweitert"`).
   4. **Push nach GitHub:** Führe `git push origin main` aus.
   5. **Kurze Rückmeldung auf Deutsch:** Melde dem Benutzer direkt danach kurz und verständlich zurück:
      - Was genau committet und gepusht wurde (inkl. Commit-Zusammenfassung)
      - Dass Vercel den neuen Build automatisch über die GitHub-Anbindung gestartet hat.

## 2. Kommunikation & Stil

- Erkläre kritische Git-, Build- und Deployment-Schritte kurz, verständlich und auf Deutsch (einsteigerfreundlich).
- Benutzeroberfläche der App: Deutsch (mit gängigen Darts-Fachbegriffen wie Average, Checkout, 180s, Sets, Legs, Break).
- Architektur-Prinzip: Alle externen Turnier- und Live-Daten laufen sauber gekapselt über das `DataProvider`-Modul (`src/lib/data-provider/`) und die Server-API-Route `/api/tournament`.

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

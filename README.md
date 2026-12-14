# Darts WM Live 2026/27 – Ally Pally Match Center

Moderne, schnelle und mobilfreundliche Web-App für die **Paddy Power PDC World Darts Championship 2026/27** im Alexandra Palace (Great Hall, London – 11. Dezember 2026 bis 3. Januar 2027, 128 Spieler, 5 Mio. £ Preisgeld).

## Funktionen

- **Live-Match-Center:** Aktuelle Matches ganz oben mit pulsierendem LIVE-Indikator, Satz- & Leg-Stand, Anwurf-Anzeige (Throw-Indikator) und aktuellem Restscore inkl. Checkout-Weg.
- **Detail-Statistiken:** Seitenvergleich mit Fortschrittsbalken für 3-Dart-Average, First-9-Average, Checkout-Quote (% & Treffer/Versuche), 180er / 140+ / 100+, High Finish, 100+ Finishes, Breaks & Hold of Throw, Satz-für-Satz-Verlauf sowie Spieler-Fakten.
- **Kompletter Spielplan:** Chronologische Listenansicht nach Spieltagen & Sessions (Nachmittag/Abend) mit Suche und Filtern (Spielername, Runde, Status, Deutsche Spieler).
- **Interaktiver 128er-Turnierbaum (Bracket):** Horizontal scroll- und zoombarer Baum mit Schnellnavigation zu allen vier Vierteln sowie der Finalrunde.
- **Live-Daten + Demo-Modus:** Server-API-Route `/api/tournament` mit 20s-Caching, gekapseltem `DataProvider`-Modul (offizielle MediaWiki-API für Live-Turnierdaten) und nahtlosem Fallback auf realistische, sich dynamisch aktualisierende Ally-Pally-Live-Daten.

## Entwicklung

```bash
npm install
npm run dev
```

Für das Deployment auf **Vercel** ist das Projekt direkt für Next.js App Router + Serverless API-Routen vorkonfiguriert. Die verbindlichen Git- & Deploy-Regeln stehen in [`AGENTS.md`](./AGENTS.md).

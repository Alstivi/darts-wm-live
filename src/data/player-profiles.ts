export interface PlayerProfileMeta {
  nickname?: string;
  walkOnSong?: string;
  bestWorldResult?: string;
  isDefendingChampion?: boolean;
}

export const COUNTRY_META: Record<string, { flag: string; nameDe: string }> = {
  ENG: { flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", nameDe: "England" },
  GER: { flag: "🇩🇪", nameDe: "Deutschland" },
  NED: { flag: "🇳🇱", nameDe: "Niederlande" },
  SCO: { flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿", nameDe: "Schottland" },
  WAL: { flag: "🏴󠁧󠁢󠁷󠁬󠁳󠁿", nameDe: "Wales" },
  NIR: { flag: "🇬🇧", nameDe: "Nordirland" },
  IRL: { flag: "🇮🇪", nameDe: "Irland" },
  AUS: { flag: "🇦🇺", nameDe: "Australien" },
  BEL: { flag: "🇧🇪", nameDe: "Belgien" },
  POL: { flag: "🇵🇱", nameDe: "Polen" },
  AUT: { flag: "🇦🇹", nameDe: "Österreich" },
  USA: { flag: "🇺🇸", nameDe: "USA" },
  CAN: { flag: "🇨🇦", nameDe: "Kanada" },
  JPN: { flag: "🇯🇵", nameDe: "Japan" },
  SWE: { flag: "🇸🇪", nameDe: "Schweden" },
  NOR: { flag: "🇳🇴", nameDe: "Norwegen" },
  CZE: { flag: "🇨🇿", nameDe: "Tschechien" },
  PHL: { flag: "🇵🇭", nameDe: "Philippinen" },
  PHI: { flag: "🇵🇭", nameDe: "Philippinen" },
  HKG: { flag: "🇭🇰", nameDe: "Hongkong" },
  MAC: { flag: "🇲🇴", nameDe: "Macau" },
  TUR: { flag: "🇹🇷", nameDe: "Türkei" },
  IND: { flag: "🇮🇳", nameDe: "Indien" },
  CHN: { flag: "🇨🇳", nameDe: "China" },
  POR: { flag: "🇵🇹", nameDe: "Portugal" },
  HUN: { flag: "🇭🇺", nameDe: "Ungarn" },
  ARG: { flag: "🇦🇷", nameDe: "Argentinien" },
  NZL: { flag: "🇳🇿", nameDe: "Neuseeland" },
  KEN: { flag: "🇰🇪", nameDe: "Kenia" },
  RSA: { flag: "🇿🇦", nameDe: "Südafrika" },
  ESP: { flag: "🇪🇸", nameDe: "Spanien" },
  LVA: { flag: "🇱🇻", nameDe: "Lettland" },
  LTU: { flag: "🇱🇹", nameDe: "Litauen" },
};

export function getCountryMeta(code: string): { flag: string; nameDe: string } {
  return COUNTRY_META[code.toUpperCase()] ?? { flag: "🎯", nameDe: code };
}

export const PLAYER_PROFILES: Record<string, PlayerProfileMeta> = {
  "luke littler": {
    nickname: "The Nuke",
    walkOnSong: "Greenlight – Pitbull",
    bestWorldResult: "2× Weltmeister (2025, 2026) · Titelverteidiger",
    isDefendingChampion: true,
  },
  "gian van veen": {
    nickname: "The Giant",
    walkOnSong: "Gimme! Gimme! Gimme! – ABBA",
    bestWorldResult: "Vize-Weltmeister (2026)",
  },
  "gerwyn price": {
    nickname: "The Iceman",
    walkOnSong: "Ice Ice Baby – Vanilla Ice",
    bestWorldResult: "Weltmeister (2021)",
  },
  "luke humphries": {
    nickname: "Cool Hand Luke",
    walkOnSong: "I Predict a Riot – Kaiser Chiefs",
    bestWorldResult: "Weltmeister (2024)",
  },
  "jonny clayton": {
    nickname: "The Ferret",
    walkOnSong: "Johnny B. Goode – Chuck Berry",
    bestWorldResult: "Viertelfinale (2023)",
  },
  "michael van gerwen": {
    nickname: "Mighty Mike",
    walkOnSong: "Seven Nation Army – The White Stripes",
    bestWorldResult: "3× Weltmeister (2014, 2017, 2019)",
  },
  "ross smith": {
    nickname: "Smudger",
    walkOnSong: "I'm Still Standing – Elton John",
    bestWorldResult: "Europameister & World Series Finals Sieger 2026",
  },
  "james wade": {
    nickname: "The Machine",
    walkOnSong: "I'm Still Standing – Elton John",
    bestWorldResult: "4× WM-Halbfinale",
  },
  "nathan aspinall": {
    nickname: "The Asp",
    walkOnSong: "Mr. Brightside – The Killers",
    bestWorldResult: "2× WM-Halbfinale (2019, 2020)",
  },
  "stephen bunting": {
    nickname: "The Bullet",
    walkOnSong: "Titanium – David Guetta ft. Sia",
    bestWorldResult: "WM-Halbfinale (2021, 2025)",
  },
  "wessel nijman": {
    nickname: "The Dutch Sniper",
    walkOnSong: "Freed From Desire – Gala",
    bestWorldResult: "8 PDC-Titel in der Saison 2026",
  },
  "martin schindler": {
    nickname: "The Wall",
    walkOnSong: "Ich will – Rammstein",
    bestWorldResult: "Erster deutscher PDC-Major-Sieger (PCF 2026)",
  },
  "josh rock": {
    nickname: "Rocky",
    walkOnSong: "Welcome to the Party – DJ Krissy",
    bestWorldResult: "Achtelfinale (2023)",
  },
  "ryan searle": {
    nickname: "Heavy Metal",
    walkOnSong: "Paranoid – Black Sabbath",
    bestWorldResult: "Achtelfinale (2019, 2021, 2022)",
  },
  "danny noppert": {
    nickname: "The Freeze",
    walkOnSong: "High Hopes – Panic! At The Disco",
    bestWorldResult: "UK Open Sieger (2022)",
  },
  "chris dobey": {
    nickname: "Hollywood",
    walkOnSong: "PJ & Duncan – Let's Get Ready to Rhumble",
    bestWorldResult: "WM-Halbfinale (2025)",
  },
  "kevin doets": {
    nickname: "Hawkeye",
    walkOnSong: "Levels – Avicii",
    bestWorldResult: "Erster PDC-Ranking-Titel 2026",
  },
  "gary anderson": {
    nickname: "The Flying Scotsman",
    walkOnSong: "Jump Around – House of Pain",
    bestWorldResult: "2× Weltmeister (2015, 2016)",
  },
  "luke woodhouse": {
    nickname: "Woody",
    walkOnSong: "Chelsea Dagger – The Fratellis",
    bestWorldResult: "Erster PDC-Ranking-Titel 2026",
  },
  "jermaine wattimena": {
    nickname: "The Machine Gun",
    walkOnSong: "Tsunami – DVBBS & Borgeous",
    bestWorldResult: "European Championship Finale",
  },
  "krzysztof ratajski": {
    nickname: "The Polish Eagle",
    walkOnSong: "Another One Bites the Dust – Queen",
    bestWorldResult: "WM-Viertelfinale (2021)",
  },
  "damon heta": {
    nickname: "The Heat",
    walkOnSong: "Down Under – Men at Work",
    bestWorldResult: "Achtelfinale (2024)",
  },
  "dirk van duijvenbode": {
    nickname: "Aubergenius",
    walkOnSong: "Hardstyle Walk-on",
    bestWorldResult: "WM-Viertelfinale (2021)",
  },
  "rob cross": {
    nickname: "Voltage",
    walkOnSong: "Hot Hot Hot – Arrow",
    bestWorldResult: "Weltmeister (2018)",
  },
  "cameron menzies": {
    nickname: "Cammy",
    walkOnSong: "I'm Gonna Be (500 Miles) – The Proclaimers",
    bestWorldResult: "Grand Slam Viertelfinale",
  },
  "niels zonneveld": {
    nickname: "Triple Z",
    walkOnSong: "Freed From Desire – Gala",
    bestWorldResult: "Erster PDC-Ranking-Titel 2026",
  },
  "ryan joyce": {
    nickname: "Relentless",
    walkOnSong: "Can't Stop – Red Hot Chili Peppers",
    bestWorldResult: "WM-Viertelfinale (2019)",
  },
  "andrew gilding": {
    nickname: "Goldfinger",
    walkOnSong: "Gold – Spandau Ballet",
    bestWorldResult: "UK Open Sieger (2023)",
  },
  "william o'connor": {
    nickname: "The Magpie",
    walkOnSong: "Zombie – The Cranberries",
    bestWorldResult: "3. Runde (2019, 2022)",
  },
  "niko springer": {
    nickname: "Meenzer Bub",
    walkOnSong: "Narcotic – Liquido",
    bestWorldResult: "Top-32-Gesetzter · Deutsches Top-Talent",
  },
  "daryl gurney": {
    nickname: "SuperChin",
    walkOnSong: "Sweet Caroline – Neil Diamond",
    bestWorldResult: "WM-Viertelfinale (2017, 2021)",
  },
  "joe cullen": {
    nickname: "The Rockstar",
    walkOnSong: "Don't Look Back in Anger – Oasis",
    bestWorldResult: "Masters Sieger (2022)",
  },
  "gabriel clemens": {
    nickname: "The German Giant",
    walkOnSong: "Wonderwall – Oasis",
    bestWorldResult: "WM-Halbfinale (2023) · Bestes deutsches Ergebnis",
  },
  "ricardo pietreczko": {
    nickname: "Pikachu",
    walkOnSong: "Pokémon Theme",
    bestWorldResult: "Achtelfinale (2025) · German Darts Champ 2023",
  },
  "max hopp": {
    nickname: "The Maximiser",
    walkOnSong: "Hey Baby – DJ Ötzi",
    bestWorldResult: "3. Runde · Ehemaliger Jugend-Weltmeister",
  },
  "lukas wenig": {
    nickname: "Luu",
    walkOnSong: "Major Tom – Peter Schilling",
    bestWorldResult: "Erster WM-Sieg 2026/27 (3:0 gegen V. Pruim)",
  },
  "daniel klose": {
    nickname: "Dan The Man",
    walkOnSong: "Eye of the Tiger – Survivor",
    bestWorldResult: "Challenge-Tour-Qualifikant · Deutsches Duell R1",
  },
  "paul krohne": {
    nickname: "PK",
    walkOnSong: "Völlig losgelöst – Peter Schilling",
    bestWorldResult: "PDC Europe DACH Super League Sieger 2026",
  },
  "leon weber": {
    nickname: "The Young Gun",
    walkOnSong: "Levels – Avicii",
    bestWorldResult: "PDC Development Tour Qualifikant · WM-Debüt",
  },
  "beau greaves": {
    nickname: "Beau 'n' Arrow",
    walkOnSong: "Simply the Best – Tina Turner",
    bestWorldResult: "Historischer 3:0-Sieg vs. James Wade · 1. Frau mit PDC-Titel",
  },
  "michael smith": {
    nickname: "Bully Boy",
    walkOnSong: "Shut Up and Dance – Walk the Moon",
    bestWorldResult: "Weltmeister (2023) · 9-Darter im Finale",
  },
  "peter wright": {
    nickname: "Snakebite",
    walkOnSong: "Don't Stop the Party – Pitbull",
    bestWorldResult: "2× Weltmeister (2020, 2022)",
  },
  "raymond van barneveld": {
    nickname: "Barney",
    walkOnSong: "Eye of the Tiger – Survivor",
    bestWorldResult: "5× Weltmeister · Rekord: 34. WM-Teilnahme",
  },
  "fallon sherrock": {
    nickname: "Queen of the Palace",
    walkOnSong: "Last Friday Night – Katy Perry",
    bestWorldResult: "3. Runde (2020) · 7. WM-Teilnahme",
  },
  "scott williams": {
    nickname: "Shaggy",
    walkOnSong: "Boombastic – Shaggy",
    bestWorldResult: "WM-Halbfinale (2024) · 170er High Finish 2026/27",
  },
  "dave chisnall": {
    nickname: "Chizzy",
    walkOnSong: "Dizzy – Vic Reeves",
    bestWorldResult: "WM-Halbfinale (2021)",
  },
  "mensur suljovic": {
    nickname: "The Gentle",
    walkOnSong: "Simply the Best – Tina Turner",
    bestWorldResult: "Champions League Sieger (2017)",
  },
  "rusty-jake rodriguez": {
    nickname: "RJR3",
    walkOnSong: "Jump – Van Halen",
    bestWorldResult: "2. Runde (2022) · Tour Card Qualifier",
  },
  "kim huybrechts": {
    nickname: "The Hurricane",
    walkOnSong: "Jump Around – House of Pain",
    bestWorldResult: "WM-Viertelfinale (2012)",
  },
  "derek coulson": {
    nickname: "Del Boy",
    walkOnSong: "Delilah – Tom Jones",
    bestWorldResult: "PDC Challenge Tour #2 · WM-Debüt",
  },
};

export function normalizePlayerKey(name: string): string {
  return name
    .replace(/’/g, "'")
    .replace(/ł/g, "l")
    .replace(/Ł/g, "L")
    .replace(/ø/g, "o")
    .replace(/Ø/g, "O")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function getPlayerProfile(name: string): PlayerProfileMeta {
  return PLAYER_PROFILES[normalizePlayerKey(name)] ?? {};
}

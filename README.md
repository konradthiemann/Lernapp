# ⌨️ Tippkartei

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Railway-e2b714?logo=railway&logoColor=white)](https://lernapp-production-1a76.up.railway.app)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Deployed on Railway](https://img.shields.io/badge/Deployed%20on-Railway-0B0D0E?logo=railway&logoColor=white)](https://railway.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-brightgreen.svg)](LICENSE)
[![Docs](https://img.shields.io/badge/Docs-Starlight-blueviolet?logo=astro&logoColor=white)](https://konradthiemann.github.io/Lernapp/)

📖 **Dokumentation:** <https://konradthiemann.github.io/Lernapp/> · 🌐 **Live-App:** <https://lernapp-production-1a76.up.railway.app>

![Tipp-Session: die Antwort wird im 10-Finger-System eingetippt und Zeichen für Zeichen geprüft](docs/screenshot-tippen.png)

Karteikarten-Lernapp mit Monkeytype-artigem 10-Finger-Tippen. Du rufst jede
Antwort aktiv ab und tippst sie aus — das kombiniert **aktives Abrufen** und den
**Generation-Effekt** mit **Spaced Repetition**. Lerninhalte kommen als **JSON**.

Erste Inhalte: **IServ** (Unternehmen, Plattform, Mobilgeräteverwaltung) +
allgemeines **MDM-/UEM-Fachwissen** — 130 Lernkarten.

![Übersicht: Decks nach Kategorie mit Fortschritt und Lern-Statistik](docs/screenshot-uebersicht.png)

> Ausführlicher Plan (Idee → Umsetzung → Deployment): **[PLAN.md](PLAN.md)**
> Belege & Quellen: [docs/lernwissenschaft.md](docs/lernwissenschaft.md) ·
> [docs/iserv-fakten.md](docs/iserv-fakten.md)

## Tech Stack
Next.js 14 (App Router) · TypeScript (strict) · Tailwind CSS · Zod · Node 22.
Fortschritt clientseitig in `localStorage` (keine DB in v1). Deploybar auf
Railway wie die Doewe-App (reiner Node-Dienst).

## Lokal starten
```bash
nvm use          # Node 22.14.0 (aus .nvmrc)
npm install
npm run dev      # http://localhost:3000
```

## Skripte
```bash
npm run build            # Produktions-Build + Typecheck
npm run typecheck        # nur TypeScript
npm run lint             # ESLint (next lint)
npm run validate:decks   # alle Decks in public/decks prüfen
```

## Eigene Lerninhalte (JSON)
Über „＋ Deck importieren" auf der Startseite (Textfeld oder Datei) oder als
Datei in `public/decks/` + Eintrag in `public/decks/index.json`. Format & Regeln:
siehe [PLAN.md](PLAN.md) §5. Wichtig: **Antworten kurz & tippbar** halten
(Zahl/Begriff/1–4 Wörter); Mehrteiliges über `"match": "keywords"`.

## Struktur
```
app/         # Seiten (Lernen, Statistik, Wissenschaft) + Layout
components/  # TypingTrainer, SessionRunner, DeckCard, …
lib/         # types, schema (Zod), matching, srs (SM-2), session, stats, storage, store
public/decks # mitgelieferte JSON-Decks + index.json
docs/        # Recherche & Quellen
```

## Railway-Deployment
**Live:** https://lernapp-production-1a76.up.railway.app — GitHub-verbunden, jeder
Push auf `main` deployt automatisch (Nixpacks erkennt Next.js: Build
`npm run build`, Start `npm start`, Node aus `.nvmrc`). Neu aufsetzen: siehe
[PLAN.md](PLAN.md) §7.

## Lizenz
[MIT](LICENSE) © 2026 Konrad Thiemann

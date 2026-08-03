# Architektur

## Tech-Stack

- **Next.js 14** (App Router) · **TypeScript** (strict) · **Tailwind CSS**
- **Zod** für Deck-Validierung · **Node 22** (`.nvmrc`)
- **Keine Datenbank (v1):** der Fortschritt liegt clientseitig in `localStorage`.

Warum kein Backend? Die App ist ein persönlicher Tipp-/Lerntrainer. Das
clientseitige Modell macht sie sofort lokal lauffähig und den Railway-Deploy
trivial (reiner Node-Dienst, kein Postgres). Der Erweiterungspfad zu
Postgres + Auth + Sync ist offen gehalten (siehe [Roadmap](./roadmap.md)).

## Überblick

```mermaid
flowchart TD
  subgraph UI["app/ · components/"]
    Home[Startseite]
    Session[SessionRunner + TypingTrainer]
    Stats[Statistik]
  end
  Store["lib/store.tsx (React Context)"]
  subgraph Lib["lib/"]
    Scheduler[scheduler.ts]
    FSRS[fsrs.ts]
    SM2[srs.ts]
    Matching[matching.ts]
    SessionQ[session.ts]
    Schema[schema.ts + Zod]
    Storage[storage.ts]
  end
  Decks[("public/decks/*.json")]
  LS[("localStorage lernapp.v1")]

  Home --> Store
  Session --> Store
  Stats --> Store
  Store --> Scheduler
  Scheduler --> FSRS
  Scheduler --> SM2
  Store --> SessionQ
  Session --> Matching
  Store --> Schema
  Store --> Storage
  Storage <--> LS
  Schema --> Decks
```

## Verzeichnisstruktur

```
app/            # Seiten: Lernen, Statistik, Wissenschaft + Layout
components/     # TypingTrainer, SessionRunner, DeckCard, ImportDialog, Nav …
lib/
  types.ts      # Domänentypen
  schema.ts     # Zod-Validierung + Normalisierung RawDeck→Deck
  matching.ts   # Antwort-Matching + Levenshtein
  srs.ts        # SM-2-Engine
  fsrs.ts       # FSRS-5-Engine
  scheduler.ts  # Dispatcher (FSRS/SM-2)
  session.ts    # Session-Queue (fällig + neu, interleaved)
  stats.ts      # Fortschritt/Kennzahlen
  storage.ts    # localStorage (versioniert)
  store.tsx     # React-Context: Decks, Zustände, Aktionen
public/decks/   # mitgelieferte JSON-Decks + index.json
docs/           # diese Dokumentation (Single Source of Truth)
docs-site/      # Astro Starlight → GitHub Pages
```

## Deployment (Railway)

Reiner Next.js-Node-Dienst. Bei Push auf `main` baut Railway automatisch
(Nixpacks erkennt Next.js: Build `npm run build`, Start `npm start`, Node aus
`.nvmrc`). Live: <https://lernapp-production-1a76.up.railway.app>.

## Dokumentation (diese Site)

`docs/*.md` sind die Single Source of Truth. `docs-site/` ist eine
**Astro-Starlight**-Site; ein Sync-Skript (`docs-site/scripts/sync-docs.mjs`)
spiegelt die Markdown-Dateien in die Astro-Content-Sammlung. Der Workflow
`.github/workflows/docs.yml` baut die Site bei Änderungen unter `docs/**` und
publiziert sie auf **GitHub Pages**.

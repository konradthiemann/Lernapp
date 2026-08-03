# Tippkartei — Plan von der Idee bis zur Umsetzung

Karteikarten-Lernapp mit Monkeytype-artigem 10-Finger-Tippen. Dieser Plan geht Schritt für Schritt von der Idee über die Wissenschaft und das UX-Konzept bis zur technischen Umsetzung und dem Railway-Deployment.

---

## 1. Idee & Zielbild

Eine Lern-App, die Karteikarten mit dem „Monkeytype"-Prinzip verbindet: Statt eine Karte nur umzudrehen, **tippt** man die Antwort im 10-Finger-System aus. Lerninhalte lassen sich als **JSON** einspielen. Erste Inhalte: **IServ** (Unternehmen, Plattform, MDM) — als Vorbereitung auf eine Stelle im „Multi Device Management".

**Ausgangsfrage** (aus dem Gemini-Chat): Wie groß ist der Lern-Unterschied zwischen Handschrift und Tastatur? Und lohnt sich ein Handschrift-Aspekt?

**Ergebnis der Recherche** (Details in [docs/lernwissenschaft.md](docs/lernwissenschaft.md)):
Die starke These „Handschrift ist fürs Gehirn besser" ist **wissenschaftlich überzogen**. Der *belegte* Vorteil des Tippens liegt nicht in der Handmotorik, sondern in zwei robusten Effekten:

- **Aktiver Abruf / Testing Effect** (Meta-Analyse g ≈ 0,61)
- **Generation-Effekt** (selbst erzeugen schlägt lesen)

Dazu kommt **Spaced Repetition** als stärkster Terminierungs-Hebel. Genau darauf ist die App gebaut — statt auf ein „Handschrift-Marketing".

---

## 2. Wissenschaftliche Grundlage (ehrlich)

| Prinzip | Status | Umsetzung in der App |
|--------|--------|----------------------|
| Aktiver Abruf | **belegt** | Frage sichtbar, Antwort verborgen (maskiertes Gerüst) |
| Generation-Effekt | **belegt** | Antwort wird getippt statt „umgedreht" |
| Spaced Repetition | **belegt** | SM-2-Scheduler, 4 Bewertungsstufen |
| Desirable Difficulties | **belegt** | Tipp-Zwang ja; künstliche Reibung (Fehler-Blockade) nur optional |
| Interleaving | **belegt** | neue Karten werden unter fällige gemischt |
| „Handschrift = mehr Gehirn" | **gemischt/überzogen** | bewusst **kein** Verkaufsargument |
| Muscle Memory fürs Inhaltslernen | **unbelegt** | nicht als Lern-Booster behauptet |

**Konsequenz für Tippfehler:** Ein Vertipper darf eine gewusste Karte nicht wie einen Wissensfehler zurückstufen. Deshalb: Fuzzy-Matching + „als gewusst werten" + die Bewertung misst das **Gedächtnis**, nie die Tippgeschwindigkeit.

---

## 3. Funktionsumfang

### v1 (umgesetzt)
- Tipp-Trainer mit Zeichen-für-Zeichen-Feedback (grün/rot), blinkendem Caret, maskiertem Antwort-Gerüst.
- Aktiver Abruf: Frage sichtbar, Antwort verborgen.
- Antwort-Matching: `exact`, `normalized`, `fuzzy` (Levenshtein-Toleranz), `keywords`.
- SM-2-Spaced-Repetition mit 4 Knöpfen (Nochmal/Schwer/Gut/Leicht) inkl. Intervall-Vorschau.
- Tippfehler-Kulanz („als gewusst werten"), optionaler Strikt-Modus (Monkeytype-Hardcore).
- Session-Queue: fällige + begrenzt neue Karten, interleaved.
- JSON-Import (Textfeld oder Datei), Validierung mit klaren Fehlermeldungen.
- Statistik: Reviews, Serie, Genauigkeit, WpM, 14-Tage-Verlauf, Fortschritt je Deck.
- Einstellungen (neue Karten/Session, Gerüst, Strikt-Modus, Auto-Bestätigung), Backup-Export, Reset.
- 4 mitgelieferte IServ-Decks (130 Karten).
- Ehrliche „Wissenschaft"-Seite.

### Roadmap (bewusst nicht in v1)
- **Konten & Sync** (Postgres + Auth wie Doewe) für geräteübergreifenden Fortschritt.
- **FSRS-Scheduler** (state-of-the-art, ~3× genauer als SM-2) hinter dem bestehenden Interface.
- **Handschrift-Modus** als optionale Erweiterung — sinnvoll v. a. für Schriftzeichen/Formeln, **nicht** als „Lern-Booster".
- Beide Abfragerichtungen (L1↔L2), Audio, Deck-Editor-UI, PWA/Offline.

---

## 4. UX/UI-Konzept (der Kern-Loop)

1. **Frage** wird gezeigt, Eingabefeld leer, Antwort als Punkte-Gerüst maskiert → erzwingt aktiven Abruf.
2. Nutzer **tippt** die Antwort blind. Jedes Zeichen wird sofort grün/rot bewertet (Monkeytype-Stil). Standard: durchtippen erlaubt (kein künstliches Blockieren); optionaler Strikt-Modus blockiert bei Fehler.
3. **Enter** prüft (Matching inkl. Alternativen/Fuzzy).
4. **Feedback**: richtig/fast/falsch, korrekte Antwort, Erklärung + Quelle.
5. **Selbstbewertung** (Nochmal/Schwer/Gut/Leicht) terminiert die Karte per SM-2. Vorschlag vorbelegt, Tasten 1–4 / Enter.
6. Nächste Karte. „Nochmal" hängt die Karte ans Session-Ende.

Design: ruhiges Dark-Theme, Monospace-Tippfläche, Akzentfarbe Monkeytype-Gelb.

---

## 5. Technische Architektur

### Stack (bewusst nah an deiner Doewe-App)
- **Next.js 14** (App Router) · **TypeScript** (strict) · **Tailwind CSS**
- **Zod** für Deck-Validierung · **Node 22** (`.nvmrc`, `engine-strict`)
- **Keine Datenbank in v1**: der Fortschritt liegt clientseitig in `localStorage`.

**Warum kein Backend/DB in v1?** Die App ist ein persönlicher Tipp-/Lerntrainer (Einzelnutzer). `localStorage` bedeutet: sofort lokal lauffähig, trivialer Railway-Deploy (reiner Node-Dienst, kein Postgres nötig), keine Auth/Migrationen. Der Erweiterungspfad zu Postgres + Auth + Sync (wie Doewe) ist offen gehalten (Persistenz hinter einer schmalen Schnittstelle).

### Verzeichnisstruktur
```
app/
  layout.tsx            # Root-Layout, Provider, Navigation
  page.tsx              # Startseite: Decks nach Kategorie + Statistik-Leiste + Import
  lernen/[deckId]/      # Lern-Session
  statistik/            # Kennzahlen, Verlauf, Einstellungen, Daten
  wissenschaft/         # ehrliche Evidenz-Seite
  providers.tsx         # LearningProvider (Client)
components/
  TypingTrainer.tsx     # Kern: Tipp-Eingabe mit Zeichen-Feedback
  SessionRunner.tsx     # Queue, Feedback, Bewertung, Zusammenfassung
  DeckCard.tsx · StatsBar.tsx · ImportDialog.tsx · Nav.tsx
lib/
  types.ts              # Domänentypen
  schema.ts             # Zod-Validierung + Normalisierung RawDeck→Deck
  matching.ts           # Antwort-Matching + Levenshtein
  srs.ts                # SM-2-Engine (rein, testbar)
  session.ts            # Session-Queue (fällig + neu, interleaved)
  stats.ts              # Fortschritt/Kennzahlen
  storage.ts            # localStorage (versioniert)
  store.tsx             # React-Context: Decks, Zustände, Aktionen
public/decks/           # mitgelieferte JSON-Decks + index.json
scripts/validate-decks.mjs   # Deck-Validierung (npm run validate:decks)
docs/                   # Fakten & Lernwissenschaft (Quellen)
```

### Datenmodell (SRS-Zustand pro Karte)
`reps`, `lapses`, `ease` (≥1,3), `interval` (Tage), `due` (epoch ms), `learning`. Bewertung → `schedule()` (SM-2-Variante mit Lern-/Relearning-Phase).

### JSON-Deck-Format (für eigene Inhalte)
```json
{
  "id": "mein-deck",
  "name": "Mein Deck",
  "description": "…",
  "defaultMatch": "normalized",
  "category": "Eigene",
  "cards": [
    { "prompt": "Frage?", "answer": "kurze Antwort",
      "accept": ["synonym"], "match": "fuzzy",
      "hint": "…", "explanation": "…", "source": "https://…" },
    { "prompt": "Mehrteilig?", "keywords": ["Teil1", "Teil2"], "match": "keywords" }
  ]
}
```
Regeln: `answer` **kurz & tippbar** (Zahl/Begriff/1–4 Wörter) — für Mehrteiliges `keywords` statt Sätze. `match`: `fuzzy` (lange Begriffe), `normalized` (kurz/Zahlen), `keywords`, selten `exact`. IDs & Defaults werden beim Import ergänzt.

---

## 6. Inhalte (IServ)

Aus offizieller Recherche ([docs/iserv-fakten.md](docs/iserv-fakten.md), mit Quellen & BELEGT/UNSICHER-Kennzeichnung) — 130 Karten:

| Deck | Karten | Inhalt |
|------|--------|--------|
| IServ — Unternehmen & Geschichte | 22 | Gründung (GmbH 2009!), Sitz, Kennzahlen, Geschäftsführung |
| IServ — Plattform & Module | 17 | Debian-Basis, Betriebsmodelle, IDesk, Module |
| **IServ — Mobilgeräteverwaltung (MDM)** | **50** | Apple-only, ASM/DEP, APNs, Profile, VPP, Fernaktionen, Shared iPad, Prüfungsmodus |
| MDM-/UEM-Fachwissen (allgemein) | 41 | MDM/EMM/UEM, Apple/Android/Windows-Enrollment, Zertifikate, DSGVO, Troubleshooting |

**Zwei prüfungsrelevante Kernbefunde:** (1) Das Modul heißt **„Mobilgeräteverwaltung (MDM)"**, nicht „GSM". (2) IServ-MDM verwaltet **ausschließlich Apple-Geräte**; Windows/Linux laufen separat über **opsi**-Softwareverteilung.

---

## 7. Railway-Deployment (wie Doewe)

Die App ist ein reiner Next.js-Node-Dienst — **kein Postgres nötig** (einfacher als Doewe).

1. **Repo zu GitHub** pushen (z. B. `konradthiemann/Lernapp`).
2. In Railway **New Project → Deploy from GitHub repo** → dieses Repo wählen.
3. Railway erkennt Next.js automatisch (Nixpacks):
   - Build: `npm run build` · Start: `npm start` (respektiert `$PORT` via `next start -p ${PORT:-3000}`)
   - Node-Version aus `.nvmrc` (22.14.0).
4. **Domain generieren** (Settings → Networking → Generate Domain).
5. Optional Region **EU** (`europe-west4`) wie bei Doewe.
6. Deploy läuft bei jedem Push auf `main`.

Keine Umgebungsvariablen für v1 nötig. (Erst bei DB/Auth-Ausbau relevant.)

---

## 8. Umsetzungs-Checkliste (Status)

- [x] Recherche: Lernwissenschaft + IServ (Unternehmen/Plattform/MDM/Domäne), mit Quellen
- [x] Projekt-Setup: Next.js 14 + TS + Tailwind, Node 22, git
- [x] Kernlogik: Matching (+Levenshtein), SM-2, Session-Queue, Statistik, Persistenz
- [x] UI: Tipp-Trainer, Session-Flow, Startseite, Statistik, Wissenschaft, Import
- [x] Inhalte: 4 IServ-Decks (130 Karten), validiert
- [x] Qualität: `npm run build` grün, `npm run validate:decks` grün, End-to-End im Browser geprüft
- [x] Lokal lauffähig (Node 22 via nvm)
- [ ] Railway-Deploy (bereit; Schritte oben)
- [ ] Roadmap-Themen (FSRS, Konten/Sync, Handschrift-Modus)

---

## 9. Lokal starten

```bash
nvm use                 # Node 22.14.0 (aus .nvmrc)
npm install
npm run dev             # http://localhost:3000
# Qualität:
npm run build           # Prod-Build + Typecheck
npm run validate:decks  # Decks prüfen
```

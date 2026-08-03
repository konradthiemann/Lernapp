# Datenmodell & JSON-Import

## Deck-Format (JSON)

Ein Deck ist eine JSON-Datei. Beim Import werden IDs und Defaults ergänzt und mit
[Zod](https://zod.dev) validiert (`lib/schema.ts`).

```json
{
  "id": "mein-deck",
  "name": "Mein Deck",
  "description": "Kurzbeschreibung",
  "language": "de",
  "category": "Eigene",
  "defaultMatch": "normalized",
  "tags": ["beispiel"],
  "cards": [
    {
      "prompt": "In welchem Jahr wurde die IServ GmbH gegründet?",
      "answer": "2009",
      "accept": ["Mai 2009"],
      "match": "normalized",
      "hint": "Nicht mit dem Schulprojekt 2000/2001 verwechseln",
      "explanation": "Die IServ GmbH entstand im Mai 2009 in Braunschweig.",
      "source": "https://de.wikipedia.org/wiki/IServ",
      "tags": ["geschichte"]
    }
  ]
}
```

### Deck-Felder

| Feld | Pflicht | Bedeutung |
|------|:------:|-----------|
| `id` | ✓ | kebab-case, eindeutig |
| `name` | ✓ | Anzeigename |
| `cards` | ✓ | Liste der Karten (mind. 1) |
| `description`, `language`, `category`, `tags` | – | Metadaten |
| `defaultMatch` | – | Standard-Matchmodus für Karten ohne eigenen |

### Karten-Felder

| Feld | Pflicht | Bedeutung |
|------|:------:|-----------|
| `prompt` | ✓ | Frage / Hinweis (wird angezeigt) |
| `answer` | ✓* | **kurze, tippbare** Sollantwort (Zahl/Begriff/1–4 Wörter) |
| `keywords` | ✓* | Alternative zu `answer`: mehrere geforderte Begriffe |
| `accept` | – | zusätzlich akzeptierte Vollantworten (Synonyme, Schreibweisen) |
| `match` | – | `exact` \| `normalized` \| `fuzzy` \| `keywords` |
| `caseSensitive` | – | Groß/Kleinschreibung relevant (Default: nur bei `exact`) |
| `hint`, `explanation`, `source`, `tags` | – | optionaler Kontext |

*Jede Karte braucht **`answer` oder `keywords`**.

**Wichtig:** `answer` kurz halten — der Nutzer tippt sie vollständig. Für
Mehrteiliges `"match": "keywords"` mit `"keywords": ["Träger", "Erbinformation"]`
statt eines ganzen Satzes verwenden. Matchmodi im Detail:
[Scheduler & Matching](./scheduler.md).

## Kartenzustand (SRS-State)

Pro Karte wird der Lernzustand in `localStorage` gehalten (`CardState` in
`lib/types.ts`):

| Feld | Scheduler | Bedeutung |
|------|-----------|-----------|
| `reps` | beide | erfolgreiche Wiederholungen in Folge |
| `lapses` | beide | Anzahl „vergessen" |
| `interval` | beide | aktuelles Intervall (Tage) |
| `due` | beide | Fälligkeit (epoch ms) |
| `learning` | beide | in Lernphase (neu/relearning) |
| `ease` | SM-2 | Leichtigkeitsfaktor (≥ 1,3) |
| `stability` | FSRS | Tage bis Retrievability = 90 % |
| `difficulty` | FSRS | Schwierigkeit 1–10 |

## Persistenz

Alles liegt unter dem `localStorage`-Schlüssel `lernapp.v1`: Kartenzustände je
Deck, Review-Logs, Einstellungen und importierte Roh-Decks. Kein Backend, keine
Datenbank (v1) — siehe [Architektur](./architektur.md).

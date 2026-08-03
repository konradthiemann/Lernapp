# Scheduler & Matching

## Antwort-Matching

Die getippte Antwort wird gegen die Sollantwort geprüft (`lib/matching.ts`).
Grundprinzip: **Tippfehler ≠ Wissensfehler** — sonst würde die Tippmotorik das
Scheduling verfälschen.

| Modus | Verhalten | Einsatz |
|-------|-----------|---------|
| `exact` | zeichengenau (Whitespace getrimmt) | Code, case-sensitive Begriffe |
| `normalized` | NFC, Whitespace zusammengefasst, i. d. R. case-insensitiv | kurze Begriffe, Zahlen, Akronyme |
| `fuzzy` | wie `normalized` + Levenshtein-Toleranz nach Länge | lange Fachbegriffe |
| `keywords` | alle geforderten Begriffe müssen vorkommen (Reihenfolge egal) | mehrteilige Antworten |

Bei knappem Fehlversuch (`nearMiss`) bietet die App **„Als gewusst werten"** an —
der Vertipper zählt dann nicht als Wissenslücke.

## Session-Queue

`lib/session.ts` baut die Reihenfolge einer Session: **fällige** Wiederholungen
(nach Fälligkeit) plus eine begrenzte Zahl **neuer** Karten, leicht *interleaved*
(Themen mischen fördert Transfer). „Nochmal"-Karten kommen innerhalb der Session
erneut dran.

## Terminierung

Der Dispatcher `lib/scheduler.ts` wählt anhand der Einstellungen den Algorithmus.
Beide bewerten mit 4 Stufen — **Nochmal / Schwer / Gut / Leicht** — und
terminieren dein **Gedächtnis**, nicht die Tippgeschwindigkeit.

### FSRS-5 (Default)

FSRS (Free Spaced Repetition Scheduler) modelliert das Gedächtnis über drei
Größen (`lib/fsrs.ts`):

- **Stability (S):** Tage, bis die Abrufwahrscheinlichkeit auf 90 % fällt.
- **Difficulty (D):** 1–10, wie schwer die Karte ist.
- **Retrievability (R):** aktuelle Abrufwahrscheinlichkeit, `R(t) = (1 + F·t/S)^C`
  mit `C = -0,5`, `F = 19/81`.

Das nächste Intervall ergibt sich aus S und der **Wunsch-Behaltensrate** (Default
90 %, einstellbar). Formeln und Default-Parameter entsprechen der offiziellen
FSRS-5-Referenz (open-spaced-repetition). Beispiel (neue Karte): *Gut* → 3 Tage,
*Leicht* → 16 Tage, *Schwer* → 1 Tag.

FSRS ist in Benchmarks deutlich genauer als SM-2 (siehe
[Lernwissenschaft](./lernwissenschaft.md)). Bestehende SM-2-Karten migrieren
sanft: ihr Intervall wird als Start-Stabilität übernommen.

### SM-2 (Option)

Klassischer Anki-Algorithmus (`lib/srs.ts`): ein *Ease-Faktor* pro Karte
(Start 2,5; Minimum 1,3), Intervalle 1 Tag → 6 Tage → `Intervall · Ease`.
Umschaltbar unter **Statistik → Einstellungen**.

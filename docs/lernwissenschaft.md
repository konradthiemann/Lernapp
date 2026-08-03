# Lernwissenschaft — Evidenz & Design-Entscheidungen

> Grundlage für das Design der Tippkartei-App. Bewertung pro Behauptung:
> **BELEGT** · **GEMISCHT** · **WIDERLEGT** (in starker Form) · **UNSICHER**.
> Kernbotschaft: Der belegte Vorteil des Tippens ist **nicht** die Handmotorik,
> sondern **aktiver Abruf + Generation-Effekt**.

## Bewertungstabelle

| # | Behauptung | Bewertung |
|---|-----------|-----------|
| 1 | Handschrift aktiviert mehr Hirnareale (NTNU-EEG, van der Meer) | **GEMISCHT** — Konnektivität belegt, Lernnutzen nicht gemessen |
| 2 | Handschrift → Alpha/Theta fürs Gedächtnis | **GEMISCHT** — Wellen↔Gedächtnis belegt, Kausalkette nicht |
| 3 | Mueller & Oppenheimer „Pen mightier than keyboard" | **GEMISCHT → WIDERLEGT** — in Replikationen (Morehead 2019, Urry 2021) nicht robust |
| 4 | Tippen = flach, Handschrift = tief | **GEMISCHT** — Levels-of-Processing belegt, Modalitäts-Zuordnung schwach |
| 5 | WpM: Handschrift 20–30, Tippen 60–100+ | **BELEGT** — Tipp-Durchschnitt real eher ~40 |
| 6 | Active Recall / Testing Effect (Roediger & Karpicke) | **BELEGT** — Meta-Analyse g ≈ 0,61 (robust, groß) |
| 7 | Spaced Repetition (Ebbinghaus, SM-2, Leitner, FSRS) | **BELEGT** — Cepeda 2006: 839 Vergleiche; FSRS state-of-the-art |
| 8 | Desirable Difficulties (Bjork) | **BELEGT** — nur lernrelevante Schwierigkeit |
| 9 | Generation Effect (Slamecka & Graf 1978) | **BELEGT** — robust repliziert |
| 10 | Muscle Memory beim Tippen fürs Inhaltslernen | **GEMISCHT** — fürs Tippen ja, für den Inhalt kein Beleg |

## Die vier tragenden Säulen (belegt)

1. **Active Recall / Retrieval Practice** — Abrufen schlägt Wiederlesen deutlich, besonders bei verzögerten Tests. Stärkster, verlässlichster Baustein. (Roediger & Karpicke 2006; Adesope et al. 2017, g ≈ 0,61)
2. **Generation Effect** — selbst erzeugte Antworten haften besser. Das **Tippen der Antwort** ist genau dieses Erzeugen — der eigentliche Grund für die Tipp-Mechanik. (Slamecka & Graf 1978; Meta-Analyse 2021)
3. **Spaced Repetition** — verteiltes Üben schlägt Massieren. Algorithmen: **Leitner** (Boxen, grob) < **SM-2** (Ease-Faktor pro Karte, bewährt) < **FSRS** (Difficulty/Stability/Retrievability, in Benchmarks ~3× genauer als SM-2). (Cepeda et al. 2006)
4. **Desirable Difficulties** — Anstrengung beim Abruf hilft dem Langzeitgedächtnis; aber **künstliche** Reibung (unnötige Blockaden, willkürlicher Zeitdruck) ist schädlicher „extraneous load". (Bjork 1994)

## Überschätzt / populärwissenschaftlich überzogen

- **NTNU-EEG-Studie (van der Meer & van der Weel 2024):** misst nur Hirn-Konnektivität während des Schreibens, **kein** Lernergebnis; die Tipp-Bedingung war künstlich (ein Finger, kein visuelles Feedback). Kritischer Kommentar: Pinet & Longcamp 2025. Höhere Theta/Alpha kann schlicht höhere Arbeitslast (weil langsamer) sein.
- **Mueller & Oppenheimer (2014):** Der Verbatim-Befund (Laptop → mehr wörtliches Mitschreiben) repliziert; die Kausalaussage „Laptop schadet dem Enkodieren" **nicht** (Urry et al. 2021).
- **Muscle Memory:** betrifft das Tippen selbst (prozedural), nicht das semantische Vokabelgedächtnis. Automatisiertes Tippen läuft sogar *ohne* Aufmerksamkeit — der tiefen Verarbeitung eher abträglich.

## Konsequenzen fürs App-Design

| Prinzip | Umsetzung in der App |
|--------|----------------------|
| Active Recall | Frage sichtbar, Antwort verborgen (nur maskiertes Längen-Gerüst) |
| Generation-Effekt | Antwort wird getippt, nicht „umgedreht" |
| Spaced Repetition | SM-2-Scheduler mit 4 Knöpfen (Again/Hard/Good/Easy), Erweiterungspfad FSRS |
| Tippfehler ≠ Wissensfehler | Fuzzy-Matching + „als gewusst werten"; Bewertung misst Gedächtnis, nicht Tempo |
| Desirable Difficulty | Tipp-Zwang ja; Fehler-Blockieren nur **optional** (Strikt-Modus), Default aus |
| Interleaving | neue Karten werden unter fällige gemischt |
| Ehrliche Kommunikation | kein „Handschrift-aktiviert-Gehirn"-Marketing; Handschrift-Modus nur als optionale Erweiterung für Schriftzeichen/Formeln |

## Handschrift-Aspekt (Antwort auf die ursprüngliche Frage)

Wissenschaftlich ist der Handschrift-Vorteil für **kurze Vokabel-/Faktenantworten** nicht belegt. Sinnvoll ist ein optionaler Handschrift-/Stift-Modus vor allem dort, wo die **Form** das Lernziel ist (Kanji/Schriftzeichen, mathematische Notation, Formeln). Als „Lern-Booster" für normale Karteikarten wäre er Etikettenschwindel. Empfohlener Platz in der Roadmap: optionaler Modus, nicht Kern-Feature. Siehe [PLAN.md](../PLAN.md), Roadmap.

## Quellen (Auswahl)

- Roediger & Karpicke 2006 (Testing Effect); Adesope, Trevisan & Sundararajan 2017 (Meta-Analyse)
- Slamecka & Graf 1978; Meta-Analyse Generation Effect 2021 (Psychonomic Bulletin & Review)
- Cepeda et al. 2006 (Spacing, 839 Vergleiche); Ebbinghaus 1885
- Bjork 1994 (Desirable Difficulties)
- van der Weel & van der Meer 2024 (Frontiers in Psychology); Pinet & Longcamp 2025 (Kommentar, PMC11750765)
- Mueller & Oppenheimer 2014 (Psychological Science); Morehead, Dunlosky & Rawson 2019; Urry et al. 2021
- FSRS/SM-2: Anki-Doku, open-spaced-repetition/fsrs

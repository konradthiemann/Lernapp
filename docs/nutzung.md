# Bedienung

## Lernen (Tipp-Session)

1. Auf der Startseite ein Deck wählen → **Lernen**.
2. Es erscheint eine **Frage**; das Eingabefeld ist leer, die Antwort als
   maskiertes Punkte-Gerüst verborgen (aktiver Abruf).
3. **Tippe die Antwort blind.** Jedes Zeichen wird sofort grün (richtig) oder rot
   (falsch) markiert; ein blinkender Caret zeigt die Position.
4. **Enter** prüft die Antwort (inkl. Alternativen & Fuzzy-Toleranz).
5. Im **Feedback** siehst du die richtige Antwort, Erklärung und Quelle.
6. **Selbstbewertung** mit *Nochmal / Schwer / Gut / Leicht* (Tasten 1–4, Enter =
   Vorschlag). Sie bewertet dein **Gedächtnis**, nicht deine Tippgeschwindigkeit.

Das fokussierte Eingabefeld ist durch einen **Akzent-Ring** hervorgehoben. Geht
der Fokus verloren, erscheint ein Hinweis „⏸ Eingabe pausiert" — einfach in die
Fläche klicken, um weiterzutippen.

## „Weiß nicht" / Antwort anzeigen

Wenn du die Antwort nicht weißt: **Weiß nicht – Antwort zeigen** klicken oder
**Esc** drücken. Die richtige Antwort wird angezeigt und die Karte als *nicht
gewusst* gewertet (Vorschlag „Nochmal") — du bekommst trotzdem das Feedback.

## Tippfehler

Ein Vertipper soll eine gewusste Karte nicht abwerten. Bei einem knappen
Fehlversuch bietet die App **„Als gewusst werten (Tippfehler zählt nicht)"** an.
Details siehe [Scheduler & Matching](./scheduler.md).

## Eigene Inhalte importieren

Auf der Startseite **➕ Deck importieren** → JSON einfügen oder `.json`-Datei
laden. Format siehe [Datenmodell & JSON-Import](./datenmodell.md). Alternativ eine
Datei in `public/decks/` ablegen und in `public/decks/index.json` eintragen.

## Statistik & Einstellungen

Unter **Statistik**: Reviews gesamt/heute, Serie, Genauigkeit, Ø/Bestes Tempo,
14-Tage-Verlauf und Fortschritt je Deck. Dort einstellbar:

- **Terminierungs-Algorithmus** (FSRS / SM-2) und **Wunsch-Behaltensrate**.
- Neue/max. Karten pro Session, Antwort-Gerüst, Strikt-Modus, Auto-Bestätigung.
- **Backup** herunterladen (JSON) und **Alles zurücksetzen**.

Der Fortschritt liegt clientseitig in `localStorage` (pro Browser/Gerät).

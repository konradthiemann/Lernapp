# Tippkartei

Karteikarten-Lernapp mit Monkeytype-artigem 10-Finger-Tippen: Du rufst jede
Antwort **aktiv ab** und **tippst sie aus**. Das kombiniert zwei belegte
Lerneffekte — aktives Abrufen und den Generation-Effekt — mit **Spaced
Repetition (FSRS)**. Lerninhalte kommen als **JSON**.

Diese Dokumentation spiegelt die frontmatter-freien Markdown-Dateien aus `docs/`
im Repository. Die Quelldateien sind bewusst frontmatter-frei und damit sowohl
direkt auf GitHub als auch von KI-Werkzeugen lesbar.

- **Live-App:** <https://lernapp-production-1a76.up.railway.app>
- **Code:** <https://github.com/konradthiemann/Lernapp>

## Überblick

- **Aktiver Abruf:** Nur die Frage ist sichtbar, die Antwort bleibt verborgen und
  wird getippt — kein „Karte umdrehen".
- **Zeichen-für-Zeichen-Feedback** im Monkeytype-Stil, mit kulanter
  Tippfehler-Behandlung (Fuzzy-Matching).
- **Spaced Repetition:** FSRS als Default, SM-2 wählbar.
- **Erste Inhalte:** IServ (Unternehmen, Plattform, Mobilgeräteverwaltung) +
  allgemeines MDM-/UEM-Fachwissen — 130 Karten.

## Dokumentation

- [Bedienung](./nutzung.md) – Lernen, „Weiß nicht", JSON-Import, Statistik, Einstellungen.
- [Datenmodell & JSON-Import](./datenmodell.md) – Deck-Format und Kartenzustand.
- [Architektur](./architektur.md) – Tech-Stack, Verzeichnisstruktur, Railway-Deploy.
- [Scheduler (FSRS & SM-2)](./scheduler.md) – Terminierung, Antwort-Matching, Sessions.
- [Lernwissenschaft](./lernwissenschaft.md) – die belegte Evidenz hinter dem Design.
- [IServ-Fakten](./iserv-fakten.md) – Recherche zur Vorbereitung auf die MDM-Stelle.
- [Roadmap](./roadmap.md) – geplante Ausbaustufen.

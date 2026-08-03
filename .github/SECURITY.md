# Sicherheitsrichtlinie

## Schwachstellen melden

Bitte **keine** öffentlichen Issues für Sicherheitslücken anlegen.

- **Bevorzugt:** GitHub **Private Vulnerability Reporting** — Reiter *Security* →
  *„Report a vulnerability"*. (Ist repo-seitig aktiviert, sobald das Repository
  öffentlich ist.)
- **Solange das Repo privat ist:** direkt an den Maintainer (Konrad Thiemann)
  wenden.

Bitte gib eine Beschreibung, betroffene Version/Commit und – wenn möglich –
einen Reproduktionsweg an. Ich bestätige den Eingang zeitnah.

## Umfang & Secret-Handling

Diese App ist ein rein clientseitiger Lerntrainer (Next.js, Fortschritt in
`localStorage`). Es gibt **keine Datenbank und keine serverseitigen Secrets** im
Repository; ein Secret-Scan der Git-History ist sauber.

Falls künftig Secrets nötig werden (z. B. bei DB-/Auth-Ausbau):

- Secrets **nie committen** — ausschließlich über Umgebungsvariablen
  (Railway-Variablen bzw. `.env*`, die per `.gitignore` ausgeschlossen sind).
- Nur `.env.example` mit Platzhaltern versionieren.
- Bei versehentlich veröffentlichtem Secret: **zuerst rotieren** (der eigentliche
  Fix); ein History-Purge ist optionale Defense-in-Depth.

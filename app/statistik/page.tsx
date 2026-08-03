"use client";

import { useLearning } from "@/lib/store";
import { clearAll, exportProgress, type Settings } from "@/lib/storage";
import { deckProgress, globalStats, reviewsPerDay } from "@/lib/stats";

export default function StatistikPage() {
  const { loaded, decks, logs, deckStates, settings, updateSettings } =
    useLearning();

  if (!loaded) {
    return <div className="py-20 text-center text-muted">Lädt …</div>;
  }

  const g = globalStats(logs);
  const perDay = reviewsPerDay(logs, 14);
  const maxDay = Math.max(1, ...perDay.map((d) => d.count));

  const downloadBackup = () => {
    const blob = new Blob([exportProgress()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tippkartei-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-bold">Statistik</h1>

      {/* Kennzahlen */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Kpi label="Reviews gesamt" value={String(g.totalReviews)} />
        <Kpi label="Heute" value={String(g.today)} />
        <Kpi label="Serie" value={`${g.streak} 🔥`} />
        <Kpi label="Genauigkeit" value={`${Math.round(g.accuracy * 100)}%`} />
        <Kpi label="Ø Tempo" value={`${g.avgWpm} WpM`} />
        <Kpi label="Bestes Tempo" value={`${g.bestWpm} WpM`} />
      </div>

      {/* Verlauf */}
      <section>
        <h2 className="mb-3 text-sm font-medium uppercase tracking-widest text-muted">
          Reviews · letzte 14 Tage
        </h2>
        <div className="flex h-28 items-end gap-1 rounded-xl border border-border bg-surface p-3">
          {perDay.map((d) => (
            <div
              key={d.day}
              className="flex-1"
              title={`${d.count} Reviews`}
              style={{ height: "100%" }}
            >
              <div className="flex h-full flex-col justify-end">
                <div
                  className="rounded-t bg-accent/70"
                  style={{ height: `${(d.count / maxDay) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pro Deck */}
      <section>
        <h2 className="mb-3 text-sm font-medium uppercase tracking-widest text-muted">
          Fortschritt pro Deck
        </h2>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-surface2 text-muted">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Deck</th>
                <th className="px-3 py-2 text-right font-medium">Karten</th>
                <th className="px-3 py-2 text-right font-medium">Neu</th>
                <th className="px-3 py-2 text-right font-medium">Fällig</th>
                <th className="px-3 py-2 text-right font-medium">Gefestigt</th>
              </tr>
            </thead>
            <tbody>
              {decks.map((deck) => {
                const p = deckProgress(deck, deckStates(deck.id));
                return (
                  <tr key={deck.id} className="border-t border-border">
                    <td className="px-4 py-2">{deck.name}</td>
                    <td className="px-3 py-2 text-right">{p.total}</td>
                    <td className="px-3 py-2 text-right text-sub">{p.neu}</td>
                    <td className="px-3 py-2 text-right text-accent">{p.due}</td>
                    <td className="px-3 py-2 text-right text-correct">
                      {p.mature}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Einstellungen */}
      <section>
        <h2 className="mb-3 text-sm font-medium uppercase tracking-widest text-muted">
          Einstellungen
        </h2>
        <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm">
              Terminierungs-Algorithmus
              <span className="mt-0.5 block text-xs text-muted">
                FSRS ist genauer (modelliert Difficulty/Stability/Retrievability);
                SM-2 ist der klassische Anki-Algorithmus.
              </span>
            </span>
            <div className="flex shrink-0 overflow-hidden rounded-lg border border-border">
              {(["fsrs", "sm2"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateSettings({ scheduler: s })}
                  className={
                    "px-3 py-1.5 text-sm transition " +
                    (settings.scheduler === s
                      ? "bg-accent text-bg"
                      : "text-muted hover:text-text")
                  }
                >
                  {s === "fsrs" ? "FSRS" : "SM-2"}
                </button>
              ))}
            </div>
          </div>
          {settings.scheduler === "fsrs" && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm">
                Wunsch-Behaltensrate
                <span className="mt-0.5 block text-xs text-muted">
                  Höher = kürzere Intervalle, mehr Wiederholungen. Standard 90 %.
                </span>
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <input
                  type="number"
                  min={80}
                  max={97}
                  value={Math.round(settings.desiredRetention * 100)}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v))
                      updateSettings({
                        desiredRetention: Math.min(0.97, Math.max(0.8, v / 100)),
                      });
                  }}
                  className="w-20 rounded-lg border border-border bg-bg px-2 py-1 text-right text-sm outline-none focus:border-accent"
                />
                <span className="text-sm text-muted">%</span>
              </div>
            </div>
          )}
          <NumberSetting
            label="Neue Karten pro Session"
            value={settings.newPerSession}
            min={0}
            max={100}
            onChange={(v) => updateSettings({ newPerSession: v })}
          />
          <NumberSetting
            label="Max. Karten pro Session"
            value={settings.maxPerSession}
            min={5}
            max={200}
            onChange={(v) => updateSettings({ maxPerSession: v })}
          />
          <ToggleSetting
            label="Antwort-Gerüst zeigen (Länge als Hinweis)"
            desc="Zeigt die Anzahl Zeichen als Punkte an – die Buchstaben bleiben verborgen."
            value={settings.showSkeleton}
            onChange={(v) => updateSettings({ showSkeleton: v })}
          />
          <ToggleSetting
            label="Strikter Modus (Monkeytype-Hardcore)"
            desc="Blockiert bei falschem Zeichen. Achtung: laut Lernforschung eher künstliche Reibung – die Bewertung deines Gedächtnisses erfolgt ohnehin separat."
            value={settings.strictMode}
            onChange={(v) => updateSettings({ strictMode: v })}
          />
          <ToggleSetting
            label="Auto-Bestätigung bei fehlerfrei getippter Antwort"
            desc="Springt automatisch zum Feedback, sobald die Antwort komplett korrekt getippt ist."
            value={settings.autoAdvance}
            onChange={(v) => updateSettings({ autoAdvance: v })}
          />
        </div>
      </section>

      {/* Daten */}
      <section>
        <h2 className="mb-3 text-sm font-medium uppercase tracking-widest text-muted">
          Daten
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={downloadBackup}
            className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface2"
          >
            Backup herunterladen (JSON)
          </button>
          <button
            onClick={() => {
              if (
                confirm(
                  "Wirklich ALLEN Fortschritt und alle importierten Decks löschen?",
                )
              ) {
                clearAll();
                location.reload();
              }
            }}
            className="rounded-lg border border-border px-4 py-2 text-sm text-muted hover:border-error/60 hover:text-error"
          >
            Alles zurücksetzen
          </button>
        </div>
      </section>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="text-xl font-semibold text-text">{value}</div>
      <div className="mt-1 text-xs text-muted">{label}</div>
    </div>
  );
}

function NumberSetting({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (!Number.isNaN(v)) onChange(Math.min(max, Math.max(min, v)));
        }}
        className="w-20 rounded-lg border border-border bg-bg px-2 py-1 text-right text-sm outline-none focus:border-accent"
      />
    </div>
  );
}

function ToggleSetting({
  label,
  desc,
  value,
  onChange,
}: {
  label: string;
  desc?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      <span className="text-sm">
        {label}
        {desc && <span className="mt-0.5 block text-xs text-muted">{desc}</span>}
      </span>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`mt-0.5 h-6 w-10 shrink-0 rounded-full transition ${
          value ? "bg-accent" : "bg-surface2"
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-bg transition ${
            value ? "translate-x-[18px]" : "translate-x-0.5"
          }`}
        />
      </button>
    </label>
  );
}

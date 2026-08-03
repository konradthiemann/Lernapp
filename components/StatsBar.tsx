"use client";

import { useLearning } from "@/lib/store";
import { globalStats } from "@/lib/stats";

export function StatsBar() {
  const { logs } = useLearning();
  const s = globalStats(logs);
  const items = [
    { label: "Heute", value: String(s.today) },
    { label: "Serie", value: `${s.streak} 🔥` },
    { label: "Genauigkeit", value: `${Math.round(s.accuracy * 100)}%` },
    { label: "Ø Tempo", value: `${s.avgWpm} WpM` },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((it) => (
        <div key={it.label} className="rounded-xl border border-border bg-surface p-4">
          <div className="text-2xl font-semibold text-text">{it.value}</div>
          <div className="mt-1 text-xs text-muted">{it.label}</div>
        </div>
      ))}
    </div>
  );
}

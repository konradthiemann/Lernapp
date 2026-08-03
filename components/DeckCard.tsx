"use client";

import Link from "next/link";
import { useLearning } from "@/lib/store";
import { deckProgress } from "@/lib/stats";
import type { Deck } from "@/lib/types";

export function DeckCard({ deck }: { deck: Deck }) {
  const { deckStates, removeDeck, resetDeck } = useLearning();
  const p = deckProgress(deck, deckStates(deck.id));
  const learnedPct = p.total ? Math.round((p.learned / p.total) * 100) : 0;

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-text">{deck.name}</h3>
        {deck.imported && (
          <span className="shrink-0 rounded-full bg-surface2 px-2 py-0.5 text-[10px] text-muted">
            importiert
          </span>
        )}
      </div>
      {deck.description && (
        <p className="mt-1 text-sm text-sub">{deck.description}</p>
      )}

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        {p.due > 0 && (
          <span className="rounded-full bg-accent/15 px-2 py-0.5 text-accent">
            {p.due} fällig
          </span>
        )}
        {p.neu > 0 && (
          <span className="rounded-full bg-surface2 px-2 py-0.5 text-sub">
            {p.neu} neu
          </span>
        )}
        <span className="rounded-full bg-surface2 px-2 py-0.5 text-muted">
          {p.total} Karten
        </span>
      </div>

      {/* Fortschrittsbalken */}
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface2">
        <div
          className="h-full bg-correct/70"
          style={{ width: `${learnedPct}%` }}
        />
      </div>
      <div className="mt-1 text-[11px] text-muted">
        {learnedPct}% angefangen · {p.mature} gefestigt
      </div>

      <div className="mt-5 flex items-center gap-2">
        <Link
          href={`/lernen/${deck.id}`}
          className="flex-1 rounded-lg bg-accent px-4 py-2 text-center text-sm font-medium text-bg hover:brightness-110"
        >
          {p.due > 0 || p.neu > 0 ? "Lernen" : "Wiederholen"}
        </Link>
        {p.learned > 0 && (
          <button
            onClick={() => {
              if (confirm(`Fortschritt von "${deck.name}" zurücksetzen?`)) resetDeck(deck.id);
            }}
            title="Fortschritt zurücksetzen"
            className="rounded-lg border border-border px-3 py-2 text-sm text-muted hover:text-text"
          >
            ↺
          </button>
        )}
        {deck.imported && (
          <button
            onClick={() => {
              if (confirm(`Deck "${deck.name}" entfernen?`)) removeDeck(deck.id);
            }}
            title="Deck entfernen"
            className="rounded-lg border border-border px-3 py-2 text-sm text-muted hover:text-error"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

import { isDue } from "./srs";
import type { Settings } from "./storage";
import type { Card, CardState, Deck } from "./types";

// Baut die Reihenfolge einer Lern-Session zusammen.
// Prinzip (evidenzbasiert): fällige Wiederholungen + eine begrenzte Menge
// neuer Karten, leicht "interleaved" (Themen mischen fördert Transfer).

/** Verteilt b gleichmäßig in a (einfaches Interleaving). */
function interleave<T>(a: T[], b: T[]): T[] {
  if (a.length === 0) return b.slice();
  if (b.length === 0) return a.slice();
  const out: T[] = [];
  const ratio = a.length / b.length;
  let ai = 0;
  let bi = 0;
  let acc = 0;
  while (ai < a.length || bi < b.length) {
    if (bi >= b.length) {
      out.push(a[ai++]!);
    } else if (ai >= a.length) {
      out.push(b[bi++]!);
    } else if (acc < ratio) {
      out.push(a[ai++]!);
      acc++;
    } else {
      out.push(b[bi++]!);
      acc -= ratio;
    }
  }
  return out;
}

export interface QueueInfo {
  queue: Card[];
  dueCount: number;
  newCount: number;
}

export function buildQueue(
  deck: Deck,
  states: Record<string, CardState>,
  settings: Settings,
  now: number = Date.now(),
): QueueInfo {
  const due: Card[] = [];
  const fresh: Card[] = [];

  for (const card of deck.cards) {
    const st = states[card.id];
    if (!st) fresh.push(card);
    else if (isDue(st, now)) due.push(card);
  }

  // Fällige nach Fälligkeit (älteste zuerst).
  due.sort((a, b) => (states[a.id]?.due ?? 0) - (states[b.id]?.due ?? 0));

  const chosenNew = fresh.slice(0, Math.max(0, settings.newPerSession));
  const merged = interleave(due, chosenNew).slice(
    0,
    Math.max(1, settings.maxPerSession),
  );

  return { queue: merged, dueCount: due.length, newCount: chosenNew.length };
}

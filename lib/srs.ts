import type { CardState, Grade } from "./types";

/**
 * Spaced-Repetition-Engine — SM-2-Variante mit Anki-artigen 4 Knöpfen
 * (Again / Hard / Good / Easy) und Lern-/Relearning-Phase.
 *
 * Warum SM-2: gut verstanden, bewährt (SuperMemo/Anki), einfach & offline
 * berechenbar. Der Zustand ist bewusst so gekapselt, dass später ein
 * genauerer Scheduler (FSRS) dahinter gesteckt werden kann, ohne die UI
 * zu ändern.
 */

export const DAY_MS = 86_400_000;
export const DEFAULT_EASE = 2.5;
export const MIN_EASE = 1.3;
export const EASY_BONUS = 1.3;
export const HARD_FACTOR = 1.2;

/** Startzustand einer neuen (noch nie gelernten) Karte. */
export function newCardState(now: number = Date.now()): CardState {
  return {
    reps: 0,
    lapses: 0,
    ease: DEFAULT_EASE,
    interval: 0,
    due: now,
    learning: true,
  };
}

/** Tagesbeginn (lokale Zeit) als epoch ms. */
export function startOfDay(now: number = Date.now()): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Ist die Karte fällig? (fällig = due <= jetzt) */
export function isDue(state: CardState, now: number = Date.now()): boolean {
  return state.due <= now;
}

export interface ScheduleResult {
  state: CardState;
  /** true: Karte soll in derselben Session erneut drankommen. */
  requeue: boolean;
}

/**
 * Berechnet den neuen Kartenzustand nach einer Bewertung.
 * Reine Funktion (kein Seiteneffekt), damit gut testbar.
 */
export function schedule(
  prev: CardState,
  grade: Grade,
  now: number = Date.now(),
): ScheduleResult {
  let { reps, lapses, ease, interval, learning } = prev;
  let requeue = false;

  switch (grade) {
    case "again": {
      if (!learning) lapses += 1; // nur reife Karten zählen als "vergessen"
      reps = 0;
      ease = Math.max(MIN_EASE, ease - 0.2);
      interval = 0;
      learning = true;
      requeue = true;
      break;
    }
    case "hard": {
      ease = Math.max(MIN_EASE, ease - 0.15);
      if (learning) {
        interval = 0;
        requeue = true; // in der Lernphase noch mal zeigen
      } else {
        reps += 1;
        interval = Math.max(1, Math.round(interval * HARD_FACTOR));
      }
      break;
    }
    case "good": {
      if (learning) {
        reps = 1;
        interval = 1; // graduieren: 1 Tag
        learning = false;
      } else {
        reps += 1;
        interval = reps === 2 ? 6 : Math.max(1, Math.round(interval * ease));
      }
      break;
    }
    case "easy": {
      ease += 0.15;
      reps = Math.max(1, reps + 1);
      if (learning) {
        interval = 4;
        learning = false;
      } else {
        interval = Math.max(4, Math.round(interval * ease * EASY_BONUS));
      }
      break;
    }
  }

  const due = requeue ? now : startOfDay(now) + interval * DAY_MS;

  return {
    state: { reps, lapses, ease, interval, due, lastReviewed: now, learning },
    requeue,
  };
}

/**
 * Voraussichtliche nächste Intervalle je Bewertung (für die Knopf-Beschriftung
 * „Gut · 6 T"). Rein informativ.
 */
export function previewIntervals(
  state: CardState,
  now: number = Date.now(),
): Record<Grade, string> {
  const fmt = (r: ScheduleResult): string => {
    if (r.requeue) return "gleich";
    const d = r.state.interval;
    if (d <= 0) return "gleich";
    if (d === 1) return "1 T";
    if (d < 30) return `${d} T`;
    if (d < 365) return `${Math.round(d / 30)} Mon`;
    return `${(d / 365).toFixed(1)} J`;
  };
  return {
    again: fmt(schedule(state, "again", now)),
    hard: fmt(schedule(state, "hard", now)),
    good: fmt(schedule(state, "good", now)),
    easy: fmt(schedule(state, "easy", now)),
  };
}

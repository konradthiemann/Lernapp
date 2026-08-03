import type { Settings } from "./storage";
import { startOfDay } from "./srs";
import type { CardState, Grade } from "./types";

/**
 * FSRS-5 (Free Spaced Repetition Scheduler) — genauer als SM-2, weil das
 * Gedächtnis über drei Größen modelliert wird:
 *   - Stability (S):      Tage, bis die Abrufwahrscheinlichkeit auf 90 % fällt
 *   - Difficulty (D):     1..10, wie schwer die Karte ist
 *   - Retrievability (R): aktuelle Abrufwahrscheinlichkeit R(t) = (1+F·t/S)^C
 *
 * Formeln & Default-Gewichte: open-spaced-repetition (FSRS-5) und
 * borretti.me/article/implementing-fsrs-in-100-lines. Verifiziert, nicht geraten.
 */

export const DECAY = -0.5; // C
export const FACTOR = 19 / 81; // F = 0.9^(1/DECAY) − 1
const MIN_S = 0.01;
const DAY = 86_400_000;

/** FSRS-5 Default-Parameter (w[0..18]). */
export const DEFAULT_W = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575,
  0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655,
  0.6621,
];

const GRADE_NUM: Record<Grade, number> = {
  again: 1,
  hard: 2,
  good: 3,
  easy: 4,
};

const clampD = (d: number) => Math.min(10, Math.max(1, d));

/** Abrufwahrscheinlichkeit nach t Tagen bei Stabilität S. */
function retrievability(t: number, S: number): number {
  return Math.pow(1 + FACTOR * (t / S), DECAY);
}

/** Nächstes Intervall (Tage) aus Stabilität S und Wunsch-Retention. */
export function nextInterval(S: number, retention: number): number {
  const i = (S / FACTOR) * (Math.pow(retention, 1 / DECAY) - 1);
  return Math.max(1, Math.round(i));
}

const initStability = (w: number[], g: number) => w[g - 1]!;
const initDifficulty = (w: number[], g: number) =>
  clampD(w[4]! - Math.exp(w[5]! * (g - 1)) + 1);
/** Mean-Reversion-Ziel D0(4) (Schwierigkeit bei erster Bewertung „Leicht"). */
const targetDifficulty = (w: number[]) => w[4]! - Math.exp(w[5]! * 3) + 1;

function nextDifficulty(w: number[], D: number, g: number): number {
  const deltaD = -w[6]! * (g - 3);
  const dPrime = D + deltaD * ((10 - D) / 9);
  const reverted = w[7]! * targetDifficulty(w) + (1 - w[7]!) * dPrime;
  return clampD(reverted);
}

/** Neue Stabilität nach erfolgreichem Abruf (hard/good/easy). */
function stabilityRecall(
  w: number[],
  D: number,
  S: number,
  R: number,
  g: number,
): number {
  const hard = g === 2 ? w[15]! : 1;
  const easy = g === 4 ? w[16]! : 1;
  const growth =
    Math.exp(w[8]!) *
    (11 - D) *
    Math.pow(S, -w[9]!) *
    (Math.exp(w[10]! * (1 - R)) - 1) *
    hard *
    easy;
  return S * (1 + growth);
}

/** Neue Stabilität nach Vergessen (again); kann S nicht erhöhen. */
function stabilityForget(w: number[], D: number, S: number, R: number): number {
  const sf =
    w[11]! *
    Math.pow(D, -w[12]!) *
    (Math.pow(S + 1, w[13]!) - 1) *
    Math.exp(w[14]! * (1 - R));
  return Math.min(sf, S);
}

export interface ScheduleResult {
  state: CardState;
  requeue: boolean;
}

export function schedule(
  prev: CardState,
  grade: Grade,
  settings: Settings,
  now: number = Date.now(),
): ScheduleResult {
  const w = DEFAULT_W;
  const Rd = settings.desiredRetention ?? 0.9;
  const g = GRADE_NUM[grade];

  // Sanfte Migration von SM-2: vorhandenes Intervall als Startstabilität.
  let curS = prev.stability;
  let curD = prev.difficulty;
  if (curS == null && prev.reps > 0) {
    curS = Math.max(MIN_S, prev.interval || initStability(w, 3));
    curD = initDifficulty(w, 3);
  }
  const isNew = curS == null;

  let S: number;
  let D: number;
  let lapses = prev.lapses;
  let reps = prev.reps;

  if (isNew) {
    S = initStability(w, g);
    D = initDifficulty(w, g);
    reps = g === 1 ? 0 : 1;
    if (g === 1) lapses += 1;
  } else {
    const t = Math.max(0, (now - (prev.lastReviewed ?? now)) / DAY);
    const R = retrievability(t, curS!);
    D = nextDifficulty(w, curD ?? initDifficulty(w, 3), g);
    if (g === 1) {
      S = Math.max(MIN_S, stabilityForget(w, D, curS!, R));
      lapses += 1;
      reps = 0;
    } else {
      S = Math.max(MIN_S, stabilityRecall(w, D, curS!, R, g));
      reps += 1;
    }
  }

  const requeue = g === 1; // „again" nochmal in derselben Session zeigen
  const interval = nextInterval(S, Rd);
  const due = requeue ? now : startOfDay(now) + interval * DAY;

  return {
    state: {
      reps,
      lapses,
      ease: prev.ease ?? 2.5, // für Kompatibilität mit SM-2 beibehalten
      interval,
      due,
      lastReviewed: now,
      learning: requeue,
      stability: S,
      difficulty: D,
    },
    requeue,
  };
}

function fmt(r: ScheduleResult): string {
  if (r.requeue) return "gleich";
  const d = r.state.interval;
  if (d <= 0) return "gleich";
  if (d === 1) return "1 T";
  if (d < 30) return `${d} T`;
  if (d < 365) return `${Math.round(d / 30)} Mon`;
  return `${(d / 365).toFixed(1)} J`;
}

export function previewIntervals(
  prev: CardState,
  settings: Settings,
  now: number = Date.now(),
): Record<Grade, string> {
  return {
    again: fmt(schedule(prev, "again", settings, now)),
    hard: fmt(schedule(prev, "hard", settings, now)),
    good: fmt(schedule(prev, "good", settings, now)),
    easy: fmt(schedule(prev, "easy", settings, now)),
  };
}

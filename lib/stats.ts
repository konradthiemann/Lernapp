import { DAY_MS, isDue, startOfDay } from "./srs";
import type { CardState, Deck, ReviewLog } from "./types";

export interface DeckProgress {
  total: number;
  neu: number; // noch nie gelernt
  due: number; // jetzt fällig
  learned: number; // hat einen Zustand
  mature: number; // Intervall >= 21 Tage
}

export function deckProgress(
  deck: Deck,
  states: Record<string, CardState>,
  now: number = Date.now(),
): DeckProgress {
  let neu = 0;
  let due = 0;
  let learned = 0;
  let mature = 0;
  for (const c of deck.cards) {
    const st = states[c.id];
    if (!st) {
      neu++;
      continue;
    }
    learned++;
    if (isDue(st, now)) due++;
    if (!st.learning && st.interval >= 21) mature++;
  }
  return { total: deck.cards.length, neu, due, learned, mature };
}

/** Reviews an einem bestimmten Kalendertag. */
export function reviewsOnDay(logs: ReviewLog[], dayStart: number): ReviewLog[] {
  const dayEnd = dayStart + DAY_MS;
  return logs.filter((l) => l.ts >= dayStart && l.ts < dayEnd);
}

export function todayCount(logs: ReviewLog[], now: number = Date.now()): number {
  return reviewsOnDay(logs, startOfDay(now)).length;
}

/** Zusammenhängende Lern-Tage bis heute (Streak). */
export function streakDays(logs: ReviewLog[], now: number = Date.now()): number {
  if (logs.length === 0) return 0;
  const days = new Set(logs.map((l) => startOfDay(l.ts)));
  let streak = 0;
  let cursor = startOfDay(now);
  // Wenn heute noch nichts gelernt wurde, zählt ab gestern.
  if (!days.has(cursor)) cursor -= DAY_MS;
  while (days.has(cursor)) {
    streak++;
    cursor -= DAY_MS;
  }
  return streak;
}

export interface GlobalStats {
  totalReviews: number;
  today: number;
  streak: number;
  accuracy: number; // 0..1 (Anteil korrekt getippt)
  avgWpm: number;
  bestWpm: number;
}

export function globalStats(
  logs: ReviewLog[],
  now: number = Date.now(),
): GlobalStats {
  const total = logs.length;
  const correct = logs.filter((l) => l.correct).length;
  const wpms = logs.filter((l) => l.wpm > 0).map((l) => l.wpm);
  const avgWpm = wpms.length
    ? Math.round(wpms.reduce((a, b) => a + b, 0) / wpms.length)
    : 0;
  const bestWpm = wpms.length ? Math.round(Math.max(...wpms)) : 0;
  return {
    totalReviews: total,
    today: todayCount(logs, now),
    streak: streakDays(logs, now),
    accuracy: total ? correct / total : 0,
    avgWpm,
    bestWpm,
  };
}

/** Reviews pro Tag der letzten n Tage (für Mini-Chart). */
export function reviewsPerDay(
  logs: ReviewLog[],
  days: number,
  now: number = Date.now(),
): { day: number; count: number }[] {
  const start = startOfDay(now) - (days - 1) * DAY_MS;
  const buckets: { day: number; count: number }[] = [];
  for (let i = 0; i < days; i++) {
    const day = start + i * DAY_MS;
    buckets.push({ day, count: reviewsOnDay(logs, day).length });
  }
  return buckets;
}

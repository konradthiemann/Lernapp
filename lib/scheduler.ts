import * as fsrs from "./fsrs";
import * as sm2 from "./srs";
import type { Settings } from "./storage";
import type { CardState, Grade } from "./types";

// Dispatcher: wählt anhand der Einstellungen den Scheduler (FSRS oder SM-2).
// Beide liefern dieselbe Form { state, requeue }, sodass die UI identisch bleibt.

export { newCardState, startOfDay, isDue, DAY_MS } from "./srs";

export interface ScheduleResult {
  state: CardState;
  requeue: boolean;
}

export function scheduleCard(
  prev: CardState,
  grade: Grade,
  settings: Settings,
  now: number = Date.now(),
): ScheduleResult {
  return settings.scheduler === "sm2"
    ? sm2.schedule(prev, grade, now)
    : fsrs.schedule(prev, grade, settings, now);
}

export function previewCard(
  prev: CardState,
  settings: Settings,
  now: number = Date.now(),
): Record<Grade, string> {
  return settings.scheduler === "sm2"
    ? sm2.previewIntervals(prev, now)
    : fsrs.previewIntervals(prev, settings, now);
}

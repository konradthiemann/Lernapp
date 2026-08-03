import type { CardState, RawDeck, ReviewLog } from "./types";

// Persistenz in localStorage. Bewusst ohne Backend: die App läuft rein
// clientseitig und ist damit sofort lokal + auf Railway (Node) lauffähig.
// Der Fortschritt liegt pro Browser/Gerät. (Erweiterungspfad: Postgres +
// Auth + Sync wie in der Doewe-App — siehe PLAN.md.)

const KEY = "lernapp.v1";
const MAX_LOGS = 5000;

export interface Settings {
  /** Neue Karten pro Session. */
  newPerSession: number;
  /** Obergrenze fälliger+neuer Karten pro Session. */
  maxPerSession: number;
  /** Maskiertes Antwort-Gerüst als Längen-Hinweis zeigen. */
  showSkeleton: boolean;
  /** Strikter Modus: bei Fehler blockieren (Monkeytype-Hardcore). */
  strictMode: boolean;
  /** Bei fehlerfrei komplett getippter Antwort automatisch bestätigen. */
  autoAdvance: boolean;
  /** Terminierungs-Algorithmus. */
  scheduler: "fsrs" | "sm2";
  /** FSRS: gewünschte Behaltensrate (0..1). */
  desiredRetention: number;
}

export const DEFAULT_SETTINGS: Settings = {
  newPerSession: 15,
  maxPerSession: 40,
  showSkeleton: true,
  strictMode: false, // evidenzbasierter Default: keine künstliche Reibung
  autoAdvance: false,
  scheduler: "fsrs", // state-of-the-art als Default
  desiredRetention: 0.9,
};

export interface Persisted {
  version: 1;
  /** deckId -> cardId -> SRS-Zustand */
  states: Record<string, Record<string, CardState>>;
  logs: ReviewLog[];
  settings: Settings;
  /** Vom Nutzer importierte Roh-Decks (JSON). */
  importedDecks: RawDeck[];
}

function empty(): Persisted {
  return {
    version: 1,
    states: {},
    logs: [],
    settings: { ...DEFAULT_SETTINGS },
    importedDecks: [],
  };
}

export function loadPersisted(): Persisted {
  if (typeof window === "undefined") return empty();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    return {
      version: 1,
      states: parsed.states ?? {},
      logs: parsed.logs ?? [],
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      importedDecks: parsed.importedDecks ?? [],
    };
  } catch {
    return empty();
  }
}

export function savePersisted(p: Persisted): void {
  if (typeof window === "undefined") return;
  const trimmed: Persisted = {
    ...p,
    logs: p.logs.length > MAX_LOGS ? p.logs.slice(-MAX_LOGS) : p.logs,
  };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch {
    // Speicher voll o. Ä. — bewusst still (App bleibt nutzbar).
  }
}

/** Kompletten Fortschritt exportieren (Backup). */
export function exportProgress(): string {
  return JSON.stringify(loadPersisted(), null, 2);
}

/** Gesamten Fortschritt löschen. */
export function clearAll(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignorieren
  }
}

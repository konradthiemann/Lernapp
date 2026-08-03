// Zentrale Domänentypen der Lernapp.
// "Raw*" = so wie Lerninhalte als JSON importiert werden (viele Felder optional).
// "Card"/"Deck" = intern normalisierte Form (IDs & Defaults garantiert).

/** Wie eine getippte Antwort gegen die Sollantwort geprüft wird. */
export type MatchMode = "exact" | "normalized" | "fuzzy" | "keywords";

/** Rohkarte aus dem JSON-Import. */
export interface RawCard {
  id?: string;
  /** Vorderseite / Frage / Hinweis (wird angezeigt). */
  prompt: string;
  /** Sollantwort (wird getippt, zunächst verborgen). Optional, wenn keywords gesetzt sind. */
  answer?: string;
  /** Weitere akzeptierte Vollantworten. */
  accept?: string[];
  /** Bei match="keywords": alle diese Begriffe müssen vorkommen. */
  keywords?: string[];
  match?: MatchMode;
  caseSensitive?: boolean;
  /** Optionaler Tipp (auf Wunsch einblendbar). */
  hint?: string;
  /** Erklärung, nach dem Beantworten angezeigt. */
  explanation?: string;
  tags?: string[];
  /** Quelle (URL o. Ä.) für Nachvollziehbarkeit. */
  source?: string;
}

/** Rohdeck aus dem JSON-Import. */
export interface RawDeck {
  id: string;
  name: string;
  description?: string;
  language?: string;
  category?: string;
  /** Standard-Matchmodus für Karten ohne eigenen. */
  defaultMatch?: MatchMode;
  tags?: string[];
  cards: RawCard[];
}

/** Intern normalisierte Karte. */
export interface Card {
  id: string;
  deckId: string;
  prompt: string;
  answer: string;
  accept: string[];
  keywords: string[];
  match: MatchMode;
  caseSensitive: boolean;
  hint?: string;
  explanation?: string;
  tags: string[];
  source?: string;
}

/** Intern normalisiertes Deck. */
export interface Deck {
  id: string;
  name: string;
  description?: string;
  language: string;
  category?: string;
  tags: string[];
  cards: Card[];
  /** true, wenn vom Nutzer importiert (nicht mitgeliefert). */
  imported?: boolean;
}

/** Bewertung nach dem Beantworten (Anki-artig). */
export type Grade = "again" | "hard" | "good" | "easy";

/** Spaced-Repetition-Zustand einer Karte (SM-2 & FSRS). */
export interface CardState {
  reps: number; // erfolgreiche Wiederholungen in Folge
  lapses: number; // Anzahl "vergessen"
  ease: number; // SM-2: Leichtigkeitsfaktor (>= 1.3)
  interval: number; // aktuelles Intervall in Tagen
  due: number; // Fälligkeit (epoch ms)
  lastReviewed?: number;
  learning: boolean; // in der Lernphase (neu/relearning)
  stability?: number; // FSRS: Stabilität (Tage bis R=90%)
  difficulty?: number; // FSRS: Schwierigkeit 1..10
}

/** Ein einzelnes Review-Ereignis (für Statistik). */
export interface ReviewLog {
  cardId: string;
  deckId: string;
  ts: number;
  grade: Grade;
  correct: boolean; // getippte Antwort war (nach Matching) korrekt
  typos: number; // Anzahl Fehleingaben während des Tippens
  wpm: number; // Tippgeschwindigkeit dieser Karte
  ms: number; // Bearbeitungsdauer
}

/** Ergebnis der Antwortprüfung. */
export interface MatchResult {
  correct: boolean;
  /** Levenshtein-Distanz zur nächstgelegenen Sollantwort (falls berechnet). */
  distance: number;
  /** Knapp daneben (kleiner Tippfehler) — Nutzer darf "zählt als gewusst" wählen. */
  nearMiss: boolean;
  /** Die am besten passende Sollantwort (für die Anzeige). */
  matched: string;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { loadBundledDecks } from "./decks";
import { normalizeDeck, parseDeck } from "./schema";
import { newCardState, scheduleCard } from "./scheduler";
import {
  DEFAULT_SETTINGS,
  loadPersisted,
  savePersisted,
  type Persisted,
  type Settings,
} from "./storage";
import type { Card, CardState, Deck, Grade, ReviewLog } from "./types";

export interface RateMeta {
  correct: boolean;
  typos: number;
  wpm: number;
  ms: number;
}

interface LearningContextValue {
  loaded: boolean;
  decks: Deck[];
  states: Persisted["states"];
  logs: ReviewLog[];
  settings: Settings;
  deckStates: (deckId: string) => Record<string, CardState>;
  getState: (deckId: string, cardId: string) => CardState | undefined;
  rate: (card: Card, grade: Grade, meta: RateMeta) => void;
  importDeck: (json: string) => Deck;
  removeDeck: (deckId: string) => void;
  resetDeck: (deckId: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

function emptyPersisted(): Persisted {
  return {
    version: 1,
    states: {},
    logs: [],
    settings: { ...DEFAULT_SETTINGS },
    importedDecks: [],
  };
}

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<Persisted>(emptyPersisted);
  const [bundled, setBundled] = useState<Deck[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Nach dem Mount aus localStorage laden (verhindert Hydration-Mismatch).
  useEffect(() => {
    setPersisted(loadPersisted());
    loadBundledDecks().then(setBundled);
    setLoaded(true);
  }, []);

  const mutate = useCallback((fn: (p: Persisted) => Persisted) => {
    setPersisted((prev) => {
      const next = fn(prev);
      savePersisted(next);
      return next;
    });
  }, []);

  const decks = useMemo(() => {
    const map = new Map<string, Deck>();
    for (const d of bundled) map.set(d.id, d);
    for (const raw of persisted.importedDecks) {
      try {
        map.set(raw.id, normalizeDeck(raw, true));
      } catch {
        // fehlerhaftes importiertes Deck ignorieren
      }
    }
    return Array.from(map.values());
  }, [bundled, persisted.importedDecks]);

  const deckStates = useCallback(
    (deckId: string) => persisted.states[deckId] ?? {},
    [persisted.states],
  );

  const getState = useCallback(
    (deckId: string, cardId: string) => persisted.states[deckId]?.[cardId],
    [persisted.states],
  );

  const rate = useCallback(
    (card: Card, grade: Grade, meta: RateMeta) => {
      const now = Date.now();
      mutate((p) => {
        const ds = p.states[card.deckId] ?? {};
        const prev = ds[card.id] ?? newCardState(now);
        const { state } = scheduleCard(prev, grade, p.settings, now);
        const log: ReviewLog = {
          cardId: card.id,
          deckId: card.deckId,
          ts: now,
          grade,
          correct: meta.correct,
          typos: meta.typos,
          wpm: meta.wpm,
          ms: meta.ms,
        };
        return {
          ...p,
          states: {
            ...p.states,
            [card.deckId]: { ...ds, [card.id]: state },
          },
          logs: [...p.logs, log],
        };
      });
    },
    [mutate],
  );

  const importDeck = useCallback(
    (json: string): Deck => {
      const raw = parseDeck(JSON.parse(json));
      const deck = normalizeDeck(raw, true);
      mutate((p) => ({
        ...p,
        importedDecks: [
          ...p.importedDecks.filter((d) => d.id !== raw.id),
          raw,
        ],
      }));
      return deck;
    },
    [mutate],
  );

  const removeDeck = useCallback(
    (deckId: string) => {
      mutate((p) => {
        const states = { ...p.states };
        delete states[deckId];
        return {
          ...p,
          states,
          importedDecks: p.importedDecks.filter((d) => d.id !== deckId),
        };
      });
    },
    [mutate],
  );

  const resetDeck = useCallback(
    (deckId: string) => {
      mutate((p) => {
        const states = { ...p.states };
        delete states[deckId];
        return { ...p, states };
      });
    },
    [mutate],
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      mutate((p) => ({ ...p, settings: { ...p.settings, ...patch } }));
    },
    [mutate],
  );

  const value = useMemo<LearningContextValue>(
    () => ({
      loaded,
      decks,
      states: persisted.states,
      logs: persisted.logs,
      settings: persisted.settings,
      deckStates,
      getState,
      rate,
      importDeck,
      removeDeck,
      resetDeck,
      updateSettings,
    }),
    [
      loaded,
      decks,
      persisted.states,
      persisted.logs,
      persisted.settings,
      deckStates,
      getState,
      rate,
      importDeck,
      removeDeck,
      resetDeck,
      updateSettings,
    ],
  );

  return (
    <LearningContext.Provider value={value}>
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning muss innerhalb von LearningProvider genutzt werden");
  return ctx;
}

import { normalizeDeck, parseDeck } from "./schema";
import type { Deck } from "./types";

interface IndexEntry {
  id: string;
  file: string;
  name: string;
  description?: string;
  category?: string;
}

/**
 * Lädt die mitgelieferten Decks aus /public/decks (Manifest index.json + je
 * eine JSON-Datei pro Deck). Fehlerhafte Einzeldecks werden übersprungen,
 * nicht die ganze Liste.
 */
export async function loadBundledDecks(): Promise<Deck[]> {
  try {
    const idxRes = await fetch("/decks/index.json", { cache: "no-store" });
    if (!idxRes.ok) return [];
    const idx = (await idxRes.json()) as { decks: IndexEntry[] };
    const decks = await Promise.all(
      idx.decks.map(async (e) => {
        try {
          const res = await fetch(`/decks/${e.file}`, { cache: "no-store" });
          if (!res.ok) return null;
          return normalizeDeck(parseDeck(await res.json()), false);
        } catch {
          return null;
        }
      }),
    );
    return decks.filter((d): d is Deck => d !== null);
  } catch {
    return [];
  }
}

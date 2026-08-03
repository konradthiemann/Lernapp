import { z } from "zod";
import type { Card, Deck, MatchMode, RawDeck } from "./types";

// Zod-Schema für importierte Lerninhalte (JSON). Bewusst tolerant:
// viele Felder optional, sinnvolle Defaults beim Normalisieren.

const matchModeSchema: z.ZodType<MatchMode> = z.enum([
  "exact",
  "normalized",
  "fuzzy",
  "keywords",
]);

export const rawCardSchema = z
  .object({
    id: z.string().min(1).optional(),
    prompt: z.string().min(1, "prompt darf nicht leer sein"),
    answer: z.string().optional(),
    accept: z.array(z.string()).optional(),
    keywords: z.array(z.string()).optional(),
    match: matchModeSchema.optional(),
    caseSensitive: z.boolean().optional(),
    hint: z.string().optional(),
    explanation: z.string().optional(),
    tags: z.array(z.string()).optional(),
    source: z.string().optional(),
  })
  .superRefine((c, ctx) => {
    const hasAnswer = typeof c.answer === "string" && c.answer.trim().length > 0;
    const hasKeywords = Array.isArray(c.keywords) && c.keywords.length > 0;
    if (!hasAnswer && !hasKeywords) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Karte braucht 'answer' oder 'keywords'",
        path: ["answer"],
      });
    }
  });

export const rawDeckSchema = z.object({
  id: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "id nur Kleinbuchstaben, Ziffern, Bindestrich"),
  name: z.string().min(1),
  description: z.string().optional(),
  language: z.string().optional(),
  category: z.string().optional(),
  defaultMatch: matchModeSchema.optional(),
  tags: z.array(z.string()).optional(),
  cards: z.array(rawCardSchema).min(1, "Deck braucht mindestens 1 Karte"),
});

/** Slugify für automatische Karten-IDs. */
function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

/**
 * Parst und validiert unbekannten Input als RawDeck.
 * Wirft eine lesbare Fehlermeldung, wenn das Schema verletzt ist.
 */
export function parseDeck(input: unknown): RawDeck {
  const result = rawDeckSchema.safeParse(input);
  if (!result.success) {
    const first = result.error.issues[0];
    const path = first?.path.join(".") || "(root)";
    throw new Error(`Ungültiges Deck bei "${path}": ${first?.message}`);
  }
  return result.data;
}

/**
 * Normalisiert ein RawDeck in die interne Form: IDs & Defaults garantiert,
 * eindeutige Karten-IDs.
 */
export function normalizeDeck(raw: RawDeck, imported = false): Deck {
  const usedIds = new Set<string>();
  const cards: Card[] = raw.cards.map((c, i) => {
    let id = c.id?.trim() || slugify(c.prompt) || `karte-${i + 1}`;
    if (usedIds.has(id)) {
      let n = 2;
      while (usedIds.has(`${id}-${n}`)) n++;
      id = `${id}-${n}`;
    }
    usedIds.add(id);

    const keywords = (c.keywords ?? []).map((k) => k.trim()).filter(Boolean);
    const answerRaw = c.answer?.trim() ?? "";

    // Karten mit keywords, aber ohne answer, sind definitionsgemäß
    // Stichwort-Karten; die Anzeige-Antwort leiten wir aus den keywords ab.
    let match: MatchMode = c.match ?? raw.defaultMatch ?? "normalized";
    if (keywords.length > 0 && (answerRaw === "" || match === "keywords")) {
      match = "keywords";
    }
    const answer = answerRaw || keywords.join(", ");
    const caseSensitive = c.caseSensitive ?? match === "exact";

    return {
      id,
      deckId: raw.id,
      prompt: c.prompt.trim(),
      answer,
      accept: (c.accept ?? []).map((a) => a.trim()).filter(Boolean),
      keywords,
      match,
      caseSensitive,
      hint: c.hint?.trim() || undefined,
      explanation: c.explanation?.trim() || undefined,
      tags: c.tags ?? [],
      source: c.source?.trim() || undefined,
    };
  });

  return {
    id: raw.id,
    name: raw.name.trim(),
    description: raw.description?.trim(),
    language: raw.language ?? "de",
    category: raw.category?.trim(),
    tags: raw.tags ?? [],
    cards,
    imported,
  };
}

import type { Card, MatchResult } from "./types";

/**
 * Antwort-Matching für die Tipp-Eingabe.
 *
 * Wissenschaftlicher Hintergrund: Tippfehler dürfen NICHT wie Wissensfehler
 * behandelt werden (sonst korrumpiert die Tippmotorik das SRS-Scheduling).
 * Darum: normalisierter Vergleich als Standard, Fuzzy-Toleranz für lange
 * Wörter, und "nearMiss" erlaubt dem Nutzer, einen Vertipper als "gewusst"
 * zu werten.
 */

/** Normalisiert eine Antwort: Unicode-NFC, Whitespace zusammenfassen, trimmen. */
export function normalizeAnswer(s: string, caseSensitive: boolean): string {
  let out = s.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!caseSensitive) out = out.toLocaleLowerCase("de");
  return out;
}

/** Levenshtein-Distanz (Iterationsvariante, O(n·m) Zeit, O(min) Speicher). */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = new Array<number>(b.length + 1);
  let curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1, // Löschung
        curr[j - 1] + 1, // Einfügung
        prev[j - 1] + cost, // Ersetzung
      );
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

/** Erlaubte Fuzzy-Distanz abhängig von der Antwortlänge. */
export function fuzzyTolerance(len: number): number {
  if (len <= 4) return 0;
  if (len <= 8) return 1;
  if (len <= 14) return 2;
  return 3;
}

/** Alle Sollantworten einer Karte (Hauptantwort + Alternativen). */
function targets(card: Card): string[] {
  return [card.answer, ...card.accept].filter((t) => t.length > 0);
}

/**
 * Prüft eine getippte Antwort gegen die Karte.
 * Gibt zusätzlich Distanz & nearMiss zurück, damit die UI Tippfehler
 * kulant behandeln kann.
 */
export function evaluateAnswer(input: string, card: Card): MatchResult {
  const cs = card.caseSensitive;

  // keywords: alle geforderten Begriffe müssen (normalisiert) vorkommen.
  if (card.match === "keywords" && card.keywords.length > 0) {
    const hay = normalizeAnswer(input, cs);
    const missing = card.keywords.filter(
      (k) => !hay.includes(normalizeAnswer(k, cs)),
    );
    return {
      correct: missing.length === 0,
      distance: missing.length,
      nearMiss: missing.length === 1 && card.keywords.length > 1,
      matched: card.keywords.join(" + "),
    };
  }

  const list = targets(card);

  // exact: zeichengenau (Standard case-sensitive), Whitespace aber getrimmt.
  if (card.match === "exact") {
    const inRaw = input.normalize("NFC").trim();
    let best = list[0] ?? card.answer;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const t of list) {
      const tRaw = t.normalize("NFC").trim();
      const eq = cs ? inRaw === tRaw : inRaw.toLocaleLowerCase("de") === tRaw.toLocaleLowerCase("de");
      const d = eq ? 0 : levenshtein(inRaw, tRaw);
      if (d < bestDist) {
        bestDist = d;
        best = t;
      }
      if (eq) return { correct: true, distance: 0, nearMiss: false, matched: t };
    }
    return { correct: false, distance: bestDist, nearMiss: bestDist <= 1, matched: best };
  }

  // normalized / fuzzy: normalisierter Vergleich, optional mit Toleranz.
  const inNorm = normalizeAnswer(input, cs);
  let best = list[0] ?? card.answer;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const t of list) {
    const tNorm = normalizeAnswer(t, cs);
    const d = levenshtein(inNorm, tNorm);
    if (d < bestDist) {
      bestDist = d;
      best = t;
    }
  }

  const tol = card.match === "fuzzy" ? fuzzyTolerance(best.length) : 0;
  const correct = bestDist <= tol;
  // nearMiss: nicht korrekt, aber sehr knapp daneben -> als Vertipper wertbar.
  const nearMiss = !correct && bestDist <= Math.max(1, fuzzyTolerance(best.length));
  return { correct, distance: bestDist, nearMiss, matched: best };
}

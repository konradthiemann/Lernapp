// Validiert alle Decks unter public/decks gegen die App-Regeln.
// Aufruf: node scripts/validate-decks.mjs
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const decksDir = join(root, "public", "decks");
const MATCH = new Set(["exact", "normalized", "fuzzy", "keywords"]);

let errors = 0;
let warnings = 0;
const err = (m) => {
  errors++;
  console.error("  ✗ " + m);
};
const warn = (m) => {
  warnings++;
  console.warn("  ⚠ " + m);
};

const index = JSON.parse(readFileSync(join(decksDir, "index.json"), "utf8"));
if (!Array.isArray(index.decks)) {
  console.error("index.json: 'decks' fehlt/ist kein Array");
  process.exit(1);
}

let totalCards = 0;
for (const entry of index.decks) {
  console.log(`\n▶ ${entry.id} (${entry.file})`);
  let deck;
  try {
    deck = JSON.parse(readFileSync(join(decksDir, entry.file), "utf8"));
  } catch (e) {
    err(`JSON nicht lesbar: ${e.message}`);
    continue;
  }

  if (!/^[a-z0-9-]+$/.test(deck.id ?? "")) err(`deck.id ungültig: "${deck.id}"`);
  if (deck.id !== entry.id) err(`id ≠ index (${deck.id} vs ${entry.id})`);
  if (typeof deck.name !== "string" || !deck.name) err("deck.name fehlt");
  if (!Array.isArray(deck.cards) || deck.cards.length === 0) {
    err("keine Karten");
    continue;
  }

  const ids = new Set();
  deck.cards.forEach((c, i) => {
    const where = `Karte ${i + 1}${c.id ? ` (${c.id})` : ""}`;
    if (typeof c.prompt !== "string" || !c.prompt.trim())
      err(`${where}: prompt fehlt`);
    const hasAnswer = typeof c.answer === "string" && c.answer.trim();
    const hasKeywords = Array.isArray(c.keywords) && c.keywords.length;
    if (!hasAnswer && !hasKeywords)
      err(`${where}: braucht 'answer' oder 'keywords'`);
    if (c.match && !MATCH.has(c.match)) err(`${where}: match "${c.match}" unbekannt`);
    if (c.match === "keywords" && (!Array.isArray(c.keywords) || !c.keywords.length))
      err(`${where}: match=keywords ohne keywords`);
    if (c.id) {
      if (ids.has(c.id)) err(`${where}: doppelte id`);
      ids.add(c.id);
    }
    // Tippbarkeit: Antworten sollten kurz sein
    if (typeof c.answer === "string" && c.answer.length > 42 && c.match !== "keywords")
      warn(`${where}: answer sehr lang (${c.answer.length}): "${c.answer.slice(0, 50)}…"`);
  });

  totalCards += deck.cards.length;
  console.log(`  ✓ ${deck.cards.length} Karten`);
}

console.log(
  `\n${errors === 0 ? "✅" : "❌"} ${index.decks.length} Decks, ${totalCards} Karten · ${errors} Fehler, ${warnings} Warnungen`,
);
process.exit(errors === 0 ? 0 : 1);

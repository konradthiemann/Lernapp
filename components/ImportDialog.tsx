"use client";

import { useState } from "react";
import { useLearning } from "@/lib/store";

const EXAMPLE = `{
  "id": "mein-deck",
  "name": "Mein Deck",
  "description": "Kurzbeschreibung",
  "defaultMatch": "normalized",
  "cards": [
    {
      "prompt": "Hauptstadt von Frankreich?",
      "answer": "Paris",
      "accept": ["paris"],
      "explanation": "Paris ist die Hauptstadt Frankreichs."
    },
    {
      "prompt": "JS-Schlüsselwort für eine Konstante?",
      "answer": "const",
      "match": "exact"
    }
  ]
}`;

export function ImportDialog({ onClose }: { onClose: () => void }) {
  const { importDeck } = useLearning();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const doImport = () => {
    setError(null);
    setOk(null);
    try {
      const deck = importDeck(text);
      setOk(`„${deck.name}" mit ${deck.cards.length} Karten importiert.`);
      setText("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ungültiges JSON.");
    }
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setText(await file.text());
    setError(null);
    setOk(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl border border-border bg-surface p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Lerninhalte importieren (JSON)</h2>
          <button onClick={onClose} className="text-muted hover:text-text">
            ✕
          </button>
        </div>
        <p className="mt-2 text-sm text-sub">
          Füge ein Deck als JSON ein oder lade eine <code>.json</code>-Datei.
          Vorhandene Decks mit gleicher <code>id</code> werden überschrieben.
        </p>

        <div className="mt-4 flex items-center gap-3">
          <label className="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-surface2">
            Datei wählen
            <input
              type="file"
              accept="application/json,.json"
              onChange={onFile}
              className="hidden"
            />
          </label>
          <button
            onClick={() => setText(EXAMPLE)}
            className="text-sm text-muted underline hover:text-sub"
          >
            Beispiel einfügen
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          placeholder={EXAMPLE}
          className="mt-3 h-64 w-full rounded-lg border border-border bg-bg p-3 font-mono text-xs text-text outline-none focus:border-accent"
        />

        {error && <div className="mt-3 text-sm text-error">⚠ {error}</div>}
        {ok && <div className="mt-3 text-sm text-correct">✓ {ok}</div>}

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface2"
          >
            Schließen
          </button>
          <button
            onClick={doImport}
            disabled={!text.trim()}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-bg hover:brightness-110 disabled:opacity-40"
          >
            Importieren
          </button>
        </div>
      </div>
    </div>
  );
}

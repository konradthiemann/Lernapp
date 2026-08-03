"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { evaluateAnswer } from "@/lib/matching";
import type { Settings } from "@/lib/storage";
import type { Card, MatchResult } from "@/lib/types";
import { clsx } from "clsx";

export interface TypingResult {
  input: string;
  result: MatchResult;
  typos: number;
  wpm: number;
  ms: number;
  /** true, wenn der Nutzer aufgegeben und die Antwort angezeigt hat. */
  gaveUp: boolean;
}

function eq(a: string | undefined, b: string | undefined, cs: boolean): boolean {
  if (a === undefined || b === undefined) return false;
  return cs ? a === b : a.toLocaleLowerCase("de") === b.toLocaleLowerCase("de");
}

function Caret() {
  return <span className="caret h-[1.2em]" aria-hidden />;
}

export function TypingTrainer({
  card,
  settings,
  onComplete,
}: {
  card: Card;
  settings: Settings;
  onComplete: (r: TypingResult) => void;
}) {
  const [typed, setTyped] = useState("");
  const [typos, setTypos] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [focused, setFocused] = useState(true);
  const startRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isKeywords = card.match === "keywords";

  const focus = useCallback(() => inputRef.current?.focus(), []);
  useEffect(() => {
    focus();
  }, [focus]);

  const submitWith = useCallback(
    (value: string, gaveUp = false) => {
      const result: MatchResult = evaluateAnswer(value, card);
      const ms = startRef.current ? Date.now() - startRef.current : 0;
      const wpm =
        ms > 0 ? Math.round(value.length / 5 / (ms / 60000)) : 0;
      onComplete({ input: value, result, typos, wpm, ms, gaveUp });
    },
    [card, onComplete, typos],
  );

  const fullyCorrect = useCallback(
    (s: string) => {
      if (s.length !== card.answer.length) return false;
      for (let i = 0; i < s.length; i++) {
        if (!eq(s[i], card.answer[i], card.caseSensitive)) return false;
      }
      return true;
    },
    [card.answer, card.caseSensitive],
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key;

      if (key === "Enter") {
        e.preventDefault();
        submitWith(typed);
        return;
      }
      if (key === "Backspace") {
        e.preventDefault();
        setTyped((t) => t.slice(0, -1));
        return;
      }
      if (key === "Escape") {
        // Aufgeben: richtige Antwort anzeigen (wird als nicht gewusst gewertet)
        e.preventDefault();
        submitWith(typed, true);
        return;
      }
      if (key.length !== 1) return; // Pfeile, Shift etc. ignorieren

      e.preventDefault();
      if (startRef.current === null) startRef.current = Date.now();

      const i = typed.length;
      const correct = isKeywords
        ? true
        : eq(key, card.answer[i], card.caseSensitive);

      if (!correct) {
        setTypos((n) => n + 1);
        setShakeKey((k) => k + 1);
        if (settings.strictMode && !isKeywords) return; // blockieren
      }

      const next = typed + key;
      setTyped(next);

      if (
        settings.autoAdvance &&
        !isKeywords &&
        next.length >= card.answer.length &&
        fullyCorrect(next)
      ) {
        submitWith(next);
      }
    },
    [
      typed,
      isKeywords,
      card.answer,
      card.caseSensitive,
      settings.strictMode,
      settings.autoAdvance,
      submitWith,
      fullyCorrect,
    ],
  );

  // Zeichen-Zellen (Monkeytype-Stil): getippte Zeichen grün/rot, noch nicht
  // getippte als maskiertes Gerüst (·) — die Sollantwort bleibt verborgen.
  const caretPos = typed.length;
  const len = Math.max(card.answer.length, typed.length);
  const cells: { display: string; state: "correct" | "error" | "pending" }[] =
    [];
  if (!isKeywords) {
    for (let i = 0; i < len; i++) {
      const t = typed[i];
      const exp = card.answer[i];
      if (t !== undefined) {
        cells.push({
          display: t === " " ? " " : t,
          state: eq(t, exp, card.caseSensitive) ? "correct" : "error",
        });
      } else {
        cells.push({
          display: settings.showSkeleton
            ? exp === " "
              ? " "
              : "·"
            : " ",
          state: "pending",
        });
      }
    }
  }

  return (
    <div
      onClick={focus}
      className={clsx(
        "-mx-3 cursor-text select-none rounded-xl px-3 py-3 transition",
        focused
          ? "bg-surface/30 ring-2 ring-accent/40"
          : "ring-2 ring-transparent",
      )}
    >
      <input
        ref={inputRef}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        value={typed}
        onChange={() => {}}
        inputMode="text"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Antwort tippen"
        className="absolute h-px w-px opacity-0"
      />

      {isKeywords ? (
        <div className="font-mono text-3xl leading-relaxed tracking-tight">
          <span>{typed.length ? typed : " "}</span>
          {focused && <Caret />}
        </div>
      ) : (
        <div
          key={shakeKey}
          className={clsx(
            "flex flex-wrap items-end gap-y-2 font-mono text-3xl leading-relaxed tracking-tight md:text-4xl",
            shakeKey > 0 && "shake",
          )}
        >
          {cells.map((c, i) => (
            <span key={i} className="relative inline-flex">
              {focused && i === caretPos && <Caret />}
              <span
                className={clsx(
                  c.state === "correct" && "text-correct",
                  c.state === "error" && "text-error underline decoration-error",
                  c.state === "pending" && "text-pending",
                )}
              >
                {c.display}
              </span>
            </span>
          ))}
          {focused && caretPos >= cells.length && <Caret />}
        </div>
      )}

      {!focused && (
        <div className="mt-4 text-sm text-accent">
          ⏸ Eingabe pausiert – klicke, um weiterzutippen
        </div>
      )}

      <div className="mt-6 flex items-center gap-4 text-sm text-muted">
        <span>
          <kbd className="rounded bg-surface2 px-1.5 py-0.5 text-xs">Enter</kbd>{" "}
          prüfen
        </span>
        <span>
          <kbd className="rounded bg-surface2 px-1.5 py-0.5 text-xs">⌫</kbd>{" "}
          löschen
        </span>
        {isKeywords && <span className="text-sub">Stichwörter tippen (Reihenfolge egal)</span>}
        {typos > 0 && <span className="text-error">{typos} Vertipper</span>}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          submitWith(typed, true);
        }}
        className="mt-4 block text-sm text-muted underline hover:text-sub"
      >
        Weiß nicht – Antwort zeigen{" "}
        <kbd className="rounded bg-surface2 px-1.5 py-0.5 text-xs">Esc</kbd>
      </button>
    </div>
  );
}

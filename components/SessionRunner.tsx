"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { clsx } from "clsx";
import { TypingTrainer, type TypingResult } from "./TypingTrainer";
import { useLearning } from "@/lib/store";
import { buildQueue } from "@/lib/session";
import { newCardState, previewCard, scheduleCard } from "@/lib/scheduler";
import type { Card, Deck, Grade } from "@/lib/types";

type Phase = "typing" | "feedback" | "done";

const GRADE_KEYS: Record<string, Grade> = {
  "1": "again",
  "2": "hard",
  "3": "good",
  "4": "easy",
};

export function SessionRunner({ deck }: { deck: Deck }) {
  const { deckStates, settings, rate } = useLearning();

  const initial = useMemo(
    () => buildQueue(deck, deckStates(deck.id), settings),
    // nur einmal beim Mount bauen
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [queue, setQueue] = useState<Card[]>(initial.queue);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>(
    initial.queue.length ? "typing" : "done",
  );
  const [last, setLast] = useState<TypingResult | null>(null);
  const [markedKnown, setMarkedKnown] = useState(false);

  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wpmSum, setWpmSum] = useState(0);
  const [wpmN, setWpmN] = useState(0);

  const current = queue[index];
  const prevState = useMemo(
    () =>
      current
        ? deckStates(deck.id)[current.id] ?? newCardState()
        : newCardState(),
    // prevState soll pro Karte stabil sein
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [current?.id],
  );
  const previews = useMemo(
    () => previewCard(prevState, settings),
    [prevState, settings],
  );

  const onComplete = useCallback((r: TypingResult) => {
    setLast(r);
    setMarkedKnown(false);
    setPhase("feedback");
  }, []);

  const doGrade = useCallback(
    (grade: Grade) => {
      if (!current || !last) return;
      const effectiveCorrect =
        !last.gaveUp && (last.result.correct || markedKnown);
      rate(current, grade, {
        correct: effectiveCorrect,
        typos: last.typos,
        wpm: last.wpm,
        ms: last.ms,
      });

      setAnswered((n) => n + 1);
      if (effectiveCorrect) setCorrectCount((n) => n + 1);
      if (last.wpm > 0) {
        setWpmSum((s) => s + last.wpm);
        setWpmN((n) => n + 1);
      }

      const requeue = scheduleCard(prevState, grade, settings).requeue;
      const nextQueue = requeue ? [...queue, current] : queue;
      const nextIndex = index + 1;

      setQueue(nextQueue);
      setLast(null);
      if (nextIndex >= nextQueue.length) {
        setPhase("done");
      } else {
        setIndex(nextIndex);
        setPhase("typing");
      }
    },
    [current, last, markedKnown, rate, prevState, queue, index, settings],
  );

  // Tastatur im Feedback: 1–4 = Bewertung, Enter = Vorschlag.
  const suggested: Grade =
    !last?.gaveUp && (last?.result.correct || markedKnown) ? "good" : "again";
  useEffect(() => {
    if (phase !== "feedback") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Enter") {
        e.preventDefault();
        doGrade(suggested);
      } else if (GRADE_KEYS[e.key]) {
        e.preventDefault();
        doGrade(GRADE_KEYS[e.key]!);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, doGrade, suggested]);

  const remaining = queue.length - index;

  if (phase === "done") {
    const acc = answered ? Math.round((correctCount / answered) * 100) : 0;
    const avgWpm = wpmN ? Math.round(wpmSum / wpmN) : 0;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-8 text-center">
        <div className="text-5xl">🎉</div>
        <h2 className="mt-4 text-2xl font-semibold">Session geschafft</h2>
        <p className="mt-1 text-sub">{deck.name}</p>
        <div className="mt-6 grid grid-cols-3 gap-4">
          <Stat label="Karten" value={String(answered)} />
          <Stat label="Genauigkeit" value={`${acc}%`} />
          <Stat label="Ø Tempo" value={`${avgWpm} WpM`} />
        </div>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href={`/lernen/${deck.id}`}
            onClick={() => location.reload()}
            className="rounded-lg bg-accent px-4 py-2 font-medium text-bg hover:brightness-110"
          >
            Weiter lernen
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-border px-4 py-2 hover:bg-surface2"
          >
            Zur Übersicht
          </Link>
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="mx-auto max-w-3xl">
      {/* Kopfzeile */}
      <div className="mb-8 flex items-center justify-between text-sm text-muted">
        <Link href="/" className="hover:text-text">
          ← {deck.name}
        </Link>
        <div className="flex items-center gap-4">
          {prevState.learning || !deckStates(deck.id)[current.id] ? (
            <span className="rounded-full bg-surface2 px-2 py-0.5 text-accent">
              neu / lernen
            </span>
          ) : null}
          <span>noch {remaining}</span>
        </div>
      </div>

      {/* Frage */}
      <div className="mb-2 text-xs uppercase tracking-widest text-muted">
        Frage
      </div>
      <h1 className="mb-8 text-xl font-medium text-text md:text-2xl">
        {current.prompt}
      </h1>

      {phase === "typing" && (
        <>
          <TypingTrainer
            key={`${current.id}-${index}`}
            card={current}
            settings={settings}
            onComplete={onComplete}
          />
          {current.hint && <HintReveal hint={current.hint} />}
        </>
      )}

      {phase === "feedback" && last && (
        <Feedback
          card={current}
          last={last}
          markedKnown={markedKnown}
          onMarkKnown={() => setMarkedKnown(true)}
          previews={previews}
          suggested={suggested}
          onGrade={doGrade}
        />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface2 p-4">
      <div className="text-2xl font-semibold text-text">{value}</div>
      <div className="mt-1 text-xs text-muted">{label}</div>
    </div>
  );
}

function HintReveal({ hint }: { hint: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mt-6 text-sm">
      {show ? (
        <span className="text-sub">💡 {hint}</span>
      ) : (
        <button
          onClick={() => setShow(true)}
          onMouseDown={(e) => e.preventDefault()}
          className="text-muted underline hover:text-sub"
        >
          Tipp anzeigen
        </button>
      )}
    </div>
  );
}

function Feedback({
  card,
  last,
  markedKnown,
  onMarkKnown,
  previews,
  suggested,
  onGrade,
}: {
  card: Card;
  last: TypingResult;
  markedKnown: boolean;
  onMarkKnown: () => void;
  previews: Record<Grade, string>;
  suggested: Grade;
  onGrade: (g: Grade) => void;
}) {
  const correct = !last.gaveUp && (last.result.correct || markedKnown);
  const nearMiss =
    !last.gaveUp && !last.result.correct && last.result.nearMiss;

  return (
    <div>
      <div
        className={clsx(
          "rounded-xl border p-5",
          correct
            ? "border-correct/40 bg-correct/10"
            : last.gaveUp
              ? "border-border bg-surface2/50"
              : nearMiss
                ? "border-accent/40 bg-accent/10"
                : "border-error/40 bg-error/10",
        )}
      >
        <div
          className={clsx(
            "text-sm font-semibold",
            correct
              ? "text-correct"
              : last.gaveUp
                ? "text-sub"
                : nearMiss
                  ? "text-accent"
                  : "text-error",
          )}
        >
          {correct
            ? "✓ Richtig"
            : last.gaveUp
              ? "→ Antwort angezeigt"
              : nearMiss
                ? "≈ Fast — nur ein kleiner Vertipper"
                : "✗ Nicht korrekt"}
        </div>

        {!correct && (
          <div className="mt-3 text-xs uppercase tracking-widest text-muted">
            Richtige Antwort
          </div>
        )}
        <div
          className={clsx(
            "font-mono text-2xl text-text",
            correct ? "mt-3" : "mt-1",
          )}
        >
          {card.answer}
        </div>

        {!correct && last.input.trim() !== "" && (
          <div className="mt-1 font-mono text-sm text-muted">
            deine Eingabe: <span className="text-error">{last.input}</span>
          </div>
        )}

        {card.explanation && (
          <p className="mt-4 text-sm text-sub">{card.explanation}</p>
        )}
        {card.source && (
          <a
            href={card.source}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-xs text-muted underline hover:text-sub"
          >
            Quelle
          </a>
        )}
      </div>

      {nearMiss && !markedKnown && (
        <button
          onClick={onMarkKnown}
          className="mt-4 text-sm text-accent underline hover:brightness-110"
        >
          Als gewusst werten (Tippfehler zählt nicht)
        </button>
      )}

      <div className="mt-4 text-xs text-muted">
        Wie gut wusstest du es? (bewertet dein Gedächtnis, nicht das Tippen)
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2">
        <GradeButton
          grade="again"
          label="Nochmal"
          hint="1"
          preview={previews.again}
          color="error"
          suggested={suggested === "again"}
          onClick={onGrade}
        />
        <GradeButton
          grade="hard"
          label="Schwer"
          hint="2"
          preview={previews.hard}
          color="accent"
          suggested={suggested === "hard"}
          onClick={onGrade}
        />
        <GradeButton
          grade="good"
          label="Gut"
          hint="3"
          preview={previews.good}
          color="correct"
          suggested={suggested === "good"}
          onClick={onGrade}
        />
        <GradeButton
          grade="easy"
          label="Leicht"
          hint="4"
          preview={previews.easy}
          color="sub"
          suggested={suggested === "easy"}
          onClick={onGrade}
        />
      </div>
      <div className="mt-3 text-center text-xs text-muted">
        <kbd className="rounded bg-surface2 px-1.5 py-0.5">Enter</kbd> für
        Vorschlag · Tasten 1–4
      </div>
    </div>
  );
}

function GradeButton({
  grade,
  label,
  hint,
  preview,
  color,
  suggested,
  onClick,
}: {
  grade: Grade;
  label: string;
  hint: string;
  preview: string;
  color: "error" | "accent" | "correct" | "sub";
  suggested: boolean;
  onClick: (g: Grade) => void;
}) {
  const colorCls = {
    error: "hover:border-error/60 hover:text-error",
    accent: "hover:border-accent/60 hover:text-accent",
    correct: "hover:border-correct/60 hover:text-correct",
    sub: "hover:border-sub/60 hover:text-sub",
  }[color];
  return (
    <button
      onClick={() => onClick(grade)}
      className={clsx(
        "flex flex-col items-center rounded-lg border bg-surface px-2 py-3 transition",
        colorCls,
        suggested ? "border-text/40 ring-1 ring-text/20" : "border-border",
      )}
    >
      <span className="text-sm font-medium">{label}</span>
      <span className="mt-1 text-xs text-muted">{preview}</span>
      <span className="mt-1 text-[10px] text-pending">Taste {hint}</span>
    </button>
  );
}

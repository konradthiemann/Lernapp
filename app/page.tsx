"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DeckCard } from "@/components/DeckCard";
import { ImportDialog } from "@/components/ImportDialog";
import { StatsBar } from "@/components/StatsBar";
import { useLearning } from "@/lib/store";
import type { Deck } from "@/lib/types";

const GROUP_ORDER = ["IServ", "MDM-Fachwissen", "Eigene Decks", "Weitere"];

export default function Home() {
  const { loaded, decks } = useLearning();
  const [importing, setImporting] = useState(false);

  const groups = useMemo(() => {
    const g: Record<string, Deck[]> = {};
    for (const d of decks) {
      const key = d.imported ? "Eigene Decks" : d.category || "Weitere";
      (g[key] ??= []).push(d);
    }
    return g;
  }, [decks]);

  const groupKeys = Object.keys(groups).sort((a, b) => {
    const ia = GROUP_ORDER.indexOf(a);
    const ib = GROUP_ORDER.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Lernen durch <span className="text-accent">Tippen</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sub">
          Karteikarten trifft 10-Finger-Schreiben: Du rufst jede Antwort aktiv
          ab und tippst sie aus. Das kombiniert{" "}
          <Link href="/wissenschaft" className="text-accent underline">
            zwei belegte Lerneffekte
          </Link>{" "}
          — aktives Abrufen und Selbst-Erzeugen — mit Spaced Repetition.
        </p>
        <div className="mt-6">
          <StatsBar />
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Decks</h2>
          <button
            onClick={() => setImporting(true)}
            className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-surface2"
          >
            ＋ Deck importieren
          </button>
        </div>

        {!loaded ? (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center text-muted">
            Lädt …
          </div>
        ) : decks.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center text-muted">
            Noch keine Decks. Importiere eines als JSON.
          </div>
        ) : (
          <div className="space-y-8">
            {groupKeys.map((key) => (
              <div key={key}>
                <div className="mb-3 text-xs font-medium uppercase tracking-widest text-muted">
                  {key}
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {groups[key]!.map((d) => (
                    <DeckCard key={d.id} deck={d} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {importing && <ImportDialog onClose={() => setImporting(false)} />}
    </div>
  );
}

"use client";

import Link from "next/link";
import { SessionRunner } from "@/components/SessionRunner";
import { useLearning } from "@/lib/store";

export default function LernenPage({
  params,
}: {
  params: { deckId: string };
}) {
  const { loaded, decks } = useLearning();

  if (!loaded) {
    return <div className="py-20 text-center text-muted">Lädt …</div>;
  }

  const deck = decks.find((d) => d.id === params.deckId);
  if (!deck) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted">Deck nicht gefunden.</p>
        <Link href="/" className="mt-4 inline-block text-accent underline">
          Zur Übersicht
        </Link>
      </div>
    );
  }

  return <SessionRunner key={deck.id} deck={deck} />;
}

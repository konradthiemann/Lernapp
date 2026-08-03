import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wissenschaft — Tippkartei",
};

function Card({
  tone,
  title,
  children,
}: {
  tone: "good" | "warn";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rounded-xl border p-5 ${
        tone === "good"
          ? "border-correct/30 bg-correct/5"
          : "border-accent/30 bg-accent/5"
      }`}
    >
      <h3 className="font-semibold text-text">{title}</h3>
      <div className="mt-2 space-y-2 text-sm text-sub">{children}</div>
    </div>
  );
}

export default function WissenschaftPage() {
  return (
    <article className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold">Was wirklich beim Lernen hilft</h1>
        <p className="mt-2 max-w-2xl text-sub">
          Diese App ist bewusst auf die <em>belegten</em> Lernmechanismen gebaut –
          und vermeidet populärwissenschaftliche Übertreibung. Kurz: Der Vorteil
          des Tippens liegt nicht in der Handmotorik, sondern darin, dass du die
          Antwort <strong>aktiv abrufst und selbst erzeugst</strong>.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-sm font-medium uppercase tracking-widest text-muted">
          Gut belegt — darauf baut die App
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card tone="good" title="Aktiver Abruf (Testing Effect)">
            <p>
              Sich aktiv zu erinnern schlägt Wiederlesen deutlich (Meta-Analyse
              g ≈ 0,61). Darum zeigt die App nur die Frage – die Antwort ist
              verborgen, bis du sie getippt hast.
            </p>
          </Card>
          <Card tone="good" title="Generation-Effekt">
            <p>
              Selbst erzeugte Antworten bleiben besser haften als gelesene. Das
              Tippen der Antwort <em>ist</em> dieses Erzeugen – der eigentliche,
              belegte Grund für die Tipp-Mechanik.
            </p>
          </Card>
          <Card tone="good" title="Spaced Repetition">
            <p>
              Verteiltes Wiederholen schlägt Cramming. Die App plant jede Karte
              mit einem SM-2-Algorithmus (wie Anki) und zeigt sie genau dann,
              wenn du sie zu vergessen drohst.
            </p>
          </Card>
          <Card tone="good" title="Desirable Difficulties">
            <p>
              Etwas Anstrengung beim Abruf fördert das Langzeitgedächtnis – aber
              nur <em>lernrelevante</em> Schwierigkeit. Künstliche Reibung (z. B.
              Blockieren bei Vertippern) bringt nichts und ist darum optional.
            </p>
          </Card>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-medium uppercase tracking-widest text-muted">
          Überschätzt — bewusst nicht als Verkaufsargument
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card tone="warn" title="Mythos: Handschrift = mehr Gehirn">
            <p>
              EEG-Studien (van der Meer) zeigen mehr Hirn-Konnektivität beim
              Handschreiben – aber sie messen <em>kein</em> tatsächliches Lernen.
              Der Sprung zu „besseres Lernen" ist nicht gedeckt.
            </p>
          </Card>
          <Card tone="warn" title="Mythos: Tippen ist oberflächlich">
            <p>
              Die berühmte Laptop-Studie (Mueller &amp; Oppenheimer 2014) ließ
              sich in Replikationen (Morehead 2019, Urry 2021) nicht robust
              bestätigen. Entscheidend ist die kognitive Aktivität, nicht das
              Eingabegerät.
            </p>
          </Card>
          <Card tone="warn" title="Muscle Memory fürs Vokabellernen">
            <p>
              Tippen wird zur Routine (prozedurales Gedächtnis) – das hilft dem
              Tippen, aber es gibt keinen Beleg, dass die Fingerbewegung den
              <em> Inhalt</em> besser verankert.
            </p>
          </Card>
          <Card tone="warn" title="Handschrift-Modus">
            <p>
              Für kurze Vokabel-Antworten kein belegter Vorteil. Sinnvoll v. a.
              bei Schriftzeichen/Formeln, wo die <em>Form</em> das Lernziel ist –
              deshalb hier (noch) kein Kern-Feature.
            </p>
          </Card>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium uppercase tracking-widest text-muted">
          So setzt die App das um
        </h2>
        <ul className="list-inside list-disc space-y-1 text-sm text-sub">
          <li>Frage sichtbar, Antwort verborgen → erzwingt aktiven Abruf.</li>
          <li>Antwort tippen statt „Karte umdrehen" → Generation-Effekt.</li>
          <li>SM-2-Terminplanung mit „Nochmal / Schwer / Gut / Leicht".</li>
          <li>
            Tippfehler ≠ Wissensfehler: Fuzzy-Matching und „als gewusst werten"
            verhindern, dass ein Vertipper deine Wiederholung verfälscht.
          </li>
          <li>
            Bewertung misst dein <em>Gedächtnis</em>, nie deine Tippgeschwindigkeit.
          </li>
          <li>Themen werden gemischt (Interleaving) statt stur blockweise.</li>
        </ul>
      </section>

      <section className="space-y-2 border-t border-border pt-6 text-xs text-muted">
        <h2 className="font-medium text-sub">Quellen (Auswahl)</h2>
        <p>
          Roediger &amp; Karpicke 2006; Adesope et al. 2017 (Testing Effect) ·
          Slamecka &amp; Graf 1978 (Generation Effect) · Cepeda et al. 2006
          (Spacing) · Bjork 1994 (Desirable Difficulties) · van der Weel &amp;
          van der Meer 2024 + Kommentar Pinet &amp; Longcamp 2025 · Mueller &amp;
          Oppenheimer 2014; Morehead et al. 2019; Urry et al. 2021 · FSRS/SM-2
          (Anki). Ausführliche Belege: <code>docs/lernwissenschaft.md</code>.
        </p>
      </section>
    </article>
  );
}

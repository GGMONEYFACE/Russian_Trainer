import Link from "next/link";
import { EndingChart } from "@/components/EndingChart";
import level1 from "@/data/level1.json";
import type { Level1Data } from "@/lib/types";

const data = level1 as Level1Data;

export const metadata = {
  title: "How agreement works",
  description: "Nominative adjective endings and the spelling rules that change ы to и and unstressed о to е.",
};

export default function LearnPage() {
  return (
    <div className="shell">
      <header className="page-hero">
        <h1>Level 1 · How agreement works</h1>
        <p>
          In Russian, an adjective must match its noun in gender and number. In
          the nominative (dictionary / subject form), that means swapping the
          adjective ending.
        </p>
      </header>

      <section className="section" style={{ paddingTop: 0 }}>
        <EndingChart data={data} />
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <h2 className="section__title">Remember these moves</h2>
        <ul className="rule-list">
          <li>
            Adjectives agreeing with a <strong>masculine</strong> noun take{" "}
            <em>-ый / -ой / -ий</em> — красный кошелёк, синий карандаш.
          </li>
          <li>
            Adjectives agreeing with a <strong>feminine</strong> noun take{" "}
            <em>-ая / -яя</em> — красная тетрадь, синяя ручка.
          </li>
          <li>
            Adjectives agreeing with a <strong>neuter</strong> noun take{" "}
            <em>-ое / -ее</em> — белое окно, синее небо. After ж, ш, ч, щ, or ц,
            an unstressed о is written е: хорошее, хорошего. A stressed о stays:
            большое, большого.
          </li>
          <li>
            Adjectives in the <strong>plural</strong> take <em>-ые / -ие</em> no
            matter the noun&apos;s gender — новые наушники, русские романы. After
            г, к, х, ж, ш, ч, or щ write <em>и</em>, not <em>ы</em> (хорошие, not
            хорошые).
          </li>
        </ul>
        <div className="cta-row" style={{ marginTop: "1.75rem" }}>
          <Link href="/practice/gender" className="btn btn--primary">
            Practice these endings
          </Link>
          <Link href="/reference" className="btn btn--ghost-dark">
            Browse the Resources charts
          </Link>
          <Link href="/practice/genitive" className="btn btn--ghost-dark">
            Genitive with quantities
          </Link>
        </div>
      </section>
    </div>
  );
}

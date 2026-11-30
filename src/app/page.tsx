import Link from "next/link";
import { HeroMicroDrill } from "@/components/HeroMicroDrill";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero__bg" aria-hidden />
        <div className="hero__content">
          <p className="hero__brand">Русский Trainer</p>
          <h1 className="hero__title">
            Grammar drills for endings: gender, cases, and genitive quantities.
          </h1>
          <p className="hero__lede">
            Vocab apps are everywhere. This lab focuses on endings: how adjectives
            match nouns, how the six cases decline, and how quantity words change
            the phrase.
          </p>
          <HeroMicroDrill />
          <p className="hero__account">
            Sign in to save misses, keep progress, and sync them across devices.
          </p>
          <div className="cta-row">
            <Link href="/practice/gender" className="btn btn--primary">
              Start Level 1 practice
            </Link>
            <Link href="/learn" className="btn btn--ghost">
              Review the endings
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <p className="section__eyebrow">Roadmap</p>
          <h2 className="section__title">Zero to hero, one pattern at a time</h2>
          <p className="section__lede">
            Word sets follow Beginner&apos;s Russian (Kudyma, Miller, Kagan):
            colors and objects, nationality and interests, family, appearance,
            character, and daily free time. The drills practice the grammar move.
          </p>
          <div className="path-list">
            <Link href="/practice/gender" className="path-item path-item--active">
              <span className="path-item__tag">Live now</span>
              <h3>Level 1 · Gender agreement</h3>
              <p>
                Nominative adjective endings for masculine, feminine, neuter, and
                plural.
              </p>
            </Link>
            <Link href="/practice/case-endings" className="path-item path-item--active">
              <span className="path-item__tag">Live now</span>
              <h3>Case endings</h3>
              <p>All six cases, with declension class, animacy, and a plural row.</p>
            </Link>
            <Link href="/practice/genitive" className="path-item path-item--active">
              <span className="path-item__tag">Live now</span>
              <h3>Genitive · Quantity phrases</h3>
              <p>
                Practice 1, 2–4, 5+, много, and нет with full adjective–noun phrases.
              </p>
            </Link>
            <article className="path-item">
              <span className="path-item__tag">Next</span>
              <h3>Level 2 · Accusative and dative in context</h3>
              <p>
                Accusative and dative with the same adjective–noun pairs, plus when
                to reach for each case. Genitive quantity phrases are already live.
              </p>
            </article>
            <article className="path-item">
              <span className="path-item__tag">Later</span>
              <h3>Verbs · Conjugation</h3>
              <p>
                Present-tense person endings first, then aspect and harder patterns
                once nouns feel automatic.
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

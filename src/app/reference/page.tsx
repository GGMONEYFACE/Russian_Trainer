import Link from "next/link";
import level1 from "@/data/level1.json";
import { cases, caseOrder, genders } from "@/data/caseEndings";
import {
  genitiveEndingCharts,
  genitivePluralColumns,
  genitivePluralNotes,
  pluraliaTantumNote,
  quantityRules,
} from "@/data/genitiveQuantities";
import type { Gender, Level1Data, NominativeForm } from "@/lib/types";

const data = level1 as Level1Data;

export const metadata = {
  title: "Resources",
  description: "Adjective phrase tables, six-case endings, and genitive quantity charts.",
};
const cols: Gender[] = ["masculine", "feminine", "neuter", "plural"];

function phrasesFor(
  group: Level1Data["sets"][number]["nominative"][number],
  gender: Gender,
): NonNullable<NominativeForm>[] {
  const primary = group.forms[gender];
  return [...(primary ? [primary] : []), ...(group.also?.[gender] ?? [])];
}

export default function ReferencePage() {
  return (
    <div className="shell">
      <header className="page-hero">
        <h1>Resources · Charts &amp; endings</h1>
        <p>
          Phrase tables from Beginner&apos;s Russian (Kudyma, Miller, Kagan), plus
          how quantity words pick nominative or genitive. Use these while drilling,
          or skim before a quiz.
        </p>
      </header>

      {data.sets.map((set) => (
        <section key={set.id} className="reference-block">
          <h2>{set.title}</h2>
          <div className="table-scroll">
            <table className="adj-table">
              <thead>
                <tr>
                  <th>Adjective</th>
                  {cols.map((g) => (
                    <th key={g}>{data.genderLabels[g].en}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {set.nominative.map((group, index) => (
                  <tr key={`${set.id}-${index}-${group.lemma}`}>
                    <td className="lemma">
                      {group.lemma}
                      <div className="muted">{group.english}</div>
                    </td>
                    {cols.map((g) => {
                      const phrases = phrasesFor(group, g);
                      return (
                        <td key={g}>
                          {phrases.length > 0 ? (
                            phrases.map((form) => (
                              <div key={form.ru}>
                                <div>{form.ru}</div>
                                <div className="muted">{form.en}</div>
                              </div>
                            ))
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {data.spellingNote ? (
        <section className="reference-block">
          <h2>Spelling rule</h2>
          <p className="section__lede">{data.spellingNote}</p>
        </section>
      ) : null}

      <section className="reference-block">
        <h2>Case endings</h2>
        <p className="section__lede">
          Common adjective and noun endings by gender. Slashes show accepted
          variants; accusative masculine depends on animacy.
        </p>
        <div className="case-reference-grid">
          {caseOrder.map((caseKey) => {
            const definition = cases[caseKey];
            return (
              <article className="case-reference-card" key={caseKey}>
                <h3>{definition.label}</h3>
                <p className="muted">{definition.hint}</p>
                <div className="table-scroll">
                  <table className="adj-table">
                    <thead>
                      <tr>
                        <th scope="col"> </th>
                        <th scope="col">Adjectives</th>
                        <th scope="col">Nouns</th>
                      </tr>
                    </thead>
                    <tbody>
                      {genders.map((gender) => (
                        <tr key={gender}>
                          <th scope="row">{gender}</th>
                          <td>{definition.answers[gender].adjective.join(" / ")}</td>
                          <td>
                            {definition.answers[gender].noun
                              .map((ending) => ending || "—")
                              .join(" / ")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="reference-block" id="genitive-quantities">
        <h2>Genitive with quantities</h2>
        <p className="section__lede">
          After numbers and quantity words, Russian picks nominative or genitive
          for the adjective–noun pair. Memorize the cue first, then the endings.
        </p>

        <div className="quantity-rule-grid">
          {quantityRules.map((rule) => (
            <article className="case-reference-card" key={rule.kind}>
              <h3>{rule.title}</h3>
              <p className="muted">{rule.when}</p>
              <dl className="quantity-rule">
                <div>
                  <dt>Adjective</dt>
                  <dd>{rule.caseForAdj}</dd>
                </div>
                <div>
                  <dt>Noun</dt>
                  <dd>{rule.caseForNoun}</dd>
                </div>
              </dl>
              <p className="quantity-rule__example">
                <span className="muted">Example</span> {rule.example}
              </p>
              {rule.kind === "2-4" ? <p className="muted">{pluraliaTantumNote}</p> : null}
            </article>
          ))}
        </div>

        <div className="case-reference-grid" style={{ marginTop: "1.5rem" }}>
          <article className="case-reference-card">
            <h3>Adjective endings</h3>
            <p className="muted">Hard / soft pairs shown with a slash.</p>
            <div className="table-scroll">
              <table className="adj-table">
                <thead>
                  <tr>
                    <th scope="col"> </th>
                    <th scope="col">Genitive singular</th>
                    <th scope="col">Genitive plural</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">masculine</th>
                    <td>{genitiveEndingCharts.adjectives.singular.masculine}</td>
                    <td>{genitiveEndingCharts.adjectives.plural.masculine}</td>
                  </tr>
                  <tr>
                    <th scope="row">feminine</th>
                    <td>{genitiveEndingCharts.adjectives.singular.feminine}</td>
                    <td>{genitiveEndingCharts.adjectives.plural.feminine}</td>
                  </tr>
                  <tr>
                    <th scope="row">neuter</th>
                    <td>{genitiveEndingCharts.adjectives.singular.neuter}</td>
                    <td>{genitiveEndingCharts.adjectives.plural.neuter}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          <article className="case-reference-card case-reference-card--wide">
            <h3>Noun endings</h3>
            <p className="muted">
              Columns are nominative classes. Cells are genitive plural endings. ∅ is a zero ending. — means that class does not occur.
            </p>
            <div className="table-scroll">
              <table className="adj-table noun-endings-table">
                <thead>
                  <tr>
                    <th scope="col"> </th>
                    <th scope="col">Genitive singular</th>
                    {genitivePluralColumns.map((column) => (
                      <th key={column.key} scope="col">{column.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(["masculine", "feminine", "neuter"] as const).map((gender) => (
                    <tr key={gender}>
                      <th scope="row">{gender}</th>
                      <td>{genitiveEndingCharts.nouns.singular[gender]}</td>
                      {genitivePluralColumns.map((column) => (
                        <td key={column.key}>{genitiveEndingCharts.nouns.plural[gender][column.key]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="rule-list">
              {genitivePluralNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </article>
        </div>

        <div className="cta-row" style={{ marginTop: "1.5rem" }}>
          <Link href="/practice/genitive" className="btn btn--primary">
            Practice genitive phrases
          </Link>
        </div>
      </section>
    </div>
  );
}

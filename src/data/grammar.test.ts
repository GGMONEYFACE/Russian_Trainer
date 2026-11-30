import assert from "node:assert/strict";
import test from "node:test";
import { cases, genders } from "./caseEndings.ts";
import {
  buildGenitivePracticeItems,
  genitiveEndingCharts,
} from "./genitiveQuantities.ts";
import level1 from "./level1.json" with { type: "json" };
import { buildChoiceOptions } from "../lib/practice.ts";

const items = buildGenitivePracticeItems();
const feminineNouns = ["тетрадь", "сумка", "ручка", "доска", "зарядка", "книга"];

test("feminine 2–4 accepts nominative plural and genitive plural adjectives", () => {
  for (const noun of feminineNouns) {
    const item = items.find((entry) => entry.kind === "2-4" && entry.nounNominative === noun);
    assert.ok(item, noun);
    assert.equal(item.accepted.length, 2);
    assert.match(item.accepted[0], /(ые|ие) /);
    assert.match(item.accepted[1], /(ых|их) /);
    assert.equal(item.answer, item.accepted[0]);
  }
});

test("masculine and neuter 2–4 keep a single genitive-plural adjective", () => {
  const subset = items.filter(
    (entry) => entry.kind === "2-4" && (entry.gender === "masculine" || entry.gender === "neuter"),
  );
  assert.ok(subset.length > 0);
  for (const item of subset) {
    assert.equal(item.accepted.length, 1);
    assert.match(item.accepted[0], /(ых|их) /);
  }
});

test("одни takes plural agreement and is not grouped with один", () => {
  const scissors = items.find((entry) => entry.nounNominative === "ножницы" && entry.kind === "1");
  assert.equal(scissors?.accepted[0], "одни новые ножницы");
  assert.equal(
    items.some((entry) => entry.kind === "2-4" && entry.nounNominative === "ножницы"),
    false,
  );
  assert.equal(
    items.some((entry) => entry.accepted.some((answer) => answer.startsWith("один ") && answer.includes("ножниц"))),
    false,
  );
});

test("genitive plural chart keeps ц, -ия, and the zero-ending symbol", () => {
  const plural = genitiveEndingCharts.nouns.plural;
  assert.equal(plural.masculine.ts, "-ев / -ов");
  assert.equal(plural.feminine.iya, "-ий");
  assert.equal(plural.neuter.iya, "-ий");
  assert.equal(plural.feminine.a, "∅");
  assert.equal(plural.neuter.o, "∅");
  for (const gender of ["masculine", "feminine", "neuter"] as const) {
    assert.equal(plural[gender].ts.includes("ей"), false);
  }
});

test("case charts include plural, prepositional -ии, and irregular время", () => {
  assert.deepEqual(genders, ["masculine", "feminine", "neuter", "plural"]);
  for (const definition of Object.values(cases)) {
    for (const gender of genders) {
      assert.ok(definition.answers[gender].noun.length > 0);
      assert.ok(definition.examples[gender].length > 0);
    }
  }
  for (const gender of ["masculine", "feminine", "neuter"] as const) {
    assert.ok(cases.prepositional.answers[gender].noun.includes("ии"));
  }
  const prepExamples = Object.values(cases.prepositional.examples).flat().map((example) => example.form);
  assert.ok(prepExamples.includes("о времени"));
  assert.ok(prepExamples.includes("о занятии"));
});

test("every multiple-choice item has four or five options including the correct adjective", () => {
  for (const item of level1.practice) {
    const options = buildChoiceOptions(item);
    assert.ok(options.length >= 4 && options.length <= 5, item.id);
    assert.ok(options.includes(item.adjective), item.id);
  }
});

test("level 1 glosses and the French row stay unified", () => {
  const raw = JSON.stringify(level1);
  assert.equal(raw.includes("purse"), false);
  assert.equal(raw.includes("not tall"), false);
  assert.equal(raw.includes("семейная школа"), false);
  const french = level1.sets
    .flatMap((set) => set.nominative)
    .filter((group) => group.lemma === "французский");
  assert.equal(french.length, 1);
  const short = level1.sets.flatMap((set) => set.nominative).find((group) => group.lemma === "невысокий");
  assert.equal(short?.english, "short");
});

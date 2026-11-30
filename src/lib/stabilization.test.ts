import assert from "node:assert/strict";
import test from "node:test";
import { pluraliaTantumNote } from "../data/genitiveQuantities.ts";
import { authoritativeAttempt, prepareCaseRound, type AttemptDraft } from "./attemptGrade.ts";
import { gradeAnswer, normalizeCaseAnswer } from "./gradeAnswer.ts";
import { gradeHeroEnding } from "./heroDrill.ts";
import { signInLine } from "./learnerCopy.ts";
import type { StoredMiss } from "./misses.ts";
import { syncLocalMisses } from "./missSync.ts";
import { quickPhrase } from "./russian.ts";
import { caseKeys } from "./catalog.ts";
import { expectedCaseCellKeys, scoreLatestCaseChecks, scoreLatestRound } from "./rounds.ts";

const feminineEnding = "level1:colors_objects-голубой-feminine:ending";

function draft(given: string, correct: boolean): AttemptDraft {
  return {
    questionKey: feminineEnding,
    practiceId: "level1:colors_objects",
    prompt: "голубая сумка",
    detail: "Adjective ending",
    expected: "ый",
    given,
    correct,
  };
}

function caseCells(caseKey: string, given = "ый"): AttemptDraft[] {
  return expectedCaseCellKeys(caseKey).map((questionKey) => ({
    questionKey,
    practiceId: `case-endings:${caseKey}`,
    prompt: questionKey,
    detail: "cell",
    expected: "",
    given,
    correct: true,
  }));
}

test("a complete case round is accepted and a bad round is rejected with a message", () => {
  const saved = prepareCaseRound("nominative", caseCells("nominative"));
  assert.equal(saved.ok, true);
  if (saved.ok) assert.equal(saved.cells.length, 8);

  const incomplete = prepareCaseRound("nominative", caseCells("nominative").slice(0, 7));
  assert.equal(incomplete.ok, false);
  if (!incomplete.ok) assert.ok(incomplete.message);

  const duplicate = caseCells("nominative");
  duplicate[1] = { ...duplicate[0] };
  const repeated = prepareCaseRound("nominative", duplicate);
  assert.equal(repeated.ok, false);
  if (!repeated.ok) assert.match(repeated.message, /repeats/);

  const invalid = prepareCaseRound("locative", caseCells("locative"));
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.match(invalid.message, /not on the chart/);
});

test("a forged correct:true with a wrong answer is stored as wrong", () => {
  const stored = authoritativeAttempt(draft("ый", true));
  assert.ok(stored);
  assert.equal(stored.correct, false);
  assert.notEqual(stored.expected, "ый");

  const honest = authoritativeAttempt(draft("ая", false));
  assert.equal(honest?.correct, true);
});

test("case endings keep capitals for the Ignore capitals setting", () => {
  assert.equal(normalizeCaseAnswer("-ЫЙ"), "ЫЙ");
  const strict = gradeAnswer({
    questionId: "case:nominative:masculine:adjective",
    submitted: "ЫЙ",
    settings: { ignoreCase: false },
  });
  const lenient = gradeAnswer({
    questionId: "case:nominative:masculine:adjective",
    submitted: "ЫЙ",
    settings: { ignoreCase: true },
  });
  assert.equal(strict?.correct, false);
  assert.equal(lenient?.correct, true);
});

test("latest complete round replaces the running total", () => {
  const first = [...Array(9).fill({ correct: true }), ...Array(3).fill({ correct: false })];
  const second = Array.from({ length: 12 }, () => ({ correct: true }));
  const scored = scoreLatestRound([...first, ...second], 12);
  assert.deepEqual(scored, { correct: 12, total: 12 });

  const keys = caseKeys();
  const checks = keys.flatMap((caseKey) => [
    { caseKey, score: 3, total: 8 },
    { caseKey, score: 8, total: 8 },
  ]);
  assert.deepEqual(scoreLatestCaseChecks(checks, keys), { correct: 48, total: 48 });
});

test("zero endings stay in quick mode and short words fall back", () => {
  for (const noun of ["книг", "сумок", "ламп", "окон"]) {
    const phrase = quickPhrase(`пять старых ${noun}`, "пять");
    assert.ok(phrase, noun);
    assert.equal(phrase.words.at(-1)?.ending, "—");
    assert.equal(phrase.words.at(-1)?.stem, noun);
  }
  assert.equal(quickPhrase("пять а", "пять"), null);
});

test("hero chips distinguish a right ending from a wrong one", () => {
  assert.equal(gradeHeroEnding("-ая").correct, true);
  assert.match(gradeHeroEnding("ая").message, /^Right —/);
  assert.equal(gradeHeroEnding("ый").correct, false);
  assert.match(gradeHeroEnding("ый").message, /^Not quite:/);
});

test("practice pages share the home sign-in line", () => {
  assert.equal(signInLine, "Sign in to save misses, keep progress, and sync them across devices.");
});

test("plural-only nouns explain две пары and collective двое", () => {
  assert.match(pluraliaTantumNote, /две пары ножниц/);
  assert.match(pluraliaTantumNote, /двое ножниц/);
  assert.doesNotMatch(pluraliaTantumNote, /с 2–4 use/);
});

test("misses stay local until a successful save", async () => {
  const miss: StoredMiss = {
    questionKey: "level1:colors_objects-голубой-feminine:ending",
    practiceId: "level1:colors_objects",
    prompt: "голубая сумка",
    detail: "Adjective ending",
    expected: "ая",
    given: "ый",
  };
  let stored = [miss];
  const failed = await syncLocalMisses({
    load: () => stored,
    save: async () => ({ ok: false }),
    clear: () => {
      stored = [];
    },
  });
  assert.equal(failed.cleared, false);
  assert.equal(stored.length, 1);

  const saved = await syncLocalMisses({
    load: () => stored,
    save: async () => ({ ok: true }),
    clear: () => {
      stored = [];
    },
  });
  assert.equal(saved.cleared, true);
  assert.equal(stored.length, 0);
});

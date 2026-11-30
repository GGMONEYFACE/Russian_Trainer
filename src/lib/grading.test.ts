import assert from "node:assert/strict";
import test from "node:test";
import { buildGenitivePracticeItems } from "../data/genitiveQuantities.ts";
import type { DrillSettings } from "./drillSettings.ts";
import { judgeAny } from "./judge.ts";
import { mistakeAnswers } from "./practice.ts";

const settings: DrillSettings = {
  showGloss: true,
  quickMode: false,
  transliterate: false,
  acceptYeForYo: true,
  ignoreCase: true,
  warnMissingSoftSign: true,
};

const strictYe: DrillSettings = { ...settings, acceptYeForYo: false };

test("answer checker", () => {
  const feminine = buildGenitivePracticeItems().find(
    (item) => item.kind === "2-4" && item.nounNominative === "тетрадь",
  );
  assert.ok(feminine);
  const rows: { given: string; expected: string[]; options?: DrillSettings; correct: boolean }[] = [
    { given: "ёлка", expected: ["елка"], correct: true },
    { given: "ёлка", expected: ["елка"], options: strictYe, correct: false },
    { given: "елка", expected: ["ёлка"], correct: true },
    { given: feminine.accepted[0], expected: feminine.accepted, correct: true },
    { given: feminine.accepted[1], expected: feminine.accepted, correct: true },
    { given: "две красных тетрадь", expected: feminine.accepted, correct: false },
    { given: "ий", expected: mistakeAnswers("старший"), correct: true },
    { given: "старший", expected: mistakeAnswers("старший"), correct: true },
    { given: "ая", expected: mistakeAnswers("старший"), correct: false },
  ];

  for (const row of rows) {
    const judged = judgeAny(row.given, row.expected, row.options ?? settings);
    assert.equal(judged.correct, row.correct, row.given);
  }
});

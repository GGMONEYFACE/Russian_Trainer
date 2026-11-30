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
const matchCase: DrillSettings = { ...settings, ignoreCase: false };
const strictSoft: DrillSettings = { ...settings, warnMissingSoftSign: false };

test("answer checker", () => {
  const feminine = buildGenitivePracticeItems().find(
    (item) => item.kind === "2-4" && item.nounNominative === "тетрадь",
  );
  assert.ok(feminine);
  const rows: {
    given: string;
    expected: string[];
    options?: DrillSettings;
    correct: boolean;
    warning?: boolean;
  }[] = [
    { given: "ёлка", expected: ["елка"], correct: true },
    { given: "ёлка", expected: ["елка"], options: strictYe, correct: false },
    { given: "елка", expected: ["ёлка"], correct: true },
    { given: feminine.accepted[0], expected: feminine.accepted, correct: true },
    { given: feminine.accepted[1], expected: feminine.accepted, correct: true },
    { given: "две красных тетрадь", expected: feminine.accepted, correct: false },
    { given: "ий", expected: mistakeAnswers("старший"), correct: true },
    { given: "старший", expected: mistakeAnswers("старший"), correct: true },
    { given: "ая", expected: mistakeAnswers("старший"), correct: false },
    { given: "тетрад", expected: ["тетрадь"], correct: true, warning: true },
    { given: "тетрад", expected: ["тетрадь"], options: strictSoft, correct: false },
    { given: "АЯ", expected: ["ая"], options: matchCase, correct: false },
    { given: "АЯ", expected: ["ая"], correct: true },
  ];

  for (const row of rows) {
    const judged = judgeAny(row.given, row.expected, row.options ?? settings);
    assert.equal(judged.correct, row.correct, row.given);
    assert.equal(Boolean(judged.warning), Boolean(row.warning), row.given);
  }
});

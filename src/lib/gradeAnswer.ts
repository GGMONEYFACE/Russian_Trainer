import level1 from "@/data/level1.json" with { type: "json" };
import { cases, type CaseKey, type Gender as CaseGender } from "@/data/caseEndings";
import { genitivePracticeItems } from "@/data/genitiveQuantities";
import { isCaseKey } from "@/lib/catalog";
import { defaultDrillSettings, type DrillSettings } from "@/lib/drillSettings";
import { explainAgreement, explainCaseMiss, explainGenitiveParts, explainNoun } from "@/lib/explain";
import { judgeAny, type AnswerJudgement } from "@/lib/judge";
import { adjectiveEnding, mistakeAnswers } from "@/lib/practice";
import type { Level1Data, PracticeItem } from "@/lib/types";

export type GradeResult = {
  correct: boolean;
  accepted: string[];
  explanation: string;
  warning: string;
};

const practiceById = new Map((level1 as Level1Data).practice.map((item) => [item.id, item]));
const genitiveById = new Map(genitivePracticeItems.map((item) => [item.id, item]));

type LevelMode = "agree" | "ending" | "gender" | "mistake";

/** Trim and drop a leading hyphen. Capital letters stay for the Ignore capitals setting. */
export function normalizeCaseAnswer(value: string) {
  return value.trim().replace(/^-/, "");
}

export function settingsForGrade(input?: Partial<DrillSettings>): DrillSettings {
  const flag = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);
  return {
    showGloss: defaultDrillSettings.showGloss,
    quickMode: false,
    transliterate: false,
    acceptYeForYo: flag(input?.acceptYeForYo, defaultDrillSettings.acceptYeForYo),
    ignoreCase: flag(input?.ignoreCase, defaultDrillSettings.ignoreCase),
    warnMissingSoftSign: flag(input?.warnMissingSoftSign, defaultDrillSettings.warnMissingSoftSign),
  };
}

function caseJudgement(value: string, answers: string[], settings: DrillSettings): AnswerJudgement {
  const entered = value.split("/").map(normalizeCaseAnswer).filter(Boolean);
  if (entered.length === 0) return { correct: false, warning: "" };
  const accepted = answers.map((answer) => answer || "—");
  let warning = "";
  for (const part of entered) {
    const judged = judgeAny(part, accepted, settings);
    if (!judged.correct) return { correct: false, warning: "" };
    if (judged.warning) warning = judged.warning;
  }
  return { correct: true, warning };
}

function levelAccepted(mode: LevelMode, item: PracticeItem) {
  if (mode === "gender") return [item.gender];
  if (mode === "agree") return [item.correct];
  if (mode === "mistake") return mistakeAnswers(item.adjective);
  return [adjectiveEnding(item.adjective)];
}

function gradeLevel(id: string, mode: LevelMode, submitted: string, settings: DrillSettings): GradeResult | null {
  const item = practiceById.get(id);
  if (!item) return null;
  const accepted = levelAccepted(mode, item);
  const judged = judgeAny(submitted, accepted, settings);
  const explanation = judged.correct
    ? ""
    : mode === "gender"
      ? explainNoun(item)
      : explainAgreement(item, mode === "ending" ? submitted : adjectiveEnding(submitted));
  return { correct: judged.correct, accepted, explanation, warning: judged.warning };
}

function gradeCase(
  caseKey: CaseKey,
  gender: CaseGender,
  field: "adjective" | "noun",
  submitted: string,
  settings: DrillSettings,
): GradeResult {
  const answers = cases[caseKey].answers[gender][field];
  const accepted = answers.map((answer) => answer || "—");
  const judged = caseJudgement(submitted, answers, settings);
  return {
    correct: judged.correct,
    accepted,
    explanation: judged.correct ? "" : explainCaseMiss(caseKey, gender, field, submitted),
    warning: judged.warning,
  };
}

/** One checker for on-screen feedback and the saved attempt. */
export function gradeAnswer(input: {
  questionId: string;
  submitted: string;
  settings?: Partial<DrillSettings>;
}): GradeResult | null {
  const questionId = input.questionId.trim();
  const settings = settingsForGrade(input.settings);
  const submitted = input.submitted ?? "";
  const level = /^level1:(.+):(agree|ending|gender|mistake)$/.exec(questionId);
  if (level) {
    const mode = level[2];
    if (mode !== "agree" && mode !== "ending" && mode !== "gender" && mode !== "mistake") return null;
    return gradeLevel(level[1], mode, submitted, settings);
  }
  const caseQuestion = /^case:([a-z]+):(masculine|feminine|neuter|plural):(adjective|noun)$/.exec(questionId);
  if (caseQuestion && isCaseKey(caseQuestion[1])) {
    return gradeCase(
      caseQuestion[1],
      caseQuestion[2] as CaseGender,
      caseQuestion[3] as "adjective" | "noun",
      submitted,
      settings,
    );
  }
  if (questionId.startsWith("genitive-case:")) {
    const item = genitiveById.get(questionId.slice("genitive-case:".length));
    if (!item) return null;
    const judged = judgeAny(submitted, item.accepted, settings);
    return {
      correct: judged.correct,
      accepted: item.accepted,
      explanation: judged.correct ? "" : explainGenitiveParts(item, submitted),
      warning: judged.warning,
    };
  }
  return null;
}

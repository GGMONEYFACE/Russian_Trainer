import type { DrillSettings } from "@/lib/drillSettings";
import { gradeAnswer, settingsForGrade } from "@/lib/gradeAnswer";
import { isCaseKey, isLevel1Set } from "@/lib/catalog";
import { validateCaseRound } from "@/lib/rounds";

export type GradedAttempt = {
  questionKey: string;
  practiceId: string;
  prompt: string;
  detail: string;
  expected: string;
  given: string;
  correct: boolean;
};

export type AttemptDraft = GradedAttempt & {
  settings?: Partial<DrillSettings>;
};

function clip(value: string, max: number) {
  return value.trim().slice(0, max);
}

function attemptShapeOk(practiceId: string, questionKey: string) {
  const setMatch = /^level1:([a-z0-9_]+)$/.exec(practiceId);
  const levelKey = /^level1:(.+):(agree|ending|gender|mistake)$/.exec(questionKey);
  const casePractice = /^case-endings:([a-z]+)$/.exec(practiceId);
  const caseQuestion = /^case:([a-z]+):(masculine|feminine|neuter|plural):(adjective|noun)$/.exec(questionKey);
  const genitiveOk =
    practiceId === "genitive-case" && /^genitive-case:[a-z0-9_+:\-]+$/i.test(questionKey);
  const levelOk = Boolean(
    setMatch && levelKey && isLevel1Set(setMatch[1]) && levelKey[1].startsWith(`${setMatch[1]}-`),
  );
  const caseOk = Boolean(
    casePractice && caseQuestion && casePractice[1] === caseQuestion[1] && isCaseKey(casePractice[1]),
  );
  return levelOk || caseOk || genitiveOk;
}

/** Drop the client's correct flag and grade the submitted text. */
export function authoritativeAttempt(input: AttemptDraft): GradedAttempt | null {
  const practiceId = clip(input.practiceId, 80);
  const questionKey = clip(input.questionKey, 180);
  const given = clip(input.given, 200);
  if (!attemptShapeOk(practiceId, questionKey)) return null;
  const graded = gradeAnswer({
    questionId: questionKey,
    submitted: given,
    settings: settingsForGrade(input.settings),
  });
  if (!graded) return null;
  return {
    questionKey,
    practiceId,
    prompt: clip(input.prompt, 400),
    detail: clip(input.detail, 80),
    expected: clip(graded.accepted.join(" / "), 200),
    given,
    correct: graded.correct,
  };
}

export function prepareCaseRound(
  caseKey: string,
  cells: AttemptDraft[],
): { ok: true; cells: GradedAttempt[] } | { ok: false; message: string } {
  const gate = validateCaseRound(
    caseKey,
    cells.map((cell) => cell.questionKey),
  );
  if (!gate.ok) return gate;
  const clean = cells.map((cell) =>
    authoritativeAttempt({ ...cell, practiceId: `case-endings:${caseKey}` }),
  );
  if (clean.some((cell) => !cell)) {
    return { ok: false, message: "A case round has a cell that could not be graded." };
  }
  return { ok: true, cells: clean as GradedAttempt[] };
}

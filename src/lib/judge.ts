import type { DrillSettings } from "@/lib/drillSettings";

export type AnswerJudgement = {
  correct: boolean;
  /** Set when the answer counts, but a soft sign was missing. */
  warning: string;
};

export function judgeAnswer(given: string, expected: string, settings: DrillSettings): AnswerJudgement {
  const norm = (value: string) => {
    let next = value.trim().replace(/\s+/g, " ");
    if (settings.ignoreCase) next = next.toLocaleLowerCase("ru");
    if (settings.acceptYeForYo) next = next.replace(/ё/g, "е");
    return next;
  };
  if (norm(given) === norm(expected)) return { correct: true, warning: "" };
  if (settings.warnMissingSoftSign && norm(expected).includes("ь") && norm(given) === norm(expected).replace(/ь/g, "")) {
    return {
      correct: true,
      warning: "Counted right, but a soft sign (ь) is missing.",
    };
  }
  return { correct: false, warning: "" };
}

export function judgeAny(given: string, expected: string[], settings: DrillSettings): AnswerJudgement {
  let fallback: AnswerJudgement = { correct: false, warning: "" };
  for (const answer of expected) {
    const judged = judgeAnswer(given, answer, settings);
    if (judged.correct) return judged;
    fallback = judged;
  }
  return fallback;
}

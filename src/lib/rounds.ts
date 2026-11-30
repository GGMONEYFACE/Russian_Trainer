import { isCaseKey } from "@/lib/catalog";

const caseGenders = ["masculine", "feminine", "neuter", "plural"] as const;
const caseFields = ["adjective", "noun"] as const;

export const caseCellCount = caseGenders.length * caseFields.length;

export function caseCellKey(caseKey: string, gender: string, field: string) {
  return `case:${caseKey}:${gender}:${field}`;
}

export function expectedCaseCellKeys(caseKey: string) {
  return caseGenders.flatMap((gender) => caseFields.map((field) => caseCellKey(caseKey, gender, field)));
}

/** A case chart is one cell for every gender and adjective/noun field. */
export function validateCaseRound(
  caseKey: string,
  questionKeys: string[],
): { ok: true } | { ok: false; message: string } {
  if (!isCaseKey(caseKey)) return { ok: false, message: "That case is not on the chart." };
  if (questionKeys.length !== caseCellCount) {
    return { ok: false, message: "A case round needs all 8 cells." };
  }
  const expected = new Set(expectedCaseCellKeys(caseKey));
  const seen = new Set<string>();
  for (const key of questionKeys) {
    if (!expected.has(key)) {
      return { ok: false, message: "A case round has a cell that is not on this chart." };
    }
    if (seen.has(key)) return { ok: false, message: "A case round repeats a cell." };
    seen.add(key);
  }
  if (seen.size !== expected.size) return { ok: false, message: "A case round is missing a cell." };
  return { ok: true };
}

/** Oldest first. The score is the last complete round, not every attempt since the assignment. */
export function scoreLatestRound(
  attempts: { correct: boolean }[],
  total: number,
): { correct: number; total: number } | null {
  if (!Number.isInteger(total) || total < 1 || attempts.length < total) return null;
  const round = attempts.slice(-total);
  return { correct: round.filter((attempt) => attempt.correct).length, total };
}

/** Oldest first. Each case keeps its newest check. */
export function scoreLatestCaseChecks(
  checks: { caseKey: string; score: number; total: number }[],
  keys: string[],
): { correct: number; total: number } | null {
  const latest = new Map<string, { score: number; total: number }>();
  for (const check of checks) latest.set(check.caseKey, { score: check.score, total: check.total });
  if (keys.some((key) => !latest.has(key))) return null;
  return {
    correct: keys.reduce((sum, key) => sum + (latest.get(key)?.score ?? 0), 0),
    total: keys.reduce((sum, key) => sum + (latest.get(key)?.total ?? 0), 0),
  };
}

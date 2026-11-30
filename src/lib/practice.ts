import type { Gender, PracticeItem } from "./types";

export function buildPracticeQueue<T>(items: T[], randomize: boolean, limit = 12): T[] {
  const source = randomize ? shuffle(items) : [...items];
  return source.slice(0, Math.min(limit, source.length));
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function filterPractice(
  items: PracticeItem[],
  opts: { setId?: string; genders?: Gender[] },
): PracticeItem[] {
  return items.filter((item) => {
    if (opts.setId && opts.setId !== "all" && item.setId !== opts.setId) {
      return false;
    }
    if (opts.genders && opts.genders.length > 0) {
      return opts.genders.includes(item.gender);
    }
    return true;
  });
}

export function genderHint(gender: Gender): string {
  switch (gender) {
    case "masculine":
      return "мужской род";
    case "feminine":
      return "женский род";
    case "neuter":
      return "средний род";
    case "plural":
      return "множественное число";
    default:
      return "";
  }
}

const adjectiveEndings = ["ая", "яя", "ое", "ее", "ые", "ие", "ый", "ой", "ий"];

export function adjectiveEnding(adjective: string): string {
  return (
    adjectiveEndings.find((ending) => adjective.endsWith(ending)) ?? adjective
  );
}

export function adjectiveStem(adjective: string): string {
  const ending = adjectiveEnding(adjective);
  if (ending === adjective) return adjective;
  return adjective.slice(0, -ending.length);
}

export function normalizeEnding(value: string): string {
  return value.trim().replace(/^[\-‑–—]+|[\-‑–—]+$/g, "");
}

const choiceEndings = ["ый", "ой", "ий", "ая", "яя", "ое", "ее", "ые", "ие"];

/** Four or five choices: the correct adjective plus gender and spelling-rule distractors. */
export function buildChoiceOptions(item: PracticeItem): string[] {
  const stem = adjectiveStem(item.adjective);
  const endings = new Set(choiceEndings);
  const last = stem.slice(-1);
  if ("гкхжшчщц".includes(last)) {
    endings.add("ый");
    endings.add("ые");
    endings.add("ое");
  }
  const forms = [...new Set([...endings].map((ending) => stem + ending))];
  const distractors = forms.filter((form) => form !== item.adjective).slice(0, 4);
  return [item.adjective, ...distractors];
}

export function mistakenAdjective(item: PracticeItem): string {
  const correct = adjectiveEnding(item.adjective);
  const wrong = choiceEndings.find((ending) => ending !== correct) ?? "ая";
  return adjectiveStem(item.adjective) + wrong;
}

/** Find-the-mistake accepts the ending or the full correct adjective. */
export function mistakeAnswers(adjective: string): string[] {
  const ending = adjectiveEnding(adjective);
  return ending === adjective ? [adjective] : [ending, adjective];
}

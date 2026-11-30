import { morphemeEndings } from "@/data/morphemes";
import { judgeAnswer, judgeAny, type AnswerJudgement } from "@/lib/judge";

export { judgeAnswer, judgeAny, type AnswerJudgement };

export type StemEnding = {
  stem: string;
  ending: string;
};

const digraphs: [string, string][] = [
  ["shch", "щ"],
  ["yo", "ё"],
  ["zh", "ж"],
  ["kh", "х"],
  ["ts", "ц"],
  ["ch", "ч"],
  ["sh", "ш"],
  ["yu", "ю"],
  ["ya", "я"],
  ["ye", "е"],
];

const singles: Record<string, string> = {
  a: "а",
  b: "б",
  v: "в",
  g: "г",
  d: "д",
  e: "е",
  z: "з",
  i: "и",
  j: "й",
  k: "к",
  l: "л",
  m: "м",
  n: "н",
  o: "о",
  p: "п",
  r: "р",
  s: "с",
  t: "т",
  u: "у",
  f: "ф",
  h: "х",
  y: "ы",
  c: "ц",
  "'": "ь",
  "’": "ь",
};

/** Latin keyboard → Russian. yy/iy only count as adjective endings at the end of a word. */
export function transliterateToRussian(value: string) {
  return value
    .split(/(\s+)/)
    .map((part) => (part.trim() ? transliterateWord(part) : part))
    .join("");
}

function transliterateWord(word: string) {
  let rest = word;
  let suffix = "";
  const lower = word.toLowerCase();
  if (lower.endsWith("yy") && word.length > 2) {
    rest = word.slice(0, -2);
    suffix = "ый";
  } else if (lower.endsWith("iy") && word.length > 2) {
    rest = word.slice(0, -2);
    suffix = "ий";
  }
  let out = "";
  let i = 0;
  const source = rest.toLowerCase();
  while (i < source.length) {
    const ch = source[i];
    if (/[а-яё]/i.test(rest[i])) {
      out += rest[i];
      i += 1;
      continue;
    }
    const digraph = digraphs.find(([latin]) => source.startsWith(latin, i));
    if (digraph) {
      out += digraph[1];
      i += digraph[0].length;
      continue;
    }
    out += singles[ch] ?? rest[i];
    i += 1;
  }
  return out + suffix;
}

export function splitStemEnding(word: string): StemEnding {
  const match = morphemeEndings.find((ending) => word.length - ending.length >= 2 && word.endsWith(ending));
  if (!match) return { stem: word, ending: "" };
  return { stem: word.slice(0, -match.length), ending: match };
}

export function splitPhrase(phrase: string): StemEnding[] {
  return phrase.split(/\s+/).filter(Boolean).map(splitStemEnding);
}

export const quickPhraseFallback = "This phrase can't be split into endings. Type the full phrase.";

/** Blank the endings of an answer phrase. A word with no suffix is a zero ending (—). */
export function quickPhrase(answer: string, lead: string): { lead: string; words: StemEnding[] } | null {
  const rest = answer.startsWith(`${lead} `) ? answer.slice(lead.length).trim() : answer;
  const words = rest.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const split = words.map((word) => {
    const part = splitStemEnding(word);
    if (part.ending) return part;
    if (word.length < 2) return null;
    return { stem: word, ending: "—" };
  });
  if (split.some((part) => !part)) return null;
  return { lead, words: split as StemEnding[] };
}


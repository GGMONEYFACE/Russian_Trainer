import type { CaseKey, Gender as CaseGender } from "@/data/caseEndings";
import { cases } from "@/data/caseEndings";
import { explanations, fillTemplate } from "@/data/explanations";
import { hardPairOf, spellingConsonants } from "@/data/morphemes";
import type { GenitivePracticeItem } from "@/data/genitiveQuantities";
import type { PracticeItem } from "@/lib/types";
import { adjectiveEnding, adjectiveStem } from "@/lib/practice";

const genderEn: Record<PracticeItem["gender"], string> = {
  masculine: "masculine",
  feminine: "feminine",
  neuter: "neuter",
  plural: "plural",
};

export function explainAgreement(item: PracticeItem, given: string) {
  const ending = adjectiveEnding(item.adjective);
  const stem = adjectiveStem(item.adjective);
  const last = stem.slice(-1);
  const givenEnding = given.trim().toLocaleLowerCase("ru");
  if (
    spellingConsonants.includes(last) &&
    ending.startsWith("и") &&
    givenEnding.includes("ы")
  ) {
    return explanations.spellingINotY;
  }
  const hard = hardPairOf[ending];
  if (hard && givenEnding === hard && !spellingConsonants.includes(last)) {
    return fillTemplate(explanations.softStem, {
      lemma: item.lemma,
      ending,
      given: givenEnding,
    });
  }
  if (item.gender === "feminine" && item.noun.endsWith("ь")) {
    return fillTemplate(explanations.feminineSoftSign, {
      noun: item.noun,
      ending,
    });
  }
  return fillTemplate(explanations.genderEnding, {
    noun: item.noun,
    gender: genderEn[item.gender],
    lemma: item.lemma,
    ending,
  });
}

export function explainNoun(item: PracticeItem) {
  if (item.gender === "feminine" && item.noun.endsWith("ь")) {
    return fillTemplate(explanations.nounGenderSoft, { noun: item.noun });
  }
  return fillTemplate(explanations.nounGender, {
    noun: item.noun,
    gender: genderEn[item.gender],
  });
}

export function explainGenitive(item: GenitivePracticeItem) {
  if (item.kind === "1") {
    return item.gender === "plural" ? explanations.quantityOdni : explanations.quantityOne;
  }
  if (item.kind === "2-4") {
    return item.gender === "feminine"
      ? explanations.quantityTwoToFourFeminine
      : explanations.quantityTwoToFour;
  }
  const cue = item.kind === "5+" ? "5+" : item.kind === "mnogo" ? "много" : "нет";
  return fillTemplate(explanations.quantityPlural, { cue });
}

function normWord(value: string) {
  return value.trim().toLocaleLowerCase("ru").replace(/ё/g, "е");
}

/** Adjective and noun are marked separately so a miss names which part failed. */
export function explainGenitiveParts(item: GenitivePracticeItem, given: string) {
  const expectedParts = item.accepted.map((phrase) => {
    const words = phrase.split(/\s+/);
    return { lead: normWord(words[0] ?? ""), adjective: normWord(words[1] ?? ""), noun: normWord(words[2] ?? "") };
  });
  const givenWords = given.trim().split(/\s+/);
  const got = {
    lead: normWord(givenWords[0] ?? ""),
    adjective: normWord(givenWords[1] ?? ""),
    noun: normWord(givenWords[2] ?? ""),
  };
  const preferred = expectedParts[0];
  const adjOk = expectedParts.some((part) => part.adjective === got.adjective);
  const nounOk = expectedParts.some((part) => part.noun === got.noun);
  const leadOk = expectedParts.some((part) => part.lead === got.lead);
  const rule = explainGenitive(item);
  if (!leadOk) return `The quantity word is ${preferred.lead}. ${rule}`;
  if (adjOk && !nounOk) return `Adjective ✓, noun ✗: ${preferred.noun}, not ${got.noun || "—"}. ${rule}`;
  if (!adjOk && nounOk) return `Adjective ✗: ${preferred.adjective}, not ${got.adjective || "—"}. Noun ✓. ${rule}`;
  return rule;
}

export function explainCaseMiss(
  caseKey: CaseKey,
  gender: CaseGender,
  field: "adjective" | "noun",
  given: string,
) {
  if (field === "adjective") {
    const expected = cases[caseKey].answers[gender][field];
    const givenNorm = given.trim().toLocaleLowerCase("ru").replace(/^-/, "");
    const yForI: Record<string, string> = { ий: "ый", им: "ым", ими: "ыми", их: "ых", ие: "ые" };
    const spelled = expected.some(
      (ending) => yForI[ending] === givenNorm && !expected.includes(givenNorm),
    );
    if (spelled) return explanations.spellingINotY;
  }
  return fillTemplate(explanations.caseCell, {
    caseLabel: cases[caseKey].label,
    gender,
    field,
    hint: cases[caseKey].hint,
  });
}

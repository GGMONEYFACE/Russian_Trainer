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
  if (item.kind === "1") return explanations.quantityOne;
  if (item.kind === "2-4") {
    return fillTemplate(explanations.quantityTwoToFour, { gender: item.gender });
  }
  const cue = item.kind === "5+" ? "5+" : item.kind === "mnogo" ? "много" : "нет";
  return fillTemplate(explanations.quantityPlural, { cue });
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

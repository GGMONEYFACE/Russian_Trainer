/**
 * Feedback sentences. The drill UI fills {placeholders}; it does not invent the rule text.
 */
export const explanations = {
  spellingINotY: "After г/к/х/ж/ш/ч/щ write и, not ы.",
  spellingOToE:
    "After ж/ш/ч/щ/ц, write е instead of an unstressed о: хорошее, хорошего. A stressed о stays: большое, большого.",
  feminineSoftSign: "{noun} is feminine (-ь), so -{ending}.",
  softStem: "{lemma} is a soft stem, so use -{ending}, not -{given}.",
  genderEnding: "{noun} is {gender}, so {lemma} takes -{ending}.",
  nounGenderSoft: "{noun} is feminine (-ь).",
  nounGender: "{noun} is {gender}.",
  quantityOne: "After один / одна / одно, the adjective and the noun stay nominative singular.",
  quantityOdni: "одни takes plural agreement: одни новые ножницы, nominative plural for the adjective and the noun.",
  quantityTwoToFourFeminine:
    "2–4 + a feminine noun usually takes a nominative plural adjective and a genitive singular noun (две красные тетради). A genitive plural adjective (две красных тетради) is also accepted.",
  quantityTwoToFour:
    "2–4 + a masculine or neuter noun takes a genitive plural adjective and a genitive singular noun.",
  quantityPlural: "After {cue}, the adjective and the noun are both genitive plural.",
  caseCell: "{caseLabel}, {gender} {field}: {hint}",
} as const;

export function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

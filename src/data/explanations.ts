/**
 * Feedback sentences. The drill UI fills {placeholders}; it does not invent the rule text.
 * TODO: after ж/ш/ч/щ, neuter -ое vs -ее depends on stress (большо́е vs хоро́шее).
 */
export const explanations = {
  spellingINotY: "After г/к/х/ж/ш/ч/щ write и, not ы.",
  feminineSoftSign: "{noun} is feminine (-ь), so -{ending}.",
  softStem: "{lemma} is a soft stem, so use -{ending}, not -{given}.",
  genderEnding: "{noun} is {gender}, so {lemma} takes -{ending}.",
  nounGenderSoft: "{noun} is feminine (-ь).",
  nounGender: "{noun} is {gender}.",
  quantityOne: "After 1, the adjective and the noun stay nominative singular.",
  quantityTwoToFour:
    "2–4 + {gender} noun takes genitive singular. The adjective is genitive plural (-ых / -их).",
  quantityPlural: "After {cue}, the adjective and the noun are both genitive plural.",
  caseCell: "{caseLabel}, {gender} {field}: {hint}",
} as const;

export function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

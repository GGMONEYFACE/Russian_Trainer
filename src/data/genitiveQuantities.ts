export type NounGender = "masculine" | "feminine" | "neuter" | "plural";

export type QuantityKind = "1" | "2-4" | "5+" | "mnogo" | "net";

export type QuantityCue = {
  kind: QuantityKind;
  label: string;
  /** Spelled Russian word that begins the full answer. */
  lead: string;
};

export type DeclinedPhrase = {
  adjective: string;
  noun: string;
  phrase: string;
};

export type GenitivePair = {
  id: string;
  gender: NounGender;
  adjectiveLemma: string;
  adjectiveEnglish: string;
  nounEnglish: string;
  nominativeSingular: DeclinedPhrase;
  genitiveSingular: DeclinedPhrase;
  genitivePlural: DeclinedPhrase;
};

export type GenitivePracticeItem = {
  id: string;
  pairId: string;
  kind: QuantityKind;
  cueLabel: string;
  lead: string;
  gender: NounGender;
  adjectiveLemma: string;
  adjectiveEnglish: string;
  nounNominative: string;
  nounEnglish: string;
  /** Preferred answer, also accepted[0]. Feminine 2–4 prefers nominative plural adjective. */
  answer: string;
  /** Every phrase that should be marked correct. */
  accepted: string[];
  answerEn: string;
  caseHint: string;
};

/** Classroom cues that drive nominative vs genitive singular vs genitive plural. */
export const quantityCues: (QuantityCue & { slug: string })[] = [
  { kind: "1", label: "1", slug: "1", lead: "один" },
  { kind: "2-4", label: "2", slug: "2", lead: "два" },
  { kind: "2-4", label: "3", slug: "3", lead: "три" },
  { kind: "2-4", label: "4", slug: "4", lead: "четыре" },
  { kind: "5+", label: "5+", slug: "5plus", lead: "пять" },
  { kind: "mnogo", label: "много", slug: "mnogo", lead: "много" },
  { kind: "net", label: "нет", slug: "net", lead: "нет" },
];

export const quantityRules: {
  kind: QuantityKind;
  title: string;
  when: string;
  caseForAdj: string;
  caseForNoun: string;
  example: string;
}[] = [
  {
    kind: "1",
    title: "1",
    when: "After один / одна / одно (or the digit 1). одни is separate: it takes the plural.",
    caseForAdj: "Nominative singular, or nominative plural after одни",
    caseForNoun: "Nominative singular, or nominative plural after одни",
    example: "одна старая лампа",
  },
  {
    kind: "2-4",
    title: "2–4",
    when: "After два / две, три, четыре.",
    caseForAdj: "Feminine: nominative plural (usual) or genitive plural. Masculine and neuter: genitive plural.",
    caseForNoun: "Genitive singular",
    example: "две новые юбки",
  },
  {
    kind: "5+",
    title: "5+",
    when: "After пять and higher numbers.",
    caseForAdj: "Genitive plural (-ых / -их)",
    caseForNoun: "Genitive plural",
    example: "пять старых ламп",
  },
  {
    kind: "mnogo",
    title: "много",
    when: "After много, мало, сколько, несколько, and similar quantity words.",
    caseForAdj: "Genitive plural (-ых / -их)",
    caseForNoun: "Genitive plural",
    example: "много старых ламп",
  },
  {
    kind: "net",
    title: "нет",
    when: "After нет when you mean “there aren’t any / no …”.",
    caseForAdj: "Genitive plural (-ых / -их)",
    caseForNoun: "Genitive plural",
    example: "нет старых ламп",
  },
];

/** Genitive plural endings by the nominative ending of the noun. ∅ is a zero ending. — means that class does not occur. */
export const genitivePluralColumns = [
  { key: "hard", label: "hard consonant" },
  { key: "j", label: "-й" },
  { key: "soft", label: "-ь" },
  { key: "hush", label: "ж / ш / ч / щ" },
  { key: "ts", label: "ц" },
  { key: "a", label: "-а" },
  { key: "ya", label: "-я" },
  { key: "iya", label: "-ия / -ие" },
  { key: "o", label: "-о" },
  { key: "e", label: "-е" },
] as const;

export const pluraliaTantumNote =
  "Plural-only nouns like ножницы don't combine with два/три/четыре. Use две пары ножниц (two pairs of scissors) or, in speech, collective двое ножниц. That drill is coming later.";

export const genitivePluralNotes = [
  "Common patterns, not universal rules. Some familiar words take a zero ending: окон (окно), недель (неделя), мест (место).",
  "ц takes -ев when the ending is unstressed (месяцев) and -ов when it is stressed (отцов, огурцов).",
  "-ия and -ие take -ий (история → историй, здание → зданий).",
  "∅ is a zero ending. неделя → недель keeps ь in the stem, not as the ending. дядя → дядей.",
  // TODO: feminine nouns that themselves end in ж/ш/ч/щ (рожь, ложь) are not on this chart.
];

export const genitiveEndingCharts = {
  adjectives: {
    singular: {
      masculine: "-ого / -его",
      feminine: "-ой / -ей",
      neuter: "-ого / -его",
    },
    plural: {
      masculine: "-ых / -их",
      feminine: "-ых / -их",
      neuter: "-ых / -их",
    },
  },
  nouns: {
    singular: {
      masculine: "-а / -я",
      feminine: "-ы / -и",
      neuter: "-а / -я",
    },
    plural: {
      masculine: {
        hard: "-ов",
        j: "-ев",
        soft: "-ей",
        hush: "-ей",
        ts: "-ев / -ов",
        a: "∅",
        ya: "-ей",
        iya: "—",
        o: "—",
        e: "—",
      },
      feminine: {
        hard: "—",
        j: "—",
        soft: "-ей",
        hush: "—",
        ts: "—",
        a: "∅",
        ya: "∅",
        iya: "-ий",
        o: "—",
        e: "—",
      },
      neuter: {
        hard: "—",
        j: "—",
        soft: "—",
        hush: "—",
        ts: "—",
        a: "—",
        ya: "—",
        iya: "-ий",
        o: "∅",
        e: "-ей",
      },
    },
  },
};

/**
 * Curated adjective–noun pairs with all forms needed for quantity drills.
 * Adjective with 2–4 uses genitive plural; noun uses genitive singular.
 */
export const genitivePairs: GenitivePair[] = [
  {
    id: "krasnaya-tetrad",
    gender: "feminine",
    adjectiveLemma: "красный",
    adjectiveEnglish: "red",
    nounEnglish: "notebook",
    nominativeSingular: {
      adjective: "красная",
      noun: "тетрадь",
      phrase: "красная тетрадь",
    },
    genitiveSingular: {
      adjective: "красной",
      noun: "тетради",
      phrase: "красной тетради",
    },
    genitivePlural: {
      adjective: "красных",
      noun: "тетрадей",
      phrase: "красных тетрадей",
    },
  },
  {
    id: "chernaya-sumka",
    gender: "feminine",
    adjectiveLemma: "чёрный",
    adjectiveEnglish: "black",
    nounEnglish: "bag",
    nominativeSingular: {
      adjective: "чёрная",
      noun: "сумка",
      phrase: "чёрная сумка",
    },
    genitiveSingular: {
      adjective: "чёрной",
      noun: "сумки",
      phrase: "чёрной сумки",
    },
    genitivePlural: {
      adjective: "чёрных",
      noun: "сумок",
      phrase: "чёрных сумок",
    },
  },
  {
    id: "sinyaya-ruchka",
    gender: "feminine",
    adjectiveLemma: "синий",
    adjectiveEnglish: "dark blue",
    nounEnglish: "pen",
    nominativeSingular: {
      adjective: "синяя",
      noun: "ручка",
      phrase: "синяя ручка",
    },
    genitiveSingular: {
      adjective: "синей",
      noun: "ручки",
      phrase: "синей ручки",
    },
    genitivePlural: {
      adjective: "синих",
      noun: "ручек",
      phrase: "синих ручек",
    },
  },
  {
    id: "belaya-doska",
    gender: "feminine",
    adjectiveLemma: "белый",
    adjectiveEnglish: "white",
    nounEnglish: "board",
    nominativeSingular: {
      adjective: "белая",
      noun: "доска",
      phrase: "белая доска",
    },
    genitiveSingular: {
      adjective: "белой",
      noun: "доски",
      phrase: "белой доски",
    },
    genitivePlural: {
      adjective: "белых",
      noun: "досок",
      phrase: "белых досок",
    },
  },
  {
    id: "novaya-zaryadka",
    gender: "feminine",
    adjectiveLemma: "новый",
    adjectiveEnglish: "new",
    nounEnglish: "charger",
    nominativeSingular: {
      adjective: "новая",
      noun: "зарядка",
      phrase: "новая зарядка",
    },
    genitiveSingular: {
      adjective: "новой",
      noun: "зарядки",
      phrase: "новой зарядки",
    },
    genitivePlural: {
      adjective: "новых",
      noun: "зарядок",
      phrase: "новых зарядок",
    },
  },
  {
    id: "krasnyy-koshelyok",
    gender: "masculine",
    adjectiveLemma: "красный",
    adjectiveEnglish: "red",
    nounEnglish: "wallet",
    nominativeSingular: {
      adjective: "красный",
      noun: "кошелёк",
      phrase: "красный кошелёк",
    },
    genitiveSingular: {
      adjective: "красного",
      noun: "кошелька",
      phrase: "красного кошелька",
    },
    genitivePlural: {
      adjective: "красных",
      noun: "кошельков",
      phrase: "красных кошельков",
    },
  },
  {
    id: "siniy-karandash",
    gender: "masculine",
    adjectiveLemma: "синий",
    adjectiveEnglish: "dark blue",
    nounEnglish: "pencil",
    nominativeSingular: {
      adjective: "синий",
      noun: "карандаш",
      phrase: "синий карандаш",
    },
    genitiveSingular: {
      adjective: "синего",
      noun: "карандаша",
      phrase: "синего карандаша",
    },
    genitivePlural: {
      adjective: "синих",
      noun: "карандашей",
      phrase: "синих карандашей",
    },
  },
  {
    id: "zelyonyy-ryukzak",
    gender: "masculine",
    adjectiveLemma: "зелёный",
    adjectiveEnglish: "green",
    nounEnglish: "backpack",
    nominativeSingular: {
      adjective: "зелёный",
      noun: "рюкзак",
      phrase: "зелёный рюкзак",
    },
    genitiveSingular: {
      adjective: "зелёного",
      noun: "рюкзака",
      phrase: "зелёного рюкзака",
    },
    genitivePlural: {
      adjective: "зелёных",
      noun: "рюкзаков",
      phrase: "зелёных рюкзаков",
    },
  },
  {
    id: "novyy-telefon",
    gender: "masculine",
    adjectiveLemma: "новый",
    adjectiveEnglish: "new",
    nounEnglish: "phone",
    nominativeSingular: {
      adjective: "новый",
      noun: "телефон",
      phrase: "новый телефон",
    },
    genitiveSingular: {
      adjective: "нового",
      noun: "телефона",
      phrase: "нового телефона",
    },
    genitivePlural: {
      adjective: "новых",
      noun: "телефонов",
      phrase: "новых телефонов",
    },
  },
  {
    id: "korichnevyy-stol",
    gender: "masculine",
    adjectiveLemma: "коричневый",
    adjectiveEnglish: "brown",
    nounEnglish: "table/desk",
    nominativeSingular: {
      adjective: "коричневый",
      noun: "стол",
      phrase: "коричневый стол",
    },
    genitiveSingular: {
      adjective: "коричневого",
      noun: "стола",
      phrase: "коричневого стола",
    },
    genitivePlural: {
      adjective: "коричневых",
      noun: "столов",
      phrase: "коричневых столов",
    },
  },
  {
    id: "beloe-okno",
    gender: "neuter",
    adjectiveLemma: "белый",
    adjectiveEnglish: "white",
    nounEnglish: "window",
    nominativeSingular: {
      adjective: "белое",
      noun: "окно",
      phrase: "белое окно",
    },
    genitiveSingular: {
      adjective: "белого",
      noun: "окна",
      phrase: "белого окна",
    },
    genitivePlural: {
      adjective: "белых",
      noun: "окон",
      phrase: "белых окон",
    },
  },
  {
    id: "sinee-okno",
    gender: "neuter",
    adjectiveLemma: "синий",
    adjectiveEnglish: "dark blue",
    nounEnglish: "window",
    nominativeSingular: {
      adjective: "синее",
      noun: "окно",
      phrase: "синее окно",
    },
    genitiveSingular: {
      adjective: "синего",
      noun: "окна",
      phrase: "синего окна",
    },
    genitivePlural: {
      adjective: "синих",
      noun: "окон",
      phrase: "синих окон",
    },
  },
  {
    id: "novoe-slovo",
    gender: "neuter",
    adjectiveLemma: "новый",
    adjectiveEnglish: "new",
    nounEnglish: "word",
    nominativeSingular: {
      adjective: "новое",
      noun: "слово",
      phrase: "новое слово",
    },
    genitiveSingular: {
      adjective: "нового",
      noun: "слова",
      phrase: "нового слова",
    },
    genitivePlural: {
      adjective: "новых",
      noun: "слов",
      phrase: "новых слов",
    },
  },
  {
    id: "russkiy-roman",
    gender: "masculine",
    adjectiveLemma: "русский",
    adjectiveEnglish: "Russian",
    nounEnglish: "novel",
    nominativeSingular: {
      adjective: "русский",
      noun: "роман",
      phrase: "русский роман",
    },
    genitiveSingular: {
      adjective: "русского",
      noun: "романа",
      phrase: "русского романа",
    },
    genitivePlural: {
      adjective: "русских",
      noun: "романов",
      phrase: "русских романов",
    },
  },
  {
    id: "interesnaya-kniga",
    gender: "feminine",
    adjectiveLemma: "интересный",
    adjectiveEnglish: "interesting",
    nounEnglish: "book",
    nominativeSingular: {
      adjective: "интересная",
      noun: "книга",
      phrase: "интересная книга",
    },
    genitiveSingular: {
      adjective: "интересной",
      noun: "книги",
      phrase: "интересной книги",
    },
    genitivePlural: {
      adjective: "интересных",
      noun: "книг",
      phrase: "интересных книг",
    },
  },
  {
    id: "novyye-nozhnitsy",
    gender: "plural",
    adjectiveLemma: "новый",
    adjectiveEnglish: "new",
    nounEnglish: "scissors",
    nominativeSingular: {
      adjective: "новые",
      noun: "ножницы",
      phrase: "новые ножницы",
    },
    // Plural-only noun: there is no singular genitive. 2–4 is not generated for this pair.
    // TODO: 2–4 with pluralia tantum (двое ножниц / две пары ножниц) is left out until the course form is fixed.
    genitiveSingular: {
      adjective: "новых",
      noun: "ножниц",
      phrase: "новых ножниц",
    },
    genitivePlural: {
      adjective: "новых",
      noun: "ножниц",
      phrase: "новых ножниц",
    },
  },
];

function numeralForCue(cue: QuantityCue, gender: NounGender): string {
  if (cue.kind === "1") {
    if (gender === "plural") return "одни";
    if (gender === "feminine") return "одна";
    if (gender === "neuter") return "одно";
    return "один";
  }
  if (cue.kind === "2-4" && cue.label === "2") {
    return gender === "feminine" ? "две" : "два";
  }
  return cue.lead;
}

function englishForItem(cue: QuantityCue, pair: GenitivePair): string {
  const adj = pair.adjectiveEnglish;
  const noun = pair.gender === "plural" ? pair.nounEnglish : `${pair.nounEnglish}s`;
  switch (cue.kind) {
    case "1":
      return pair.gender === "plural" ? `a pair of ${adj} ${pair.nounEnglish}` : `one ${adj} ${pair.nounEnglish}`;
    case "2-4":
      return `${cue.label} ${adj} ${noun}`;
    case "5+":
      return `five ${adj} ${noun}`;
    case "mnogo":
      return `many ${adj} ${noun}`;
    case "net":
      return `no ${adj} ${noun}`;
    default:
      return `${adj} ${pair.nounEnglish}`;
  }
}

function caseHintFor(kind: QuantityKind, gender: NounGender): string {
  switch (kind) {
    case "1":
      return gender === "plural"
        ? "одни takes nominative plural"
        : "Nominative singular for adjective and noun";
    case "2-4":
      return gender === "feminine"
        ? "Nominative plural adjective (usual) + genitive singular noun"
        : "Genitive plural adjective + genitive singular noun";
    case "5+":
    case "mnogo":
    case "net":
      return "Genitive plural for adjective and noun";
    default:
      return "";
  }
}

function nominativePluralAdjective(genitivePluralAdjective: string): string {
  if (genitivePluralAdjective.endsWith("ых")) return `${genitivePluralAdjective.slice(0, -2)}ые`;
  if (genitivePluralAdjective.endsWith("их")) return `${genitivePluralAdjective.slice(0, -2)}ие`;
  return genitivePluralAdjective;
}

function buildAccepted(cue: QuantityCue, pair: GenitivePair): string[] {
  const lead = numeralForCue(cue, pair.gender);
  if (cue.kind === "1") return [`${lead} ${pair.nominativeSingular.phrase}`];
  if (cue.kind === "2-4") {
    const withGenitiveAdjective = `${lead} ${pair.genitivePlural.adjective} ${pair.genitiveSingular.noun}`;
    if (pair.gender !== "feminine") return [withGenitiveAdjective];
    const usual = `${lead} ${nominativePluralAdjective(pair.genitivePlural.adjective)} ${pair.genitiveSingular.noun}`;
    return [usual, withGenitiveAdjective];
  }
  return [`${lead} ${pair.genitivePlural.phrase}`];
}

export function buildGenitivePracticeItems(): GenitivePracticeItem[] {
  const items: GenitivePracticeItem[] = [];
  for (const pair of genitivePairs) {
    for (const cue of quantityCues) {
      if (pair.gender === "plural" && cue.kind === "2-4") continue;
      const accepted = buildAccepted(cue, pair);
      items.push({
        id: `${pair.id}:${cue.kind}:${cue.slug}`,
        pairId: pair.id,
        kind: cue.kind,
        cueLabel: cue.label,
        lead: numeralForCue(cue, pair.gender),
        gender: pair.gender,
        adjectiveLemma: pair.adjectiveLemma,
        adjectiveEnglish: pair.adjectiveEnglish,
        nounNominative: pair.nominativeSingular.noun,
        nounEnglish: pair.nounEnglish,
        answer: accepted[0],
        accepted,
        answerEn: englishForItem(cue, pair),
        caseHint: caseHintFor(cue.kind, pair.gender),
      });
    }
  }
  return items;
}

export const genitivePracticeItems = buildGenitivePracticeItems();

export function normalizeGenitiveAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/\s+/g, " ");
}

export function isGenitiveAnswerCorrect(given: string, expected: string): boolean {
  const normalizedGiven = normalizeGenitiveAnswer(given);
  const normalizedExpected = normalizeGenitiveAnswer(expected);
  if (normalizedGiven === normalizedExpected) return true;
  // Accept ё/е already handled; also allow digit cue replaced by spelled numeral only in expected.
  return false;
}

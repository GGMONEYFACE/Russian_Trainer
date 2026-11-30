export type Gender = "masculine" | "feminine" | "neuter" | "plural";
export type CaseKey =
  | "nominative"
  | "genitive"
  | "dative"
  | "accusative"
  | "instrumental"
  | "prepositional";

export type CaseAnswer = {
  adjective: string[];
  noun: string[];
};

export type CaseExample = {
  form: string;
  gloss: string;
};

export type CaseDefinition = {
  label: string;
  hint: string;
  answers: Record<Gender, CaseAnswer>;
  examples: Record<Gender, CaseExample[]>;
};

export const genders: Gender[] = ["masculine", "feminine", "neuter", "plural"];

const m = (adjective: string[], noun: string[]): CaseAnswer => ({ adjective, noun });

export const cases: Record<CaseKey, CaseDefinition> = {
  nominative: {
    label: "Nominative",
    hint: "Dictionary form. Classes: стол / музей / словарь; книга / неделя / тетрадь; окно / море / занятие.",
    answers: {
      masculine: m(["ый", "ой", "ий"], ["", "—", "й", "ь"]),
      feminine: m(["ая", "яя"], ["а", "я", "ь"]),
      neuter: m(["ое", "ее"], ["о", "е"]),
      plural: m(["ые", "ие"], ["ы", "и", "а", "я"]),
    },
    examples: {
      masculine: [
        { form: "стол", gloss: "table" },
        { form: "музей", gloss: "museum" },
        { form: "словарь", gloss: "dictionary" },
      ],
      feminine: [
        { form: "книга", gloss: "book" },
        { form: "неделя", gloss: "week" },
        { form: "тетрадь", gloss: "notebook" },
      ],
      neuter: [
        { form: "окно", gloss: "window" },
        { form: "море", gloss: "sea" },
        { form: "занятие", gloss: "class" },
      ],
      plural: [
        { form: "столы", gloss: "tables" },
        { form: "книги", gloss: "books" },
        { form: "окна", gloss: "windows" },
      ],
    },
  },
  genitive: {
    label: "Genitive",
    hint: "Often “of/from”. -ия takes -и (станции). -ий and -ие take -я (санатория, занятия).",
    answers: {
      masculine: m(["ого", "его"], ["а", "я"]),
      feminine: m(["ой", "ей"], ["ы", "и"]),
      neuter: m(["ого", "его"], ["а", "я"]),
      plural: m(["ых", "их"], ["ов", "ев", "ей", "ий", "", "—"]),
    },
    examples: {
      masculine: [
        { form: "стола", gloss: "of the table" },
        { form: "музея", gloss: "of the museum" },
        { form: "словаря", gloss: "of the dictionary" },
      ],
      feminine: [
        { form: "книги", gloss: "of the book" },
        { form: "недели", gloss: "of the week" },
        { form: "тетради", gloss: "of the notebook" },
      ],
      neuter: [
        { form: "окна", gloss: "of the window" },
        { form: "моря", gloss: "of the sea" },
        { form: "занятия", gloss: "of the class" },
      ],
      plural: [
        { form: "столов", gloss: "of the tables" },
        { form: "тетрадей", gloss: "of the notebooks" },
        { form: "окон", gloss: "of the windows" },
      ],
    },
  },
  dative: {
    label: "Dative",
    hint: "Often “to/for”. Feminine -ь and -ия take -и (тетради, станции), not -е.",
    answers: {
      masculine: m(["ому", "ему"], ["у", "ю"]),
      feminine: m(["ой", "ей"], ["е", "и"]),
      neuter: m(["ому", "ему"], ["у", "ю"]),
      plural: m(["ым", "им"], ["ам", "ям"]),
    },
    examples: {
      masculine: [
        { form: "столу", gloss: "to the table" },
        { form: "музею", gloss: "to the museum" },
        { form: "словарю", gloss: "to the dictionary" },
      ],
      feminine: [
        { form: "книге", gloss: "to the book" },
        { form: "неделе", gloss: "to the week" },
        { form: "тетради", gloss: "to the notebook" },
      ],
      neuter: [
        { form: "окну", gloss: "to the window" },
        { form: "морю", gloss: "to the sea" },
        { form: "занятию", gloss: "to the class" },
      ],
      plural: [
        { form: "столам", gloss: "to the tables" },
        { form: "книгам", gloss: "to the books" },
      ],
    },
  },
  accusative: {
    label: "Accusative",
    hint: "Direct object. Inanimate masculine matches the nominative (вижу стол). Animate masculine matches the genitive (вижу студента). Feminine -ь stays -ь (вижу тетрадь).",
    answers: {
      masculine: m(["ый", "ой", "ий", "ого", "его"], ["", "—", "й", "ь", "а", "я"]),
      feminine: m(["ую", "юю"], ["у", "ю", "ь"]),
      neuter: m(["ое", "ее"], ["о", "е"]),
      plural: m(["ые", "ие", "ых", "их"], ["ы", "и", "а", "я", "ов", "ев", "ей", "", "—"]),
    },
    examples: {
      masculine: [
        { form: "стол", gloss: "inanimate, like nominative" },
        { form: "студента", gloss: "animate, like genitive" },
        { form: "музей", gloss: "inanimate -й" },
        { form: "словарь", gloss: "inanimate -ь" },
      ],
      feminine: [
        { form: "книгу", gloss: "the book" },
        { form: "неделю", gloss: "the week" },
        { form: "тетрадь", gloss: "the notebook" },
      ],
      neuter: [
        { form: "окно", gloss: "the window" },
        { form: "море", gloss: "the sea" },
        { form: "занятие", gloss: "the class" },
      ],
      plural: [
        { form: "столы", gloss: "inanimate plural" },
        { form: "студентов", gloss: "animate plural" },
      ],
    },
  },
  instrumental: {
    label: "Instrumental",
    hint: "Often “with/by”. словарь → словарём.",
    answers: {
      masculine: m(["ым", "им"], ["ом", "ем", "ём"]),
      feminine: m(["ой", "ей"], ["ой", "ей", "ью"]),
      neuter: m(["ым", "им"], ["ом", "ем"]),
      plural: m(["ыми", "ими"], ["ами", "ями"]),
    },
    examples: {
      masculine: [
        { form: "столом", gloss: "with the table" },
        { form: "музеем", gloss: "with the museum" },
        { form: "словарём", gloss: "with the dictionary" },
      ],
      feminine: [
        { form: "книгой", gloss: "with the book" },
        { form: "неделей", gloss: "with the week" },
        { form: "тетрадью", gloss: "with the notebook" },
      ],
      neuter: [
        { form: "окном", gloss: "with the window" },
        { form: "морем", gloss: "with the sea" },
        { form: "занятием", gloss: "with the class" },
      ],
      plural: [
        { form: "столами", gloss: "with the tables" },
        { form: "окнами", gloss: "with the windows" },
      ],
    },
  },
  prepositional: {
    label: "Prepositional",
    hint: "After в/на/о for location or topic. -ий/-ия/-ие take -ии (о санатории, о станции, о занятии). время is irregular: о времени.",
    answers: {
      masculine: m(["ом", "ем"], ["е", "ии"]),
      feminine: m(["ой", "ей"], ["е", "и", "ии"]),
      neuter: m(["ом", "ем"], ["е", "ии"]),
      plural: m(["ых", "их"], ["ах", "ях"]),
    },
    examples: {
      masculine: [
        { form: "о столе", gloss: "about the table" },
        { form: "о музее", gloss: "about the museum" },
        { form: "о словаре", gloss: "about the dictionary" },
        { form: "о санатории", gloss: "-ий → -ии" },
      ],
      feminine: [
        { form: "о книге", gloss: "about the book" },
        { form: "о неделе", gloss: "about the week" },
        { form: "о тетради", gloss: "-ь → -и" },
        { form: "о станции", gloss: "-ия → -ии" },
      ],
      neuter: [
        { form: "об окне", gloss: "about the window" },
        { form: "о море", gloss: "about the sea" },
        { form: "о занятии", gloss: "-ие → -ии" },
        { form: "о времени", gloss: "время is irregular" },
      ],
      plural: [
        { form: "о столах", gloss: "about the tables" },
        { form: "о книгах", gloss: "about the books" },
      ],
    },
  },
};

export const caseOrder = Object.keys(cases) as CaseKey[];

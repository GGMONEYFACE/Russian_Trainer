export function gradeHeroEnding(raw: string): { correct: boolean; message: string } {
  const ending = raw.trim().toLocaleLowerCase("ru").replace(/ё/g, "е").replace(/^-/, "");
  if (ending === "ая") {
    return { correct: true, message: "Right — книга is feminine, so -ая" };
  }
  return { correct: false, message: "Not quite: книга is feminine, so -ая" };
}

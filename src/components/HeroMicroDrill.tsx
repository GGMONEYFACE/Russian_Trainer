"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { gradeHeroEnding } from "@/lib/heroDrill";

const chips = ["ый", "ая", "ое", "ые"];

export function HeroMicroDrill() {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<{ correct: boolean; message: string } | null>(null);

  function check(raw: string) {
    const ending = raw.replace(/^-/, "");
    setValue(ending);
    setResult(gradeHeroEnding(ending));
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    check(value);
  }

  return (
    <form className="micro-drill" onSubmit={onSubmit}>
      <p className="micro-drill__hint">Match the ending to книга (f.) — book.</p>
      <p>
        <span lang="ru">красн</span>
        <input
          aria-label="Adjective ending"
          lang="ru"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setResult(null);
          }}
          placeholder="—"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
        <span lang="ru"> книга</span>
      </p>
      <div className="micro-drill__chips" role="group" aria-label="Ending choices">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            className={`ending-tile${value === chip ? " is-selected" : ""}`}
            aria-pressed={value === chip}
            onClick={() => check(chip)}
          >
            -{chip}
          </button>
        ))}
      </div>
      <button type="submit" className={`btn btn--ghost${value ? " is-armed" : ""}`}>
        Check
      </button>
      {result ? (
        <p className={`micro-drill__result ${result.correct ? "is-good" : "is-bad"}`}>{result.message}</p>
      ) : null}
    </form>
  );
}

"use client";

import { useState } from "react";
import type { FormEvent } from "react";

const chips = ["ый", "ая", "ое", "ые"];

function gradeEnding(raw: string) {
  const ending = raw.trim().toLowerCase().replace(/ё/g, "е").replace(/^-/, "");
  return ending === "ая"
    ? "книга is feminine, so красный takes -ая."
    : "книга is feminine. The ending is -ая.";
}

export function HeroMicroDrill() {
  const [value, setValue] = useState("");
  const [result, setResult] = useState("");

  function check(raw: string) {
    setValue(raw.replace(/^-/, ""));
    setResult(gradeEnding(raw));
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
          onChange={(event) => setValue(event.target.value)}
          placeholder="—"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
        <span lang="ru"> книга</span>
      </p>
      <div className="micro-drill__chips" role="group" aria-label="Ending choices">
        {chips.map((chip) => (
          <button key={chip} type="button" className="ending-tile" onClick={() => check(chip)}>
            -{chip}
          </button>
        ))}
      </div>
      <button type="submit" className="btn btn--ghost">
        Check
      </button>
      {result ? <p className="micro-drill__result">{result}</p> : null}
    </form>
  );
}

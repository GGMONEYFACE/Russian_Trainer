"use client";

import { useState } from "react";
import type { FormEvent } from "react";

export function HeroMicroDrill() {
  const [value, setValue] = useState("");
  const [result, setResult] = useState("");

  function check(event: FormEvent) {
    event.preventDefault();
    const ending = value.trim().toLowerCase().replace(/ё/g, "е").replace(/^-/, "");
    setResult(
      ending === "ая"
        ? "книга is feminine, so красный takes -ая."
        : "книга is feminine. The ending is -ая.",
    );
  }

  return (
    <form className="micro-drill" onSubmit={check}>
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
      <button type="submit" className="btn btn--ghost">
        Check
      </button>
      {result ? <p className="micro-drill__result">{result}</p> : null}
    </form>
  );
}

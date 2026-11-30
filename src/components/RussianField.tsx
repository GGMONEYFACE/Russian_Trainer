"use client";

import { useRef, type RefObject } from "react";
import { transliterateToRussian } from "@/lib/russian";

const keys = ["ё", "ы", "ь", "ъ", "й"];

export function RussianField({
  id,
  label,
  value,
  onChange,
  placeholder,
  disabled,
  transliterate,
  inputRef,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  transliterate?: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
}) {
  const localRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? localRef;
  const preview = transliterate ? transliterateToRussian(value) : "";

  function insert(char: string) {
    const input = ref.current;
    if (!input || disabled) {
      onChange(value + char);
      return;
    }
    const start = input.selectionStart ?? value.length;
    const end = input.selectionEnd ?? value.length;
    const next = value.slice(0, start) + char + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      input.focus();
      const caret = start + char.length;
      input.setSelectionRange(caret, caret);
    });
  }

  return (
    <div className="russian-field">
      <label htmlFor={id}>{label}</label>
      <input
        ref={ref}
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="cyrillic-keys" role="group" aria-label="Cyrillic letters">
        {keys.map((key) => (
          <button key={key} type="button" className="cyrillic-key" disabled={disabled} onClick={() => insert(key)}>
            {key}
          </button>
        ))}
      </div>
      {transliterate && preview && preview !== value.trim() ? (
        <p className="muted russian-field__preview">Will check: {preview}</p>
      ) : null}
    </div>
  );
}

export function answerFromField(value: string, transliterate: boolean) {
  return transliterate ? transliterateToRussian(value) : value;
}

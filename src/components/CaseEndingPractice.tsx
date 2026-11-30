"use client";

import { useState } from "react";
import Link from "next/link";
import { recordCaseRound } from "@/app/actions/progress";
import { rememberMiss } from "@/lib/misses";
import { recordDrill } from "@/lib/progress";
import { DrillOptions, useDrillSettings } from "@/components/DrillOptions";
import { gradeAnswer } from "@/lib/gradeAnswer";
import { signInLine } from "@/lib/learnerCopy";
import {
  cases,
  caseOrder,
  genders,
  type CaseKey,
  type Gender,
} from "@/data/caseEndings";

type EndingField = "adjective" | "noun";

const endingChoices = [
  "—",
  "а",
  "я",
  "ы",
  "и",
  "у",
  "ю",
  "е",
  "ом",
  "ем",
  "ой",
  "ей",
  "ого",
  "его",
  "ому",
  "ему",
  "ым",
  "им",
  "ую",
  "юю",
  "ое",
  "ее",
  "ый",
  "ий",
  "ая",
  "яя",
  "ью",
  "ь",
];

function insertIntoFocusedInput(letter: string) {
  const input = document.activeElement;
  if (!(input instanceof HTMLInputElement)) return;
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  const next = input.value.slice(0, start) + letter + input.value.slice(end);
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, next);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  const cursor = start + letter.length;
  input.setSelectionRange(cursor, cursor);
}

function choicesFor(answers: string[]) {
  return [...new Set([...answers.map((answer) => answer || "—"), ...endingChoices])];
}

export function CaseEndingPractice({
  initialCase = "nominative",
  lockCase = false,
  signedIn = false,
  assignmentTitle,
}: {
  initialCase?: CaseKey;
  lockCase?: boolean;
  signedIn?: boolean;
  assignmentTitle?: string;
}) {
  const { settings, update } = useDrillSettings();
  const [hintUsed, setHintUsed] = useState(false);
  const visibleCases: CaseKey[] = lockCase ? [initialCase] : caseOrder;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Partial<Record<CaseKey, boolean>>>({});
  const [multipleChoice, setMultipleChoice] = useState(false);
  const [note, setNote] = useState("");

  const answerKey = (caseKey: CaseKey, gender: Gender, field: EndingField) =>
    `${caseKey}-${gender}-${field}`;

  function gradeCell(caseKey: CaseKey, gender: Gender, field: EndingField, value: string) {
    return gradeAnswer({
      questionId: `case:${caseKey}:${gender}:${field}`,
      submitted: value,
      settings,
    });
  }

  function scoreFor(caseKey: CaseKey) {
    return genders.reduce(
      (count, gender) =>
        count +
        Number(gradeCell(caseKey, gender, "adjective", answers[answerKey(caseKey, gender, "adjective")] ?? "")?.correct) +
        Number(gradeCell(caseKey, gender, "noun", answers[answerKey(caseKey, gender, "noun")] ?? "")?.correct),
      0,
    );
  }

  function updateAnswer(caseKey: CaseKey, gender: Gender, field: EndingField, value: string) {
    setAnswers((current) => ({ ...current, [answerKey(caseKey, gender, field)]: value }));
    setChecked((current) => ({ ...current, [caseKey]: false }));
  }

  async function checkAnswers(caseKey: CaseKey) {
    setChecked((current) => ({ ...current, [caseKey]: true }));
    const definition = cases[caseKey];
    const cells = genders.flatMap((gender) =>
      (["adjective", "noun"] as EndingField[]).map((field) => {
        const value = answers[answerKey(caseKey, gender, field)] ?? "";
        const graded = gradeCell(caseKey, gender, field, value);
        return {
          questionKey: `case:${caseKey}:${gender}:${field}`,
          practiceId: `case-endings:${caseKey}`,
          prompt: `${definition.label}: ${gender} ${field}`,
          detail: hintUsed ? `${gender} ${field} · hint` : `${gender} ${field}`,
          expected: graded?.accepted.join(" / ") ?? "",
          given: value,
          correct: graded?.correct ?? false,
          settings,
        };
      }),
    );
    recordDrill(
      "cases",
      cells.every((cell) => cell.correct),
    );
    if (!signedIn) {
      for (const cell of cells) {
        if (!cell.correct) rememberMiss(cell);
      }
      return;
    }
    try {
      const result = await recordCaseRound({ caseKey, cells });
      if (result.message) setNote(result.message);
    } catch {
      setNote("This chart could not be saved.");
    }
  }

  function resetCase(caseKey: CaseKey) {
    setAnswers((current) => {
      const next = { ...current };
      for (const gender of genders) {
        delete next[answerKey(caseKey, gender, "adjective")];
        delete next[answerKey(caseKey, gender, "noun")];
      }
      return next;
    });
    setChecked((current) => ({ ...current, [caseKey]: false }));
    setNote("");
  }

  function toggleMultipleChoice(enabled: boolean) {
    setMultipleChoice(enabled);
    setAnswers({});
    setChecked({});
    setNote("");
  }

  const total = genders.length * 2;

  return (
    <div className="case-practice">
      <div className="case-practice__toolbar">
        {lockCase ? (
          <p className="field">
            <span>Case</span>
            <strong>{cases[initialCase].label}</strong>
          </p>
        ) : (
          <nav className="case-jump" aria-label="Cases">
            {caseOrder.map((caseKey) => (
              <a key={caseKey} href={`#case-${caseKey}`}>
                {cases[caseKey].label}
              </a>
            ))}
          </nav>
        )}
        <DrillOptions settings={settings} onChange={update} />
        <div className="cyrillic-keys" role="group" aria-label="Cyrillic letters">
          {["ё", "ы", "ь", "ъ", "й"].map((letter) => (
            <button
              key={letter}
              type="button"
              className="cyrillic-key"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => insertIntoFocusedInput(letter)}
            >
              {letter}
            </button>
          ))}
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={multipleChoice}
            onChange={(event) => toggleMultipleChoice(event.target.checked)}
          />
          <span>Multiple choice</span>
        </label>
      </div>
      {assignmentTitle ? <p className="prompt__eyebrow">Assigned · {assignmentTitle}</p> : null}
      {!signedIn ? (
        <p className="muted">
          <Link href="/login?next=/practice/case-endings">Sign in</Link>
          {signInLine.slice("Sign in".length)}
        </p>
      ) : null}
      {note ? <p className="form-success">{note}</p> : null}

      <details
        className="hint-drawer"
        onToggle={(event) => {
          if (event.currentTarget.open) setHintUsed(true);
        }}
      >
        <summary>Ending chart</summary>
        <div className="case-reference-grid">
          {visibleCases.map((caseKey) => (
            <article key={caseKey}>
              <h3>{cases[caseKey].label}</h3>
              <p className="muted">{cases[caseKey].hint}</p>
              <table className="adj-table">
                <tbody>
                  {genders.map((gender) => (
                    <tr key={gender}>
                      <th scope="row">
                        {gender}
                        <div className="muted">
                          {cases[caseKey].examples[gender].map((example) => example.form).join(" · ")}
                        </div>
                      </th>
                      <td>{cases[caseKey].answers[gender].adjective.join(" / ")}</td>
                      <td>
                        {cases[caseKey].answers[gender].noun.map((ending) => ending || "—").join(" / ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </article>
          ))}
        </div>
      </details>

      {visibleCases.map((caseKey) => {
        const definition = cases[caseKey];
        const isChecked = Boolean(checked[caseKey]);
        return (
          <section className="case-chart" id={`case-${caseKey}`} key={caseKey}>
            <div className="case-chart__heading">
              <div>
                <h2>{definition.label}</h2>
                <p className="muted">{definition.hint}</p>
              </div>
              <span className="muted">
                {isChecked ? `${scoreFor(caseKey)}/${total} correct` : "Adjective and noun"}
              </span>
            </div>

            <div className="table-scroll">
            <table className="adj-table case-chart__table">
              <thead>
                <tr>
                  <th scope="col"> </th>
                  <th scope="col">Adjectives</th>
                  <th scope="col">Nouns</th>
                </tr>
              </thead>
              <tbody>
                {genders.map((gender) => (
                  <tr key={gender}>
                    <th scope="row">
                      {gender}
                      <div className="muted">
                        {definition.examples[gender].map((example) => example.form).join(" · ")}
                      </div>
                    </th>
                    {(["adjective", "noun"] as EndingField[]).map((field) => {
                      const key = answerKey(caseKey, gender, field);
                      const value = answers[key] ?? "";
                      const expectedEndings = definition.answers[gender][field];
                      const graded = isChecked ? gradeCell(caseKey, gender, field, value) : null;
                      const correct = graded?.correct ?? false;
                      const warning = graded?.warning ?? "";
                      return (
                        <td key={field}>
                          {multipleChoice ? (
                            <select
                              className={
                                isChecked
                                  ? correct
                                    ? "case-answer--correct"
                                    : "case-answer--wrong"
                                  : ""
                              }
                              value={value}
                              onChange={(event) =>
                                updateAnswer(caseKey, gender, field, event.target.value)
                              }
                              aria-label={`${definition.label} ${gender} ${field} ending`}
                              aria-invalid={isChecked && !correct}
                            >
                              <option value="">Choose an ending</option>
                              {choicesFor(definition.answers[gender][field]).map((ending) => (
                                <option key={ending} value={ending}>
                                  {ending}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              className={
                                isChecked
                                  ? correct
                                    ? "case-answer--correct"
                                    : "case-answer--wrong"
                                  : ""
                              }
                              type="text"
                              value={value}
                              onChange={(event) =>
                                updateAnswer(caseKey, gender, field, event.target.value)
                              }
                              placeholder="enter ending"
                              aria-label={`${definition.label} ${gender} ${field} ending`}
                              aria-invalid={isChecked && !correct}
                            />
                          )}
                          {isChecked && !correct && (
                            <small className="case-answer__expected">
                              Expected:{" "}
                              {expectedEndings.map((ending) => ending || "—").join(" / ")}
                              . {graded?.explanation}
                            </small>
                          )}
                          {warning ? <small className="rule-explain">{warning}</small> : null}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>

            <div className="cta-row case-chart__actions">
              <button type="button" className="btn btn--primary" onClick={() => checkAnswers(caseKey)}>
                Check {definition.label}
              </button>
              <button type="button" className="btn btn--ghost-dark" onClick={() => resetCase(caseKey)}>
                Reset
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { finishLevelRound, recordAttempt } from "@/app/actions/progress";
import { adjectiveEndingTiles } from "@/data/morphemes";
import { EndingChart } from "@/components/EndingChart";
import { DrillOptions, useDrillSettings } from "@/components/DrillOptions";
import { MarkedPhrase } from "@/components/MarkedPhrase";
import { answerFromField, RussianField } from "@/components/RussianField";
import type { Gender, Level1Data, PracticeItem } from "@/lib/types";
import { explainAgreement, explainNoun } from "@/lib/explain";
import {
  adjectiveEnding,
  adjectiveStem,
  buildChoiceOptions,
  buildPracticeQueue,
  filterPractice,
  mistakenAdjective,
  normalizeEnding,
  shuffle,
} from "@/lib/practice";
import { clearMisses, loadMisses, rememberMiss } from "@/lib/misses";
import {
  loadProgress,
  recordAnswer,
  recordDrill,
  type ProgressState,
} from "@/lib/progress";
import { judgeAnswer } from "@/lib/russian";

type Mode = "agree" | "ending" | "gender" | "mistake";

type RoundResult = {
  item: PracticeItem;
  mode: Mode;
  answer: string;
  correct: boolean;
};

type Props = {
  items: PracticeItem[];
  setOptions: { id: string; title: string }[];
  genderLabels: Record<Gender, { ru: string; en: string }>;
  initialSetId?: string;
  lockSet?: boolean;
  signedIn?: boolean;
  chart?: Pick<Level1Data, "endings" | "genderLabels" | "spellingNote">;
};

export function PracticeDrill({
  items,
  setOptions,
  genderLabels,
  initialSetId = "all",
  lockSet = false,
  signedIn = false,
  chart,
}: Props) {
  const { settings, update } = useDrillSettings();
  const [mode, setMode] = useState<Mode>("ending");
  const [setId, setSetId] = useState(initialSetId);
  // Deterministic first paint so the server HTML already has a card.
  // An empty queue used to render "No items match this filter" before effects ran.
  const [queue, setQueue] = useState<PracticeItem[]>(() =>
    buildPracticeQueue(filterPractice(items, { setId: initialSetId }), false),
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [endingAnswer, setEndingAnswer] = useState("");
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [assignmentNote, setAssignmentNote] = useState("");
  const [hintUsed, setHintUsed] = useState(false);
  const [warning, setWarning] = useState("");
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const answerInputRef = useRef<HTMLInputElement>(null);
  const roundGeneration = useRef(0);

  const pool = useMemo(
    () => filterPractice(items, { setId }),
    [items, setId],
  );

  function startSession(nextPool = pool) {
    roundGeneration.current += 1;
    setAssignmentNote("");
    setRoundResults([]);
    setQueue(buildPracticeQueue(nextPool, true));
    setIndex(0);
    setSelected(null);
    setEndingAnswer("");
    setSessionCorrect(0);
    setSessionTotal(0);
    setHintUsed(false);
    setWarning("");
  }

  function changeSet(nextSetId: string) {
    setSetId(nextSetId);
    startSession(filterPractice(items, { setId: nextSetId }));
  }

  useEffect(() => {
    setProgress(loadProgress());
    if (!signedIn) return;
    const pending = loadMisses();
    if (pending.length === 0) return;
    clearMisses();
    for (const miss of pending) {
      void recordAttempt({ ...miss, correct: false });
    }
  }, [signedIn]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    // Shuffle after mount. The first paint stays deterministic so hydration matches.
    startSession(filterPractice(items, { setId: initialSetId }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const current = queue[index];

  useEffect(() => {
    if (!signedIn || queue.length === 0 || roundResults.length !== queue.length) return;
    const sameRound = roundResults.every(
      (result, resultIndex) => result.item.id === queue[resultIndex]?.id,
    );
    if (!sameRound) return;
    const generation = roundGeneration.current;
    const setForRound = lockSet ? initialSetId : setId;
    void finishLevelRound({ setId: setForRound, total: queue.length })
      .then((result) => {
        if (generation !== roundGeneration.current) return;
        if (result.message) setAssignmentNote(result.message);
      })
      .catch(() => {
        if (generation === roundGeneration.current) {
          setAssignmentNote("This round could not be saved.");
        }
      });
  }, [signedIn, queue, roundResults, setId, lockSet, initialSetId]);

  useEffect(() => {
    if (selected) {
      nextButtonRef.current?.focus();
    }
  }, [selected]);

  useEffect(() => {
    if (current && (mode === "ending" || mode === "mistake") && !selected) {
      const field = answerInputRef.current;
      field?.focus({ preventScroll: true });
      field?.closest(".drill")?.querySelector(".drill__controls")?.scrollIntoView({ block: "start" });
    }
  }, [current, mode, selected]);

  const choices = useMemo(() => {
    if (!current) return [];
    if (mode === "agree") return shuffle(buildChoiceOptions(current));
    if (mode === "ending") return [];
    return shuffle(["masculine", "feminine", "neuter", "plural"] as Gender[]);
  }, [current, mode]);

  async function onChoose(value: string) {
    if (!current || selected) return;
    const expected =
      mode === "gender"
        ? current.gender
        : mode === "agree"
          ? current.correct
          : adjectiveEnding(current.adjective);
    const judged = judgeAnswer(value, expected, settings);
    const correct = judged.correct;
    const detailBase =
      mode === "gender"
        ? "Identify the noun gender"
        : mode === "mistake"
          ? "Find the mistake"
          : mode === "ending"
            ? "Adjective ending"
            : "Choose the adjective";
    if (!signedIn && !correct) {
      rememberMiss({
        questionKey: `level1:${current.id}:${mode}`,
        practiceId: `level1:${current.setId}`,
        prompt: `${current.phraseRu} — ${current.phraseEn}`,
        detail: detailBase,
        expected,
        given: value,
      });
    }
    if (signedIn) {
      try {
        await recordAttempt({
          questionKey: `level1:${current.id}:${mode}`,
          practiceId: `level1:${current.setId}`,
          prompt: `${current.phraseRu} — ${current.phraseEn}`,
          detail: hintUsed ? `${detailBase} · hint` : detailBase,
          expected,
          given: value,
          correct,
        });
      } catch {
        // The question still counts locally if saving fails.
      }
    }
    setSelected(value);
    setWarning(judged.warning);
    setRoundResults((results) => [
      ...results,
      { item: current, mode, answer: value, correct },
    ]);
    setSessionTotal((n) => n + 1);
    if (correct) setSessionCorrect((n) => n + 1);
    setProgress((prev) =>
      recordAnswer(prev ?? loadProgress(), current.id, correct),
    );
    recordDrill("gender", correct);
  }

  function onEndingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!endingAnswer.trim()) return;
    onChoose(normalizeEnding(answerFromField(endingAnswer, settings.transliterate)));
  }

  function next() {
    if (index + 1 >= queue.length) {
      setMode("ending");
      startSession();
      return;
    }
    setIndex((i) => i + 1);
    setMode("ending");
    setSelected(null);
    setEndingAnswer("");
    setHintUsed(false);
    setWarning("");
  }

  if (!current) {
    return (
      <div className="drill empty-drill">
        <p>No items match this filter. Try another set.</p>
        {!lockSet ? (
          <label className="field">
            <span>Set</span>
            <select value={setId} onChange={(e) => changeSet(e.target.value)}>
              <option value="all">All Level 1 sets</option>
              {setOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
    );
  }

  if (roundResults.length === queue.length && queue.length > 0) {
    const correctCount = roundResults.filter((result) => result.correct).length;
    const formsByLemma = new Map<string, PracticeItem[]>();
    const formsByNoun = new Map<string, PracticeItem[]>();
    items.forEach((item) => {
      const forms = formsByLemma.get(item.lemma) ?? [];
      if (!forms.some((form) => form.adjective === item.adjective)) {
        forms.push(item);
      }
      formsByLemma.set(item.lemma, forms);
      const nounForms = formsByNoun.get(item.noun) ?? [];
      if (!nounForms.some((form) => form.adjective === item.adjective)) {
        nounForms.push(item);
      }
      formsByNoun.set(item.noun, nounForms);
    });

    return (
      <div className="drill round-review">
        <div className="round-review__header">
          <p className="prompt__eyebrow">Round complete</p>
          <h2 className="section__title">Your results</h2>
          <p className="section__lede">
            {correctCount} right · {roundResults.length - correctCount} wrong
          </p>
          {assignmentNote ? <p className="section__lede">{assignmentNote}</p> : null}
        </div>
        <div className="round-review__list">
          {roundResults.map((result, resultIndex) => {
            const forms = formsByLemma.get(result.item.lemma) ?? [result.item];
            const nounForms = formsByNoun.get(result.item.noun) ?? [result.item];
            return (
              <article className="round-review__item" key={`${result.item.id}-${resultIndex}`}>
                <div className="round-review__item-header">
                  <strong>Question {resultIndex + 1}</strong>
                  <span className={result.correct ? "review-correct" : "review-wrong"}>
                    {result.correct ? "Right" : "Wrong"}
                  </span>
                </div>
                <p className="round-review__phrase">
                  {result.item.phraseRu} <span>— {result.item.phraseEn}</span>
                </p>
                <dl className="round-review__answers">
                  <div>
                    <dt>Your answer</dt>
                    <dd>{result.answer || "No answer"}</dd>
                  </div>
                  <div>
                    <dt>Correct answer</dt>
                    <dd>
                      {result.mode === "gender"
                        ? result.item.gender
                        : result.mode === "ending"
                          ? adjectiveEnding(result.item.adjective)
                          : result.item.correct}
                    </dd>
                  </div>
                </dl>
                <p className="round-review__forms">
                  <strong>Adjective forms:</strong>{" "}
                  {forms.map((form) => `${form.gender}: ${form.adjective}`).join(" · ")}
                </p>
                <p className="round-review__forms">
                  <strong>Noun forms seen:</strong>{" "}
                  {nounForms.map((form) => `${form.gender}: ${form.noun}`).join(" · ")}
                </p>
              </article>
            );
          })}
        </div>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            setRoundResults([]);
            startSession();
          }}
        >
          Start new round
        </button>
      </div>
    );
  }

  const expectedAnswer =
    mode === "gender"
      ? current.gender
      : mode === "ending"
        ? adjectiveEnding(current.adjective)
        : current.correct;
  const isCorrect = selected !== null && judgeAnswer(selected, expectedAnswer, settings).correct;
  const ruleText =
    selected && !isCorrect
      ? mode === "gender"
        ? explainNoun(current)
        : explainAgreement(current, mode === "ending" ? selected : adjectiveEnding(selected))
      : "";

  return (
    <div className="drill">
      <div className="drill__controls">
        {lockSet ? (
          <p className="field">
            <span>Set</span>
            <strong>
              {setId === "all"
                ? "All Level 1 sets"
                : (setOptions.find((set) => set.id === setId)?.title ?? "Assigned set")}
            </strong>
          </p>
        ) : (
          <label className="field">
            <span>Set</span>
            <select value={setId} onChange={(e) => changeSet(e.target.value)}>
              <option value="all">All Level 1 sets</option>
              {setOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="toggle">
          <input
            type="checkbox"
            checked={mode === "agree"}
            onChange={(event) =>
              setMode(event.target.checked ? "agree" : "ending")
            }
          />
          <span>Multiple choice for this question</span>
        </label>
        <label className="field">
          <span>Other mode</span>
          <select
            value={mode === "agree" || mode === "ending" ? "ending" : mode}
            onChange={(e) => setMode(e.target.value as Mode)}
          >
            <option value="ending">Fill in adjective ending</option>
            <option value="gender">Identify noun gender</option>
            <option value="mistake">Find the mistake</option>
          </select>
        </label>
      </div>
      <DrillOptions settings={settings} onChange={update} />

      <div className="drill__stats">
        <span>
          Card {index + 1} / {queue.length}
        </span>
        <span>
          Session {sessionCorrect}/{sessionTotal}
        </span>
        {progress && (
          <span>
            Streak {progress.streak} · Best {progress.bestStreak}
          </span>
        )}
        {!signedIn && (
          <span>
            <Link href="/login?next=/practice/gender">Sign in</Link> to keep missed questions on your profile.
          </span>
        )}
      </div>

      <div className="prompt" key={current.id + mode}>
        <p className="prompt__eyebrow">
          {current.setTitle}
        </p>
        {mode === "agree" ? (
          <>
            <h2 className="prompt__main">
              <span className="prompt__blank">____</span> {current.noun}
            </h2>
            <p className="prompt__sub">
              Use <strong>{current.lemma}</strong> ({current.lemmaEnglish}) so
              it agrees with the noun.
            </p>
            {settings.showGloss ? <p className="prompt__en">{current.phraseEn}</p> : null}
          </>
        ) : mode === "ending" || mode === "mistake" ? (
          <>
            <h2 className="prompt__main">
              {mode === "mistake" ? (
                <>
                  <s>{mistakenAdjective(current)}</s> {current.noun}
                </>
              ) : (
                <>
                  {adjectiveStem(current.adjective)}
                  <span className="prompt__ending">__</span> {current.noun}
                </>
              )}
            </h2>
            <p className="prompt__sub">
              {mode === "mistake"
                ? "This phrase is wrong. Type the correct adjective ending."
                : settings.quickMode
                  ? "Tap an ending."
                  : "Type the adjective ending."}
            </p>
            {settings.showGloss ? <p className="prompt__en">{current.phraseEn}</p> : null}
          </>
        ) : (
          <>
            <h2 className="prompt__main">{current.noun}</h2>
            <p className="prompt__sub">
              What gender / number is this noun?
            </p>
            <p className="prompt__en">
              Hint phrase: {current.phraseRu}
              {settings.showGloss ? ` — ${current.phraseEn}` : ""}
            </p>
          </>
        )}
      </div>

      {chart ? (
        <details
          className="hint-drawer"
          onToggle={(event) => {
            if (event.currentTarget.open) setHintUsed(true);
          }}
        >
          <summary>Ending chart</summary>
          <EndingChart data={chart} />
        </details>
      ) : null}

      {(mode === "ending" || mode === "mistake") && settings.quickMode ? (
        <div className="ending-tiles" role="group" aria-label="Adjective endings">
          {adjectiveEndingTiles.map((ending) => (
            <button
              key={ending}
              type="button"
              className="ending-tile"
              disabled={Boolean(selected)}
              onClick={() => onChoose(ending)}
            >
              {ending}
            </button>
          ))}
        </div>
      ) : mode === "ending" || mode === "mistake" ? (
        <form className="ending-answer" onSubmit={onEndingSubmit}>
          <RussianField
            id="ending-input"
            label="Adjective ending"
            value={endingAnswer}
            onChange={setEndingAnswer}
            placeholder="ending"
            disabled={Boolean(selected)}
            transliterate={settings.transliterate}
            inputRef={answerInputRef}
          />
          <button
            type="submit"
            className="btn btn--primary"
            disabled={Boolean(selected) || !endingAnswer.trim()}
          >
            Check
          </button>
        </form>
      ) : (
        <div className="choices" role="group" aria-label="Answers">
          {choices.map((choice) => {
            const value = choice;
            const label =
              mode === "agree"
                ? choice
                : `${genderLabels[choice as Gender].en} · ${genderLabels[choice as Gender].ru}`;
            let state = "";
            if (selected) {
              const right =
                mode === "agree" ? current.correct : current.gender;
              if (value === right) state = "is-correct";
              else if (value === selected) state = "is-wrong";
            }
            return (
              <button
                key={String(value)}
                type="button"
                className={`choice ${state}`}
                onClick={() => onChoose(String(value))}
                disabled={Boolean(selected)}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <div className={`feedback ${isCorrect ? "is-good" : "is-bad"}`}>
          <div>
            <p>
              {isCorrect ? "Верно!" : "Не совсем."}{" "}
              <MarkedPhrase phrase={current.phraseRu} />
              {settings.showGloss ? <span> — {current.phraseEn}</span> : null}
            </p>
            {warning ? <p className="rule-explain">{warning}</p> : null}
            {ruleText ? <p className="rule-explain">{ruleText}</p> : null}
          </div>
          <button
            ref={nextButtonRef}
            type="button"
            className="btn btn--primary"
            onClick={next}
          >
            {index + 1 >= queue.length ? "New round" : "Next"}
          </button>
        </div>
      )}
    </div>
  );
}

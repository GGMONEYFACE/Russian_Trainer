"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { finishGenitiveRound, recordAttempt } from "@/app/actions/progress";
import { DrillOptions, useDrillSettings } from "@/components/DrillOptions";
import { MarkedPhrase } from "@/components/MarkedPhrase";
import { answerFromField, RussianField } from "@/components/RussianField";
import {
  pluraliaTantumNote,
  quantityRules,
  type GenitivePracticeItem,
  type QuantityKind,
} from "@/data/genitiveQuantities";
import { phraseEndingTiles } from "@/data/morphemes";
import { explainGenitiveParts } from "@/lib/explain";
import { gradeAnswer } from "@/lib/gradeAnswer";
import { signInLine } from "@/lib/learnerCopy";
import { shuffle } from "@/lib/practice";
import { rememberMiss } from "@/lib/misses";
import { recordDrill } from "@/lib/progress";
import { quickPhrase, quickPhraseFallback } from "@/lib/russian";

type RoundResult = {
  item: GenitivePracticeItem;
  answer: string;
  correct: boolean;
};

const kindFilters: { id: "all" | QuantityKind; label: string }[] = [
  { id: "all", label: "All cues" },
  { id: "1", label: "1" },
  { id: "2-4", label: "2–4" },
  { id: "5+", label: "5+" },
  { id: "mnogo", label: "много" },
  { id: "net", label: "нет" },
];

function itemsForKind(items: GenitivePracticeItem[], kind: "all" | QuantityKind) {
  if (kind === "all") return items;
  return items.filter((item) => item.kind === kind);
}

function buildQueue(items: GenitivePracticeItem[], randomize: boolean, limit = 12) {
  const source = randomize ? shuffle(items) : items;
  const cap = limit <= 0 ? items.length : limit;
  return source.slice(0, Math.min(cap, source.length));
}

export function GenitivePractice({
  items,
  signedIn = false,
  assignmentTitle,
  lockFilter = false,
  initialKind = "all",
}: {
  items: GenitivePracticeItem[];
  signedIn?: boolean;
  assignmentTitle?: string;
  lockFilter?: boolean;
  initialKind?: "all" | QuantityKind;
}) {
  const { settings, update } = useDrillSettings();
  const [kindFilter, setKindFilter] = useState<"all" | QuantityKind>(initialKind);
  // Deterministic first paint so server HTML and hydration match; reshuffle after mount.
  const [sessionLimit, setSessionLimit] = useState(12);
  const [revealed, setRevealed] = useState(false);
  const [queue, setQueue] = useState(() => buildQueue(itemsForKind(items, initialKind), false, 12));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [assignmentNote, setAssignmentNote] = useState("");
  const [hintUsed, setHintUsed] = useState(false);
  const [warning, setWarning] = useState("");
  const [tilePicks, setTilePicks] = useState<string[]>([]);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const answerInputRef = useRef<HTMLInputElement>(null);
  const roundGeneration = useRef(0);
  const didShuffle = useRef(false);

  const pool = useMemo(() => itemsForKind(items, kindFilter), [items, kindFilter]);

  function startSession(nextPool = pool, limit = sessionLimit) {
    roundGeneration.current += 1;
    setAssignmentNote("");
    setRoundResults([]);
    setQueue(buildQueue(nextPool, true, limit));
    setIndex(0);
    setAnswer("");
    setChecked(false);
    setRevealed(false);
    setSessionCorrect(0);
    setSessionTotal(0);
    setHintUsed(false);
    setWarning("");
    setTilePicks([]);
  }

  function changeKindFilter(nextKind: "all" | QuantityKind) {
    setKindFilter(nextKind);
    startSession(itemsForKind(items, nextKind));
  }

  const current = queue[index];

  useEffect(() => {
    if (didShuffle.current) return;
    didShuffle.current = true;
    startSession(itemsForKind(items, initialKind));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!signedIn || queue.length === 0 || roundResults.length !== queue.length) return;
    const sameRound = roundResults.every(
      (result, resultIndex) => result.item.id === queue[resultIndex]?.id,
    );
    if (!sameRound) return;
    const generation = roundGeneration.current;
    void finishGenitiveRound({ total: queue.length })
      .then((result) => {
        if (generation !== roundGeneration.current) return;
        if (result.message) setAssignmentNote(result.message);
      })
      .catch(() => {
        if (generation === roundGeneration.current) {
          setAssignmentNote("This round could not be saved.");
        }
      });
  }, [signedIn, queue, roundResults]);

  useEffect(() => {
    if (checked) nextButtonRef.current?.focus();
  }, [checked]);

  useEffect(() => {
    if (current && !checked) {
      answerInputRef.current?.focus({ preventScroll: true });
      document.querySelector(".page-hero")?.scrollIntoView({ block: "start" });
    }
  }, [current, checked]);

  async function grade(givenRaw: string) {
    if (!current || checked || !givenRaw.trim()) return;
    const given = answerFromField(givenRaw, settings.transliterate);
    const graded = gradeAnswer({
      questionId: `genitive-case:${current.id}`,
      submitted: given,
      settings,
    });
    if (!graded) return;
    const judged = graded;
    if (!signedIn && !judged.correct) {
      rememberMiss({
        questionKey: `genitive-case:${current.id}`,
        practiceId: "genitive-case",
        prompt: `${current.cueLabel} + ${current.adjectiveLemma} + ${current.nounNominative}`,
        detail: current.kind,
        expected: current.accepted.join(" / "),
        given,
      });
    }
    if (signedIn) {
      try {
        await recordAttempt({
          questionKey: `genitive-case:${current.id}`,
          practiceId: "genitive-case",
          prompt: `${current.cueLabel} + ${current.adjectiveLemma} + ${current.nounNominative}`,
          detail: hintUsed ? `${current.kind} · hint` : current.kind,
          expected: graded.accepted.join(" / "),
          given,
          correct: graded.correct,
          settings,
        });
      } catch {
        // Local scoring still counts if saving fails.
      }
    }
    setAnswer(given);
    setWarning(judged.warning);
    setChecked(true);
    setRoundResults((results) => [...results, { item: current, answer: given, correct: judged.correct }]);
    setSessionTotal((n) => n + 1);
    if (judged.correct) setSessionCorrect((n) => n + 1);
    recordDrill("genitive", judged.correct);
  }

  function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void grade(answer);
  }

  function next() {
    setIndex((i) => i + 1);
    setAnswer("");
    setChecked(false);
    setHintUsed(false);
    setWarning("");
    setTilePicks([]);
    setRevealed(false);
  }

  function revealAnswer() {
    if (!current || checked) return;
    setAnswer(current.answer);
    setRevealed(true);
    setChecked(true);
    setRoundResults((results) => [...results, { item: current, answer: current.answer, correct: false }]);
    setSessionTotal((n) => n + 1);
  }

  if (!current) {
    return (
      <div className="drill empty-drill">
        <p>No items match this filter. Try another cue set.</p>
      </div>
    );
  }

  if (roundResults.length === queue.length && queue.length > 0) {
    const correctCount = roundResults.filter((result) => result.correct).length;
    return (
      <div className="drill round-review">
        <div className="round-review__header">
          <p className="prompt__eyebrow">Round complete</p>
          <h2 className="section__title">Your results</h2>
          <p className="section__lede">
            {correctCount} right · {roundResults.length - correctCount} to review
            {roundResults.some((result) => !result.correct)
              ? `. Missed: ${roundResults
                  .filter((result) => !result.correct)
                  .map((result) => result.item.answer)
                  .join("; ")}`
              : ""}
          </p>
          {assignmentNote ? <p className="section__lede">{assignmentNote}</p> : null}
        </div>
        <div className="round-review__list">
          {roundResults.map((result, resultIndex) => (
            <article className="round-review__item" key={`${result.item.id}-${resultIndex}`}>
              <div className="round-review__item-header">
                <strong>Question {resultIndex + 1}</strong>
                <span className={result.correct ? "review-correct" : "review-wrong"}>
                  {result.correct ? "Right" : "Wrong"}
                </span>
              </div>
              <p className="round-review__phrase">
                <span className="genitive-prompt__cue">{result.item.cueLabel}</span>
                {" · "}
                {result.item.adjectiveLemma} · {result.item.nounNominative}
              </p>
              {!result.correct ? (
                <p className="rule-explain">
                  {result.item.accepted.includes(result.answer)
                    ? "Answer shown."
                    : explainGenitiveParts(result.item, result.answer)}
                </p>
              ) : null}
              <dl className="round-review__answers">
                <div>
                  <dt>Your answer</dt>
                  <dd>{result.answer || "No answer"}</dd>
                </div>
                <div>
                  <dt>Correct answer</dt>
                  <dd>{result.item.answer}</dd>
                </div>
              </dl>
              <p className="round-review__forms">
                <strong>Pattern:</strong> {result.item.caseHint}
              </p>
            </article>
          ))}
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

  const isCorrect =
    checked &&
    !revealed &&
    (gradeAnswer({ questionId: `genitive-case:${current.id}`, submitted: answer, settings })?.correct ??
      false);
  const blanks = settings.quickMode ? quickPhrase(current.answer, current.lead) : null;
  const tileBank = [...new Set(phraseEndingTiles)];
  const rule = quantityRules.find((item) => item.kind === current.kind);

  return (
    <div className="drill">
      <div className="drill__controls">
        {lockFilter ? (
          <p className="field">
            <span>Cue filter</span>
            <strong>
              {kindFilters.find((item) => item.id === kindFilter)?.label ?? "All cues"}
            </strong>
          </p>
        ) : (
          <label className="field">
            <span>Cue filter</span>
            <select
              value={kindFilter}
              onChange={(event) =>
                changeKindFilter(event.target.value as "all" | QuantityKind)
              }
            >
              {kindFilters.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="field">
          <span>Session length</span>
          <select
            value={String(sessionLimit)}
            onChange={(event) => {
              const limit = Number(event.target.value);
              setSessionLimit(limit);
              startSession(pool, limit);
            }}
          >
            <option value="8">8</option>
            <option value="12">12</option>
            <option value="24">24</option>
            <option value="0">All</option>
          </select>
        </label>
        <DrillOptions settings={settings} onChange={update} />
        <p className="field">
          <span>Task</span>
          <strong>{settings.quickMode ? "Tap the endings" : "Type the full declined phrase"}</strong>
        </p>
      </div>

      <div className="drill__stats">
        <span>
          Card {index + 1} / {queue.length}
        </span>
        <span>
          Session {sessionCorrect}/{sessionTotal}
        </span>
        {!signedIn && (
          <span>
            <Link href="/login?next=/practice/genitive">Sign in</Link>
            {signInLine.slice("Sign in".length)}
          </span>
        )}
      </div>

      {assignmentTitle ? <p className="prompt__eyebrow">Assigned · {assignmentTitle}</p> : null}

      <div className="prompt" key={current.id}>
        <p className="prompt__eyebrow">Genitive · quantity cue</p>
        <h2 className="prompt__main genitive-prompt">
          <span className="genitive-prompt__cue">{current.cueLabel}</span>
        </h2>
        <p className="genitive-prompt__pair" lang="ru">
          {current.adjectiveLemma} · {current.nounNominative}
        </p>
        <p className="prompt__sub">
          Build the full phrase.
          {settings.showGloss
            ? ` (${current.gender} noun · ${current.adjectiveEnglish} ${current.nounEnglish})`
            : ` (${current.gender} noun)`}
        </p>
        <p className="prompt__en">
          Hint: {current.caseHint}
          {rule ? ` · e.g. ${rule.example}` : null}
        </p>
      </div>

      <details
        className="hint-drawer"
        onToggle={(event) => {
          if (event.currentTarget.open) setHintUsed(true);
        }}
      >
        <summary>Quantity chart</summary>
        <ul className="rule-list">
          {quantityRules.map((item) => (
            <li key={item.kind}>
              <strong>{item.title}.</strong> {item.when} {item.example}
              {item.kind === "2-4" ? ` ${pluraliaTantumNote}` : ""}
            </li>
          ))}
        </ul>
      </details>

      {settings.quickMode && !blanks ? <p className="muted">{quickPhraseFallback}</p> : null}
      {blanks ? (
        <div className="quick-phrase">
          <p className="prompt__main">
            {blanks.lead}{" "}
            {blanks.words.map((word, index) => (
              <span key={`${word.stem}-${index}`}>
                {word.stem}
                <span className="prompt__ending">
                  {tilePicks[index] ? (tilePicks[index] === "—" ? "∅" : tilePicks[index]) : "__"}
                </span>{" "}
              </span>
            ))}
          </p>
          <div className="ending-tiles" role="group" aria-label="Endings">
            {tileBank.map((ending) => (
              <button
                key={ending}
                type="button"
                className="ending-tile"
                disabled={checked || tilePicks.filter(Boolean).length >= blanks.words.length}
                onClick={() =>
                  setTilePicks((currentPicks) => {
                    const next = [...currentPicks];
                    const slot = blanks.words.findIndex((_, index) => !next[index]);
                    if (slot === -1) return currentPicks;
                    next[slot] = ending;
                    return next;
                  })
                }
              >
                {ending}
              </button>
            ))}
          </div>
          <div className="cta-row">
            <button
              type="button"
              className="btn btn--primary"
              disabled={checked || blanks.words.some((_, index) => !tilePicks[index])}
              onClick={() => {
                const phrase = `${blanks.lead} ${blanks.words
                  .map((word, index) => word.stem + (tilePicks[index] === "—" ? "" : tilePicks[index]))
                  .join(" ")}`;
                void grade(phrase);
              }}
            >
              Check
            </button>
            <button type="button" className="btn btn--ghost-dark" disabled={checked} onClick={revealAnswer}>
              Show answer
            </button>
            <button
              type="button"
              className="btn btn--ghost-dark"
              disabled={checked}
              onClick={() => setTilePicks([])}
            >
              Clear
            </button>
          </div>
        </div>
      ) : (
        <form className="ending-answer ending-answer--phrase" onSubmit={submitAnswer}>
          <RussianField
            id="genitive-answer"
            label="Full phrase"
            value={answer}
            onChange={setAnswer}
            placeholder="например: много старых ламп"
            disabled={checked}
            transliterate={settings.transliterate}
            inputRef={answerInputRef}
          />
          <button type="submit" className="btn btn--primary" disabled={checked || !answer.trim()}>
            Check
          </button>
          <button type="button" className="btn btn--ghost-dark" disabled={checked} onClick={revealAnswer}>
            Show answer
          </button>
        </form>
      )}

      {checked && (
        <div className={`feedback ${isCorrect ? "is-good" : "is-bad"}`}>
          <div>
            <p>
              {isCorrect ? "Верно!" : "Не совсем."}{" "}
              <span>{current.lead} </span>
              <MarkedPhrase phrase={current.answer.slice(current.lead.length).trim()} />
              {settings.showGloss ? <span> — {current.answerEn}</span> : null}
            </p>
            {warning ? <p className="rule-explain">{warning}</p> : null}
            {!isCorrect ? <p className="rule-explain">{explainGenitiveParts(current, revealed ? "" : answer)}</p> : null}
          </div>
          <button ref={nextButtonRef} type="button" className="btn btn--primary" onClick={next}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}

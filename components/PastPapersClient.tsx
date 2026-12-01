"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, RotateCcw, Sparkles, Timer, X } from "lucide-react";
import AiMarkChat from "@/components/AiMarkChat";
import TestHistoryList from "@/components/TestHistoryList";
import TopicIcon from "@/components/TopicIcon";
import FormulaText from "@/components/FormulaText";
import { formatFormula } from "@/lib/formatFormula";
import { useUserClass } from "@/lib/userClass";
import { displayText, formatMarks } from "@/lib/boardText";
import { MAX_ANSWER_LENGTH, markAnswer } from "@/lib/markAnswer";
import type { BoardChapter, BoardQuestion, BoardQuestionType, MarkingPoint } from "@/lib/pastPapers";
import {
  clearAttempt,
  getAttempts,
  saveAttempt,
  type PastPaperAttempt,
  type WrittenAttempt,
} from "@/lib/pastPaperAttempts";

const MARK_FILTERS = [1, 2, 3, 4, 5] as const;

export const TYPE_LABEL: Record<BoardQuestionType, string> = {
  mcq: "Multiple choice",
  assertion_reason: "Assertion–reason",
  very_short: "Very short answer",
  short: "Short answer",
  long: "Long answer",
  case_based: "Case-based",
};

function isOrSeparator(p: MarkingPoint): boolean {
  return p.marks === null && (p.point ?? "").trim().toUpperCase() === "OR";
}

export default function PastPapersClient({
  questions,
  chapters,
}: {
  questions: BoardQuestion[];
  chapters: BoardChapter[];
}) {
  const userClass = useUserClass();
  const [chapterId, setChapterId] = useState<string | null>(null);
  const [marksFilter, setMarksFilter] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  // Loaded after mount — localStorage doesn't exist during SSR.
  const [attempts, setAttempts] = useState<Record<string, PastPaperAttempt>>({});

  useEffect(() => {
    setAttempts(getAttempts());
  }, []);

  const chapter = chapters.find((c) => c.id === chapterId) ?? null;
  const chapterQuestions = useMemo(
    () => questions.filter((q) => q.chapterId === chapterId),
    [questions, chapterId]
  );
  const visible = useMemo(
    () => (marksFilter === null ? chapterQuestions : chapterQuestions.filter((q) => q.marks === marksFilter)),
    [chapterQuestions, marksFilter]
  );
  const question = visible[Math.min(index, Math.max(visible.length - 1, 0))];

  function openChapter(id: string) {
    setChapterId(id);
    setMarksFilter(null);
    setIndex(0);
  }

  function pickMarks(m: number | null) {
    setMarksFilter(m);
    setIndex(0);
  }

  if (!chapter) {
    return (
      <div className="mx-auto max-w-md px-6 pb-10 pt-8 md:max-w-2xl md:px-10">
        <Link href="/practice" className="on-paper inline-flex items-center gap-1.5 text-sm text-pen">
          <ArrowLeft size={16} strokeWidth={1.5} />
          Practice
        </Link>
        <h1 className="mt-3 text-lg font-bold text-ink">Past board questions</h1>
        <p className="mt-1 text-sm text-muted">
          Class 10 chemistry from CBSE Science board papers, 2022–2026, marked with the official marking schemes.
        </p>

        {userClass === "11" && (
          <p className="mt-4 rounded-xl border border-grid bg-paper p-3 text-sm text-muted">
            These are Class 10 questions. You can still practise them, or switch class in Settings.
          </p>
        )}

        <Link
          href="/past-papers/test"
          className="mt-5 flex items-center gap-3 rounded-2xl border border-pen bg-pen-tint p-4 hover:border-pen"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pen-tint">
            <Timer size={20} strokeWidth={1.5} className="text-pen" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Chemistry section tests</p>
            <p className="mt-0.5 text-xs text-muted">Timed like the board exam, marked when you submit</p>
          </div>
          <ChevronRight size={18} strokeWidth={1.5} className="shrink-0 text-muted" />
        </Link>

        <TestHistoryList limit={5} />

        <p className="mt-6 text-sm font-semibold text-ink">Practise by chapter</p>
        <div className="mt-3 flex flex-col gap-2.5">
          {chapters.map((c) => {
            const done = questions.filter((q) => q.chapterId === c.id && attempts[q.id]).length;
            return (
              <button
                key={c.id}
                onClick={() => openChapter(c.id)}
                className="flex items-center gap-3 rounded-2xl border border-grid bg-card p-4 text-left hover:border-pen"
              >
                <TopicIcon icon={c.icon} tint={c.tint} topicId={c.id} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{c.title}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {c.count} questions{done > 0 ? ` · ${done} attempted` : ""}
                  </p>
                </div>
                <ChevronRight size={18} strokeWidth={1.5} className="shrink-0 text-muted" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const availableMarks = new Set(chapterQuestions.map((q) => q.marks));

  return (
    <div className="mx-auto max-w-md px-6 pb-10 pt-8 md:max-w-2xl md:px-10">
      <button
        onClick={() => setChapterId(null)}
        className="on-paper inline-flex items-center gap-1.5 text-sm text-pen"
      >
        <ArrowLeft size={16} strokeWidth={1.5} />
        Chapters
      </button>
      <h1 className="mt-3 text-lg font-bold text-ink">{chapter.title}</h1>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by marks">
        <FilterChip active={marksFilter === null} onClick={() => pickMarks(null)}>
          All
        </FilterChip>
        {MARK_FILTERS.map((m) => (
          <FilterChip key={m} active={marksFilter === m} disabled={!availableMarks.has(m)} onClick={() => pickMarks(m)}>
            {m} {m === 1 ? "mark" : "marks"}
          </FilterChip>
        ))}
      </div>

      {visible.length === 0 || !question ? (
        <p className="mt-6 text-sm text-muted">No questions with these marks in this chapter.</p>
      ) : (
        <>
          <div className="mt-5 flex items-center justify-between">
            <p className="text-sm text-muted">
              Question {Math.min(index, visible.length - 1) + 1} of {visible.length}
            </p>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-grid">
            <div
              className="h-1.5 rounded-full bg-pen transition-all"
              style={{ width: `${((Math.min(index, visible.length - 1) + 1) / visible.length) * 100}%` }}
            />
          </div>

          <QuestionCard
            key={question.id}
            question={question}
            attempt={attempts[question.id]}
            onSave={(a) => setAttempts(saveAttempt(question.id, a))}
            onReset={() => setAttempts(clearAttempt(question.id))}
          />

          <div className="mt-4 flex gap-3">
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-pen bg-card py-3 text-sm font-semibold text-pen disabled:border-grid disabled:bg-grid disabled:text-muted"
            >
              <ChevronLeft size={16} strokeWidth={2} />
              Previous
            </button>
            <button
              onClick={() => setIndex((i) => Math.min(visible.length - 1, i + 1))}
              disabled={index >= visible.length - 1}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-pen py-3 text-sm font-semibold text-paper disabled:border-grid disabled:bg-grid disabled:text-muted"
            >
              Next
              <ChevronRight size={16} strokeWidth={2} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function FilterChip({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`rounded-xl border px-3 py-1.5 text-xs font-medium disabled:border-grid disabled:bg-grid disabled:text-muted ${
        active ? "border-pen bg-pen text-paper" : "border-pen bg-card text-pen"
      }`}
    >
      {children}
    </button>
  );
}

function QuestionCard({
  question,
  attempt,
  onSave,
  onReset,
}: {
  question: BoardQuestion;
  attempt: PastPaperAttempt | undefined;
  onSave: (a: PastPaperAttempt) => void;
  onReset: () => void;
}) {
  const isOptionType = question.type === "mcq" || question.type === "assertion_reason";

  return (
    <div className="mt-4 rounded-2xl border border-grid bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-paper px-2.5 py-1 text-xs font-medium text-ink">
          {question.sourceLabel}
        </span>
        <span className="text-xs text-muted">
          {question.marks} {question.marks === 1 ? "mark" : "marks"} · {TYPE_LABEL[question.type]}
        </span>
      </div>
      {question.alsoIn.length > 0 && (
        <p className="mt-1.5 text-xs text-muted">Also in {question.alsoIn.join(", ")}</p>
      )}

      <p className="mt-4 whitespace-pre-line text-base font-medium text-ink"><FormulaText text={displayText(question.text)} /></p>

      {isOptionType ? (
        <OptionAnswer
          question={question}
          attempt={attempt?.kind === "option" ? attempt : undefined}
          onSave={onSave}
          onReset={onReset}
        />
      ) : (
        <WrittenAnswer
          question={question}
          attempt={attempt?.kind === "written" ? attempt : undefined}
          onSave={onSave}
          onReset={onReset}
        />
      )}
    </div>
  );
}

function OptionAnswer({
  question,
  attempt,
  onSave,
  onReset,
}: {
  question: BoardQuestion;
  attempt: Extract<PastPaperAttempt, { kind: "option" }> | undefined;
  onSave: (a: PastPaperAttempt) => void;
  onReset: () => void;
}) {
  const options = question.options ?? [];
  const correct = question.correctOption;
  const selected = attempt?.selected ?? null;
  const same = (a: string | null, b: string | null) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
  const official = options.find((o) => same(o.label, correct));

  function choose(label: string) {
    if (selected !== null) return;
    onSave({ kind: "option", selected: label, correct: same(label, correct), answeredAt: new Date().toISOString() });
  }

  return (
    <>
      <div className="mt-4 flex flex-col gap-2.5">
        {options.map((o) => {
          const isCorrect = same(o.label, correct);
          const isSelected = same(o.label, selected);
          let state = "border-pen bg-card text-ink hover:bg-pen-tint";
          if (selected !== null) {
            if (isCorrect) state = "border-tick bg-sticky-green text-ink ring-1 ring-inset ring-tick";
            else if (isSelected) state = "border-red-pen bg-card text-ink ring-1 ring-inset ring-red-pen";
            else state = "border-grid bg-card text-muted";
          }
          return (
            <button
              key={o.label}
              onClick={() => choose(o.label)}
              disabled={selected !== null}
              className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-left text-sm ${state}`}
            >
              <span>
                <span className="mr-2 font-semibold">({o.label})</span>
                <FormulaText text={formatFormula(o.text)} />
              </span>
              {selected !== null && isCorrect && <Check size={18} strokeWidth={2} className="mt-0.5 shrink-0 text-tick" />}
              {selected !== null && isSelected && !isCorrect && (
                <X size={18} strokeWidth={2} className="mt-0.5 shrink-0 text-red-pen" />
              )}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="mt-4 rounded-xl border border-grid bg-paper p-3">
          <p className={`text-sm font-semibold ${attempt?.correct ? "text-tick" : "text-red-text"}`}>
            {attempt?.correct ? "Correct" : "Not quite"}
          </p>
          <p className="mt-1 text-sm text-ink">
            Official answer: ({correct}) {official ? <FormulaText text={formatFormula(official.text)} /> : ""}
          </p>
          <button onClick={onReset} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink">
            <RotateCcw size={14} strokeWidth={1.5} />
            Try again
          </button>
        </div>
      )}
    </>
  );
}

function WrittenAnswer({
  question,
  attempt,
  onSave,
  onReset,
}: {
  question: BoardQuestion;
  attempt: WrittenAttempt | undefined;
  onSave: (a: PastPaperAttempt) => void;
  onReset: () => void;
}) {
  const points = question.markingPoints ?? [];
  const [draft, setDraft] = useState(attempt?.answer ?? "");
  const revealed = attempt?.revealed ?? false;
  const ticked = new Set(attempt?.ticked ?? []);

  const rawScore = points.reduce((sum, p, i) => sum + (ticked.has(i) ? p.marks ?? 0 : 0), 0);
  const score = Math.min(rawScore, question.marks);

  function save(next: Partial<WrittenAttempt>) {
    const base: WrittenAttempt = attempt ?? {
      kind: "written",
      answer: draft,
      revealed: false,
      ticked: [],
      score: 0,
      answeredAt: new Date().toISOString(),
    };
    const merged = { ...base, answer: draft, ...next, answeredAt: new Date().toISOString() };
    const total = points.reduce((s, p, i) => s + (merged.ticked.includes(i) ? p.marks ?? 0 : 0), 0);
    onSave({ ...merged, score: Math.min(total, question.marks) });
  }

  function toggle(i: number) {
    const next = new Set(ticked);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    save({ ticked: [...next].sort((a, b) => a - b) });
  }

  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const aiMark = attempt?.aiMark;
  const answerChanged = !!aiMark && aiMark.answer !== draft.trim();

  useEffect(() => {
    if (status !== "loading") return;
    const started = Date.now();
    setElapsed(0);
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(t);
  }, [status]);

  async function requestMarking() {
    const answer = draft.trim();
    if (!answer || status === "loading") return;
    setStatus("loading");
    setError(null);
    try {
      const result = await markAnswer({
        questionText: question.text,
        marks: question.marks,
        markingPoints: points,
        studentAnswer: answer,
      });
      save({ aiMark: { answer, result, markedAt: new Date().toISOString() } });
      setStatus("idle");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong while marking. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div className="mt-4">
      <label htmlFor={`answer-${question.id}`} className="text-xs font-medium text-muted">
        Your answer (optional)
      </label>
      <textarea
        id={`answer-${question.id}`}
        value={draft}
        maxLength={MAX_ANSWER_LENGTH}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => attempt && draft !== attempt.answer && save({})}
        rows={5}
        placeholder="Write your answer, then mark it or check it against the marking scheme."
        className="mt-1.5 w-full rounded-xl border border-muted bg-card p-3 text-sm text-ink placeholder:text-muted focus:border-pen focus:outline-none"
      />
      <p className="mt-1 text-right text-xs text-muted">
        {draft.length} / {MAX_ANSWER_LENGTH}
      </p>

      <div className={`mt-2 grid gap-2.5 ${revealed ? "grid-cols-1" : "grid-cols-2"}`}>
        <button
          onClick={requestMarking}
          disabled={!draft.trim() || status === "loading"}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-pen py-3 text-sm font-semibold text-paper disabled:border-grid disabled:bg-grid disabled:text-muted"
        >
          <Sparkles size={16} strokeWidth={1.5} />
          {aiMark && !answerChanged ? "Mark again" : "Mark my answer"}
        </button>
        {!revealed && (
          <button
            onClick={() => save({ revealed: true })}
            className="rounded-xl border border-pen bg-card py-3 text-sm font-semibold text-pen"
          >
            Show marking scheme
          </button>
        )}
      </div>

      {(aiMark || status !== "idle") && (
        <AiMarkChat
          answer={status === "idle" ? aiMark?.answer ?? "" : draft.trim()}
          reply={
            status === "loading"
              ? { kind: "loading", elapsed }
              : status === "error"
                ? { kind: "error", message: error ?? "Something went wrong while marking. Please try again.", onRetry: requestMarking }
                : { kind: "result", result: aiMark!.result, stale: answerChanged }
          }
        />
      )}

      {!revealed ? null : (
        <div className="mt-4">
          <p className="text-sm font-semibold text-ink">Official marking scheme</p>
          <p className="mt-0.5 text-xs text-muted">Tick each point your answer covers.</p>
          <ul className="mt-3 flex flex-col gap-2">
            {points.map((p, i) => {
              if (isOrSeparator(p)) {
                return (
                  <li key={i} className="flex items-center gap-3 py-1 text-xs font-semibold text-muted">
                    <span className="h-px flex-1 bg-grid" />
                    OR
                    <span className="h-px flex-1 bg-grid" />
                  </li>
                );
              }
              if (p.marks === null) {
                return (
                  <li key={i} className="whitespace-pre-line rounded-xl px-3 py-2 text-sm text-muted">
                    <FormulaText text={displayText(p.point ?? "")} />
                  </li>
                );
              }
              const on = ticked.has(i);
              return (
                <li key={i}>
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${
                      on ? "border-tick bg-sticky-green" : "border-grid bg-paper"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggle(i)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-tick"
                    />
                    <span className="flex-1 whitespace-pre-line text-ink"><FormulaText text={displayText(p.point ?? "")} /></span>
                    <span className="shrink-0 rounded-lg bg-card px-2 py-0.5 text-xs font-semibold text-ink">
                      {formatMarks(p.marks)}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-grid bg-paper p-3">
            <p className="text-sm text-muted">Your self-marked score</p>
            <p className="text-lg font-bold text-ink">
              {formatMarks(score)} / {question.marks}
            </p>
          </div>
          {rawScore > question.marks && (
            <p className="mt-2 text-xs text-muted">
              Capped at {question.marks}: only one branch of an “OR” choice counts.
            </p>
          )}
          <button onClick={onReset} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink">
            <RotateCcw size={14} strokeWidth={1.5} />
            Start this question again
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Sparkles } from "lucide-react";
import FormulaText from "@/components/FormulaText";
import { formatFormula, normalizeReactionInput } from "@/lib/formatFormula";
import { API_URL } from "@/lib/apiUrl";
import type { Topic } from "@/lib/content";
import MarkdownAnswer from "@/components/MarkdownAnswer";
import { useUserClass, topicMatchesUserClass } from "@/lib/userClass";

// Characters that don't have an easy key on a phone keyboard. Tapping one
// inserts it at the cursor position rather than always appending to the
// end, so a student can fix up a charge or add an arrow mid-formula.
const INSERT_BUTTONS: { label: string; insert: string; aria: string }[] = [
  { label: "⁻", insert: "⁻", aria: "Superscript minus" },
  { label: "⁺", insert: "⁺", aria: "Superscript plus" },
  { label: "→", insert: "→", aria: "Reaction arrow" },
  { label: "₀", insert: "₀", aria: "Subscript 0" },
  { label: "₁", insert: "₁", aria: "Subscript 1" },
  { label: "₂", insert: "₂", aria: "Subscript 2" },
  { label: "₃", insert: "₃", aria: "Subscript 3" },
  { label: "₄", insert: "₄", aria: "Subscript 4" },
  { label: "₅", insert: "₅", aria: "Subscript 5" },
  { label: "₆", insert: "₆", aria: "Subscript 6" },
  { label: "₇", insert: "₇", aria: "Subscript 7" },
  { label: "₈", insert: "₈", aria: "Subscript 8" },
  { label: "₉", insert: "₉", aria: "Subscript 9" },
];

const TABS = ["Solve", "Balance", "Predict"] as const;
type Tab = (typeof TABS)[number];

type SolveResult = {
  answer: string;
  explanation: string;
  reaction_type: string;
  confidence: string;
  method: string;
  steps: string[];
};

type RequestState = "idle" | "loading" | "error";

const CONFIDENCE_CLASSES: Record<string, string> = {
  high: "bg-sticky-green text-tick",
  medium: "bg-sticky text-ink",
  low: "bg-grid text-ink",
};

function ConfidencePill({ confidence }: { confidence: string }) {
  const key = confidence.trim().toLowerCase();
  const classes = CONFIDENCE_CLASSES[key] ?? "bg-paper text-muted";
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${classes}`}>
      {confidence}
    </span>
  );
}

// A flat, chapter-per-row view of every topic's chapters, for the "which
// chapter are you studying" <select> below — built once per topics list
// rather than re-walking the nested Topic[] on every render.
type ChapterOption = {
  key: string;
  topicId: string;
  topicTitle: string;
  chapterId: string;
  chapterTitle: string;
  chapterSummary: string;
};

function chapterOptionKey(topicId: string, chapterId: string): string {
  return `${topicId}::${chapterId}`;
}

function buildChapterOptions(topics: Topic[]): ChapterOption[] {
  return topics.flatMap((topic) =>
    topic.chapters.map((chapter) => ({
      key: chapterOptionKey(topic.id, chapter.id),
      topicId: topic.id,
      topicTitle: topic.short_title ?? topic.title,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      chapterSummary: chapter.summary,
    }))
  );
}

// Reads ?topic=&chapter= (set by the "Solve a reaction" link on a chapter
// page) via window.location directly, rather than useSearchParams, so this
// component doesn't force a Suspense boundary on whatever page embeds it.
function initialChapterKeyFromQuery(options: ChapterOption[]): string {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  const topicId = params.get("topic");
  const chapterId = params.get("chapter");
  if (!topicId || !chapterId) return "";
  const match = options.find((o) => o.topicId === topicId && o.chapterId === chapterId);
  return match?.key ?? "";
}

function SolveTab({ topics }: { topics: Topic[] }) {
  const [reaction, setReaction] = useState("");
  const [state, setState] = useState<RequestState>("idle");
  const [result, setResult] = useState<SolveResult | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [chapterKey, setChapterKey] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const userClass = useUserClass();

  // Restricting the picker to the student's own class is what keeps the
  // solver's method-selection (driven entirely by chapter context — see
  // api/main.py's SOLVE_SYSTEM_PROMPT) within their syllabus: a Class 10
  // student can only ever pick a Class 10 chapter, so they'd never get
  // Class 11's oxidation-number/half-reaction redox methods by picking a
  // chapter that doesn't teach them.
  const classTopics = useMemo(
    () => topics.filter((t) => topicMatchesUserClass(t.class, userClass)),
    [topics, userClass]
  );
  const chapterOptions = useMemo(() => buildChapterOptions(classTopics), [classTopics]);
  const selectedChapter = chapterOptions.find((o) => o.key === chapterKey) ?? null;

  useEffect(() => {
    setChapterKey(initialChapterKeyFromQuery(chapterOptions));
    // Only meant to run once, off the URL present when the page loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function insertAtCursor(char: string) {
    const el = textareaRef.current;
    if (!el) {
      setReaction((r) => r + char);
      return;
    }
    const start = el.selectionStart ?? reaction.length;
    const end = el.selectionEnd ?? reaction.length;
    const next = reaction.slice(0, start) + char + reaction.slice(end);
    setReaction(next);
    // The textarea's value only updates after this re-renders, so restore
    // the cursor (right after the inserted character) on the next frame.
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    });
  }

  async function handleSolve() {
    const trimmed = normalizeReactionInput(reaction);
    if (!trimmed) return;

    setState("loading");
    setResult(null);
    setErrorMessage("");

    try {
      const res = await fetch(`${API_URL}/solve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reaction: trimmed,
          ...(selectedChapter && {
            topic_id: selectedChapter.topicId,
            topic_title: selectedChapter.topicTitle,
            chapter_id: selectedChapter.chapterId,
            chapter_title: selectedChapter.chapterTitle,
            chapter_summary: selectedChapter.chapterSummary,
          }),
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.detail ?? "Something went wrong. Please try again.");
      }

      const data: SolveResult = await res.json();
      setResult(data);
      setState("idle");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Couldn't reach the solver. Check your connection and try again."
      );
      setState("error");
    }
  }

  return (
    <div className="mt-6">
      <label htmlFor="chapter-select" className="text-sm font-medium text-muted">
        Chapter (optional)
      </label>
      <select
        id="chapter-select"
        value={chapterKey}
        onChange={(e) => setChapterKey(e.target.value)}
        className="mt-2 w-full rounded-xl border border-muted bg-card px-4 py-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-pen"
      >
        <option value="">No chapter — use the standard method</option>
        {classTopics.map((topic) => (
          <optgroup key={topic.id} label={topic.short_title ?? topic.title}>
            {topic.chapters.map((chapter) => (
              <option key={chapter.id} value={chapterOptionKey(topic.id, chapter.id)}>
                {chapter.title}
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      <label htmlFor="reaction-input" className="mt-4 block text-sm font-medium text-muted">
        Reaction
      </label>
      <textarea
        id="reaction-input"
        ref={textareaRef}
        value={reaction}
        onChange={(e) => setReaction(e.target.value)}
        placeholder="CH3COOH + NaOH, or MnO4- + Fe2+"
        rows={3}
        className="mt-2 w-full resize-none rounded-2xl border border-muted bg-card px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-pen"
      />

      <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
        {INSERT_BUTTONS.map(({ label, insert, aria }) => (
          <button
            key={aria}
            type="button"
            onClick={() => insertAtCursor(insert)}
            aria-label={aria}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper text-sm font-medium text-muted hover:text-pen"
          >
            {label}
          </button>
        ))}
      </div>

      {reaction.trim() && (
        <div className="mt-3 rounded-xl bg-paper px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Parsed as
          </p>
          <p className="formula mt-1 text-sm "><FormulaText text={formatFormula(reaction)} /></p>
        </div>
      )}

      <button
        onClick={handleSolve}
        disabled={!reaction.trim() || state === "loading"}
        className="mt-4 w-full rounded-xl bg-pen py-3 text-sm font-semibold text-paper disabled:border-grid disabled:bg-grid disabled:text-muted"
      >
        {state === "loading" ? "Solving…" : "Solve"}
      </button>

      {state === "error" && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-sticky p-4">
          <AlertCircle size={20} strokeWidth={1.5} className="mt-0.5 shrink-0 text-ink" />
          <p className="text-sm text-ink">{errorMessage}</p>
        </div>
      )}

      {result && (
        <div className="mt-5 rounded-2xl border border-grid bg-card p-5">
          <div className="flex items-center gap-2">
            <Sparkles size={16} strokeWidth={1.5} className="text-pen" />
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Method</p>
          </div>
          <p className="mt-1 text-base font-semibold text-ink">{result.method}</p>

          {result.steps.length > 0 && (
            <ol className="mt-3 flex flex-col gap-2.5">
              {result.steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-paper text-[11px] font-semibold text-pen">
                    {i + 1}
                  </span>
                  <MarkdownAnswer text={step} />
                </li>
              ))}
            </ol>
          )}

          <div className="mt-4 rounded-xl border border-pen bg-pen-tint px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-pen">
              Final Equation
            </p>
            <p className="formula mt-1 text-base font-semibold ">
              <FormulaText text={formatFormula(result.answer)} />
            </p>
          </div>

          <p className="mt-5 text-xs font-medium uppercase tracking-wide text-muted">
            Explanation
          </p>
          <MarkdownAnswer text={result.explanation} className="mt-2" />

          <div className="mt-5 flex items-center justify-between border-t border-grid pt-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Reaction Type
              </p>
              <p className="mt-1 text-sm font-medium text-ink">{result.reaction_type}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Confidence
              </p>
              <div className="mt-1">
                <ConfidencePill confidence={result.confidence} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reads an initial tab off ?tab= (used by the "Balance Equation" quick-action
// tile) via window.location directly, rather than useSearchParams, so this
// component doesn't force a Suspense boundary on whatever page embeds it.
function initialTabFromQuery(): Tab {
  if (typeof window === "undefined") return "Solve";
  const param = new URLSearchParams(window.location.search).get("tab")?.toLowerCase();
  const match = TABS.find((t) => t.toLowerCase() === param);
  return match ?? "Solve";
}

export default function ReactionSolver({ topics }: { topics: Topic[] }) {
  const [tab, setTab] = useState<Tab>("Solve");

  useEffect(() => {
    setTab(initialTabFromQuery());
  }, []);

  return (
    <div>
      <div className="flex gap-6 border-b border-grid">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`relative bg-paper px-1 pb-3 text-sm font-medium ${
              tab === t ? "text-ink" : "text-muted"
            }`}
          >
            {t}
            {tab === t && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-pen" />
            )}
          </button>
        ))}
      </div>

      {tab === "Solve" ? (
        <SolveTab topics={topics} />
      ) : (
        <div className="mt-10 text-center text-sm text-muted">{tab} is coming soon.</div>
      )}
    </div>
  );
}

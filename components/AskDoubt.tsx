"use client";

import { useState } from "react";
import { AlertCircle, MessageCircleQuestion } from "lucide-react";
import FormulaText from "@/components/FormulaText";
import { formatFormula, formatChapterText } from "@/lib/formatFormula";
import type { Chapter } from "@/lib/content";
import { API_URL } from "@/lib/apiUrl";
import MarkdownAnswer from "@/components/MarkdownAnswer";

const MAX_VISIBLE_PAIRS = 3;

type QAPair = { question: string; answer: string };
type RequestState = "idle" | "loading" | "error";

export default function AskDoubt({
  topicTitle,
  chapter,
}: {
  topicTitle: string;
  chapter: Chapter;
}) {
  const [question, setQuestion] = useState("");
  const [pairs, setPairs] = useState<QAPair[]>([]);
  const [state, setState] = useState<RequestState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleAsk() {
    const trimmed = question.trim();
    if (!trimmed) return;

    setState("loading");
    setErrorMessage("");

    try {
      const res = await fetch(`${API_URL}/doubt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          topic_title: topicTitle,
          chapter_title: chapter.title,
          chapter_summary: formatChapterText(chapter.summary),
          sections: chapter.sections.map((section) => ({
            heading: formatChapterText(section.heading),
            body: formatChapterText(section.body),
            key_point: section.key_point ? formatChapterText(section.key_point) : null,
          })),
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.detail ?? "Something went wrong. Please try again.");
      }

      const data: { answer: string } = await res.json();
      setPairs((prev) => [{ question: trimmed, answer: data.answer }, ...prev].slice(0, MAX_VISIBLE_PAIRS));
      setQuestion("");
      setState("idle");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Couldn't reach the tutor. Check your connection and try again."
      );
      setState("error");
    }
  }

  return (
    <div className="mt-8 border-t border-grid pt-6">
      <div className="flex items-center gap-2">
        <MessageCircleQuestion size={18} strokeWidth={1.5} className="text-pen" />
        <h2 className="text-base font-semibold text-ink">Ask a Doubt</h2>
      </div>
      <p className="mt-1 text-sm text-muted">
        Ask about this chapter — answers are based only on what&apos;s covered here.
      </p>

      <div className="mt-4 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAsk();
          }}
          placeholder="e.g. why is methane tetrahedral and not square planar?"
          className="min-w-0 flex-1 rounded-xl border border-muted bg-card px-4 py-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-pen"
        />
        <button
          onClick={handleAsk}
          disabled={!question.trim() || state === "loading"}
          className="shrink-0 rounded-xl bg-pen px-5 py-3 text-sm font-semibold text-paper disabled:border-grid disabled:bg-grid disabled:text-muted"
        >
          {state === "loading" ? "Asking…" : "Ask"}
        </button>
      </div>

      {state === "error" && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-sticky p-4">
          <AlertCircle size={20} strokeWidth={1.5} className="mt-0.5 shrink-0 text-ink" />
          <p className="text-sm text-ink">{errorMessage}</p>
        </div>
      )}

      {pairs.length > 0 && (
        <div className="mt-4 flex flex-col gap-3">
          {pairs.map((pair, i) => (
            <div key={i} className="rounded-2xl border border-grid bg-card p-4">
              <p className="text-sm font-medium text-ink"><FormulaText text={formatFormula(pair.question)} /></p>
              <MarkdownAnswer text={pair.answer} className="mt-2" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Beaker, Bookmark, Check, ChevronRight, PenLine } from "lucide-react";
import type { Topic, Chapter, Molecule } from "@/lib/content";
import FormulaText from "@/components/FormulaText";
import { formatChapterText } from "@/lib/formatFormula";
import { isChapterRead, markChapterRead, unmarkChapterRead, getProgress } from "@/lib/progress";
import PageHeader from "@/components/PageHeader";
import AskDoubt from "@/components/AskDoubt";
import ChapterQuiz from "@/components/ChapterQuiz";
import ReportError from "@/components/ReportError";
import { localMolecule2DUrl } from "@/lib/moleculeAssets";

export default function ChapterReaderClient({
  topic,
  chapter,
  molecules,
}: {
  topic: Topic;
  chapter: Chapter;
  molecules: Molecule[];
}) {
  const [read, setRead] = useState(false);
  const [quizMode, setQuizMode] = useState(false);

  useEffect(() => {
    setRead(isChapterRead(getProgress(), topic.id, chapter.id));
  }, [topic.id, chapter.id]);

  function toggleRead() {
    if (read) {
      unmarkChapterRead(topic.id, chapter.id);
    } else {
      markChapterRead(topic.id, chapter.id);
    }
    setRead(!read);
  }

  const moleculeById = Object.fromEntries(molecules.map((m) => [m.id, m]));
  const hasContent = chapter.sections.length > 0;

  if (quizMode) {
    return <ChapterQuiz topic={topic} chapter={chapter} onExit={() => setQuizMode(false)} />;
  }

  return (
    // Reading column: 720px, about 68 characters a line.
    <div className="max-w-[720px]">
      <PageHeader
        title={chapter.title}
        breadcrumb={[
          { label: "Learn", href: "/explore" },
          {
            label: `${topic.title} · Topic ${topic.chapters.findIndex((c) => c.id === chapter.id) + 1} of ${topic.chapters.length}`,
            href: `/explore/${topic.id}`,
          },
        ]}
        actions={
        hasContent && (
          <button
            onClick={() => setQuizMode(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-pen px-3 py-2 text-xs font-semibold text-paper"
          >
            <PenLine size={14} strokeWidth={2} />
            Practice
          </button>
        )
        }
      />

      {chapter.summary && (
        <p className="text-sm text-muted"><FormulaText text={formatChapterText(chapter.summary)} /></p>
      )}

      {!hasContent && (
        <div className="mt-6 rounded-2xl border border-grid bg-card p-5 text-center">
          <p className="text-sm text-muted">This chapter&apos;s content hasn&apos;t been written yet.</p>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-6">
        {chapter.sections.map((section, i) => (
          <div key={i}>
            <h2 className="text-base font-semibold text-ink">{section.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              <FormulaText text={formatChapterText(section.body)} />
            </p>

            {section.molecule_ids && section.molecule_ids.length > 0 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {section.molecule_ids.map((id) => {
                  const molecule = moleculeById[id];
                  if (!molecule) return null;
                  return (
                    <Link
                      key={id}
                      href={`/molecule/${id}`}
                      className="flex shrink-0 flex-col items-center gap-1.5 rounded-xl border border-grid bg-card p-2"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-bench-ink">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={localMolecule2DUrl(molecule.id)}
                          alt={`${molecule.name} molecular structure`}
                          className="h-full w-full object-contain mix-blend-multiply p-1"
                        />
                      </div>
                      <span className="text-xs text-muted">{molecule.name}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {section.key_point && (
              <div className="mt-3 flex gap-3 rounded-sm bg-sticky p-4 shadow-md">
                <Bookmark size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-ink" />
                <div>
                  <p className="text-sm font-semibold text-ink">Key Point</p>
                  <p className="mt-1 text-sm text-ink"><FormulaText text={formatChapterText(section.key_point)} /></p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={toggleRead}
        className={`mt-8 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold ${
          read ? "border border-pen bg-card text-pen" : "bg-pen text-paper"
        }`}
      >
        {read ? (
          <>
            <Check size={16} strokeWidth={2} />
            Marked as Read
          </>
        ) : (
          "Mark as Read"
        )}
      </button>

      {hasContent && (
        <Link
          href={`/reactions?topic=${topic.id}&chapter=${chapter.id}`}
          className="mt-6 flex items-center justify-between rounded-2xl border border-grid bg-card p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pen-tint">
              <Beaker size={18} strokeWidth={1.5} className="text-pen" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Solve a reaction</p>
              <p className="text-xs text-muted">Using the method from this chapter</p>
            </div>
          </div>
          <ChevronRight size={18} strokeWidth={1.5} className="text-muted" />
        </Link>
      )}

      <AskDoubt topicTitle={topic.short_title ?? topic.title} chapter={chapter} />

      <ReportError topicTitle={topic.short_title ?? topic.title} chapter={chapter} />
    </div>
  );
}

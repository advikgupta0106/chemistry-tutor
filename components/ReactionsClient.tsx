"use client";

import { useState } from "react";
import { Search, FlaskConical, Beaker, ChevronUp } from "lucide-react";
import { chapterColour } from "@/lib/chapterColour";
import FormulaText from "@/components/FormulaText";
import { formatFormula } from "@/lib/formatFormula";
import type { Reaction, Topic } from "@/lib/content";
import ReactionSolver from "@/components/ReactionSolver";
import BeakerAnimation from "@/components/BeakerAnimation";
import { useUserClass, topicMatchesUserClass } from "@/lib/userClass";

export default function ReactionsClient({
  reactions,
  topics,
}: {
  reactions: Reaction[];
  topics: Topic[];
}) {
  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState("All");
  const [openBeakerId, setOpenBeakerId] = useState<string | null>(null);
  const userClass = useUserClass();

  // The topic chips and each reaction card's topic tags both come from this
  // class-restricted list — ReactionSolver (below) already filters its own
  // chapter picker internally, so passing it the full `topics` is fine.
  const classTopics = topics.filter((t) => topicMatchesUserClass(t.class, userClass));
  const classTopicIds = new Set(classTopics.map((t) => t.id));

  const topicById = Object.fromEntries(classTopics.map((t) => [t.id, t]));

  const filtered = reactions.filter((r) => {
    const matchesSearch =
      r.equation.toLowerCase().includes(search.toLowerCase()) ||
      r.type.toLowerCase().includes(search.toLowerCase()) ||
      r.explanation.toLowerCase().includes(search.toLowerCase());
    const matchesTopic = topicFilter === "All" || r.topics.includes(topicFilter);
    // A reaction only belongs in the library if at least one of its tagged
    // topics is actually in the student's class — same "relevant to my
    // syllabus" rule the topic chips themselves follow.
    const matchesClass = r.topics.some((id) => classTopicIds.has(id));
    return matchesSearch && matchesTopic && matchesClass;
  });

  return (
    <div className="mx-auto max-w-md px-6 pb-10 pt-8 md:max-w-2xl md:px-10">
      <h1 className="text-lg font-bold text-ink">Reactions</h1>
      <p className="text-sm text-muted">Solve, balance and browse reactions from the syllabus.</p>

      <div className="mt-6">
        <ReactionSolver topics={topics} />
      </div>

      <div className="mt-8 border-t border-grid pt-6">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Reaction Library
        </p>
      </div>

      <div className="relative mt-4">
        <Search size={18} strokeWidth={1.5} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reactions..."
          className="w-full rounded-xl bg-card py-3 pl-11 pr-4 text-sm text-ink placeholder:text-muted outline-none"
        />
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setTopicFilter("All")}
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
            topicFilter === "All" ? "bg-pen text-paper" : "bg-card text-pen ring-1 ring-inset ring-pen"
          }`}
        >
          All
        </button>
        {classTopics.map((t) => (
          <button
            key={t.id}
            onClick={() => setTopicFilter(t.id)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ${
              topicFilter === t.id ? "bg-pen text-paper" : "bg-card text-pen ring-1 ring-inset ring-pen"
            }`}
          >
            {t.short_title ?? t.title}
          </button>
        ))}
        <div className="w-4 shrink-0" aria-hidden="true" />
      </div>

      <div className="mt-5 flex flex-col gap-3">
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-muted">No reactions match this filter.</p>
        )}
        {filtered.map((reaction) => {
          const isOpen = openBeakerId === reaction.id;
          return (
            <div key={reaction.id} className="rounded-2xl border border-grid bg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FlaskConical size={16} strokeWidth={1.5} className="text-pen" />
                  <span className="rounded-full bg-hl-green px-2.5 py-0.5 text-xs font-medium text-bench">
                    {reaction.type}
                  </span>
                </div>
                {reaction.beaker_view && (
                  <button
                    onClick={() => setOpenBeakerId(isOpen ? null : reaction.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      isOpen ? "bg-pen text-paper" : "bg-card text-pen ring-1 ring-inset ring-pen"
                    }`}
                  >
                    {isOpen ? (
                      <>
                        <ChevronUp size={14} strokeWidth={2} />
                        Hide
                      </>
                    ) : (
                      <>
                        <Beaker size={14} strokeWidth={2} />
                        See it happen
                      </>
                    )}
                  </button>
                )}
              </div>
              <p className="formula mt-3 text-sm font-medium "><FormulaText text={formatFormula(reaction.equation)} /></p>
              <p className="mt-2 text-sm text-muted">{reaction.explanation}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {reaction.topics.map((topicId) => {
                  const topic = topicById[topicId];
                  if (!topic) return null;
                  return (
                    <span
                      key={topicId}
                      className={`rounded-full px-2 py-0.5 text-xs text-bench ${chapterColour(topicId, topic.tint)}`}
                    >
                      {topic.short_title ?? topic.title}
                    </span>
                  );
                })}
              </div>
              {isOpen && reaction.beaker_view && (
                <div className="mt-4">
                  <BeakerAnimation beakerView={reaction.beaker_view} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

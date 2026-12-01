"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Flame } from "lucide-react";
import QuickActions from "@/components/QuickActions";
import { chapterColour } from "@/lib/chapterColour";
import { computeStreak, getProgress, relativeLabel, type ProgressData } from "@/lib/progress";
import { getAttempts, type PastPaperAttempt } from "@/lib/pastPaperAttempts";
import { chapterReadiness, QUESTIONS_FOR_FULL_WEIGHT, type BoardIndex } from "@/lib/readiness";
import { getUserName, onUserNameChange } from "@/lib/userName";
import { useUserClass, topicMatchesUserClass } from "@/lib/userClass";

export type HomeTopic = {
  id: string;
  title: string;
  shortTitle: string;
  tint: string;
  class: string[];
  chapters: { id: string; title: string }[];
};

type Task = { title: string; detail: string; href: string };

// The chapter to work on: the last one studied if it isn't finished, else the
// least-ready one (the first in syllabus order on a tie).
function pickToday(topics: HomeTopic[], progress: ProgressData, ready: Map<string, number>): HomeTopic | undefined {
  const last = [...progress.chaptersRead].sort((a, b) => b.readAt.localeCompare(a.readAt));
  const recent = last.map((r) => topics.find((t) => t.id === r.topicId)).find(Boolean);
  if (recent && unread(recent, progress).length > 0) return recent;
  return topics.reduce<HomeTopic | undefined>(
    (best, t) => (!best || ready.get(t.id)! < ready.get(best.id)! ? t : best),
    undefined
  );
}

function unread(topic: HomeTopic, progress: ProgressData) {
  const read = new Set(progress.chaptersRead.filter((r) => r.topicId === topic.id).map((r) => r.chapterId));
  return topic.chapters.filter((c) => !read.has(c.id));
}

function planFor(topic: HomeTopic, progress: ProgressData, hasBoard: boolean): [Task, Task] {
  const reading: Task[] = unread(topic, progress).map((c) => ({
    title: c.title,
    detail: "Read this section",
    href: `/explore/${topic.id}/${c.id}`,
  }));
  const questions: Task = hasBoard
    ? { title: "Board questions", detail: "Real CBSE questions, marked", href: "/past-papers" }
    : { title: "Practice quiz", detail: "Check what you remember", href: "/practice" };
  const wrapUp: Task = hasBoard
    ? { title: "Section test", detail: "Timed like the board exam", href: "/past-papers/test" }
    : { title: "Solve a reaction", detail: "Step by step", href: "/reactions" };
  if (reading.length === 0) return [questions, wrapUp];
  return [reading[0], questions];
}

export default function HomeClient({ topics, board }: { topics: HomeTopic[]; board: BoardIndex }) {
  const userClass = useUserClass();
  const [userName, setUserName] = useState<string | null>(null);
  // Read after mount: localStorage doesn't exist during SSR.
  const [saved, setSaved] = useState<{
    progress: ProgressData;
    attempts: Record<string, PastPaperAttempt>;
  } | null>(null);

  useEffect(() => {
    setSaved({ progress: getProgress(), attempts: getAttempts() });
    setUserName(getUserName());
    return onUserNameChange(() => setUserName(getUserName()));
  }, []);

  if (!saved) return null;
  const { progress, attempts } = saved;

  const mine = topics.filter((t) => topicMatchesUserClass(t.class, userClass));
  const ready = new Map(mine.map((t) => [t.id, chapterReadiness(t, progress, attempts, board)]));
  const percent = mine.length ? Math.round(([...ready.values()].reduce((s, v) => s + v, 0) / mine.length) * 100) : 0;
  const streak = computeStreak(progress.activityDates);

  const boardChapters = new Set(Object.values(board).map((q) => q.chapterId));
  const today = pickToday(mine, progress, ready);
  const plan = today ? planFor(today, progress, boardChapters.has(today.id)) : null;

  const lastRead = [...progress.chaptersRead].sort((a, b) => b.readAt.localeCompare(a.readAt))[0];
  const lastTopic = lastRead && topics.find((t) => t.id === lastRead.topicId);
  const lastSection = lastTopic?.chapters.find((c) => c.id === lastRead.chapterId);

  return (
    <div className="mx-auto max-w-md px-6 pb-10 pt-8 md:max-w-2xl md:px-10">
      <div className="flex items-center justify-between gap-4">
        <div className="on-paper min-w-0">
          <p className="truncate text-sm text-muted">{userName ? `Hello, ${userName}` : "Hello"}</p>
          <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-ink bg-card px-3 py-1 text-sm font-semibold text-ink">
            <Flame size={16} strokeWidth={1.5} aria-hidden="true" />
            {streak === 0 ? "Start your streak" : `${streak}-day streak`}
          </span>
        </div>
        <ReadinessRing percent={percent} />
      </div>

      {today && (
        <h1 className="mt-6 text-2xl font-bold leading-snug text-ink">
          Today you crack <span className="swipe">{today.shortTitle}</span>
        </h1>
      )}

      {plan && (
        <section className="mt-6" aria-labelledby="plan-title">
          <h2 id="plan-title" className="text-base font-bold text-ink">
            Today’s plan
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
            <Sticky label="Now" task={plan[0]} colour="bg-sticky" tilt="-rotate-2" />
            <Sticky label="Next" task={plan[1]} colour="bg-sticky-pink" tilt="rotate-1" />
            <li className="col-span-2 rotate-[-0.6deg] rounded-sm bg-sticky-green p-4 shadow-md md:col-span-1">
              <p className="text-xs font-semibold text-ink">Done</p>
              {lastSection && lastTopic ? (
                <>
                  <p className="mt-1 flex items-start gap-2 font-semibold text-ink">
                    <Check size={20} strokeWidth={2.5} className="mt-0.5 shrink-0 text-tick" aria-hidden="true" />
                    {lastSection.title}
                  </p>
                  <p className="mt-1 text-sm text-ink">Read {relativeLabel(lastRead.readAt).toLowerCase()}</p>
                </>
              ) : (
                <p className="mt-1 text-sm text-ink">Nothing yet. Finish a section and it gets a tick here.</p>
              )}
            </li>
          </ul>
        </section>
      )}

      <section className="mt-8" aria-labelledby="chapters-title">
        <h2 id="chapters-title" className="text-base font-bold text-ink">
          Chapters
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {mine.map((t) => (
            <Link
              key={t.id}
              href={`/explore/${t.id}`}
              className={`flex min-h-28 flex-col justify-between rounded-xl p-4 text-bench ${chapterColour(t.id, t.tint)}`}
            >
              <span className="font-semibold leading-snug">{t.shortTitle}</span>
              <span className="mt-3 flex items-center justify-between text-sm">
                {Math.round(ready.get(t.id)! * 100)}% ready
                <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8" aria-labelledby="more-title">
        <h2 id="more-title" className="mb-3 text-base font-bold text-ink">
          More
        </h2>
        <QuickActions />
      </section>

      <p className="mt-8 text-xs text-muted">
        Board readiness is half sections read and half marks on questions, counted fully after{" "}
        {QUESTIONS_FOR_FULL_WEIGHT} questions per chapter.
      </p>
    </div>
  );
}

function Sticky({ label, task, colour, tilt }: { label: string; task: Task; colour: string; tilt: string }) {
  return (
    <li className={tilt}>
      <Link href={task.href} className={`flex h-full flex-col rounded-sm p-4 shadow-md ${colour}`}>
        <span className="text-xs font-semibold text-ink">{label}</span>
        <span className="mt-1 font-semibold leading-snug text-pen">{task.title}</span>
        <span className="mt-1 text-sm text-ink">{task.detail}</span>
      </Link>
    </li>
  );
}

function ReadinessRing({ percent }: { percent: number }) {
  const radius = 40;
  const around = 2 * Math.PI * radius;
  return (
    <div className="flex shrink-0 flex-col items-center rounded-2xl border border-grid bg-card p-3">
      <div
        className="relative h-20 w-20"
        role="img"
        aria-label={`Board readiness ${percent} percent`}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx={50} cy={50} r={radius} fill="none" stroke="var(--grid)" strokeWidth={10} />
          {percent > 0 && (
            <circle
              cx={50}
              cy={50}
              r={radius}
              fill="none"
              stroke="var(--tick)"
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={around}
              strokeDashoffset={around * (1 - percent / 100)}
            />
          )}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-ink">{percent}%</span>
      </div>
      <p className="mt-1 text-xs font-medium text-muted">Board readiness</p>
    </div>
  );
}

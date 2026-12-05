"use client";

import PageHeader from "@/components/PageHeader";
import { useEffect, useState } from "react";
import Link from "next/link";
import StatCard from "@/components/StatCard";
import ProgressRow from "@/components/ProgressRow";
import ProgressRing from "@/components/ProgressRing";
import ContinueLearningBanner from "@/components/ContinueLearningBanner";
import type { Topic } from "@/lib/content";
import { getProgress, isChapterRead, computeStats, type ComputedStats } from "@/lib/progress";
import { useUserClass, topicMatchesUserClass } from "@/lib/userClass";

export default function DashboardClient({ topics }: { topics: Topic[] }) {
  const [stats, setStats] = useState<ComputedStats | null>(null);
  const userClass = useUserClass();
  const classTopics = topics.filter((t) => topicMatchesUserClass(t.class, userClass));

  useEffect(() => {
    setStats(computeStats(getProgress(), classTopics));
    // Deliberately re-runs only when userClass changes, not on every
    // render — classTopics/topics are omitted since they'd otherwise be a
    // new array reference each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userClass]);

  if (!stats) return null;

  const topicById = Object.fromEntries(classTopics.map((t) => [t.id, t]));
  const mostRecent = stats.recentlyStudied[0];
  const bannerTopic = mostRecent ? topicById[mostRecent.topicId] : undefined;
  const progress = getProgress();
  const nextChapter = bannerTopic?.chapters.find(
    (c) => !isChapterRead(progress, bannerTopic.id, c.id)
  );

  return (
    <div>
      <PageHeader title="Today" />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Topics Learned" value={String(stats.topicsLearned)} tint="purple" />
        <StatCard label="Practice Score" value={`${stats.practiceScorePercent}%`} tint="plain" />
        <StatCard label="Reactions Solved" value={String(stats.reactionsSolved)} tint="green" />
        <StatCard label="Study Streak" value={`${stats.studyStreakDays} days`} tint="orange" />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[2fr_1fr]">
        <div className="min-w-0 rounded-2xl border border-grid bg-card p-5">
          <p className="mb-4 text-sm font-semibold text-ink">Recently Studied</p>
          {stats.recentlyStudied.length === 0 ? (
            <p className="text-sm text-muted">
              Nothing studied yet —{" "}
              <Link href="/explore" className="font-medium text-pen">
                head to Explore
              </Link>{" "}
              to start a topic.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {stats.recentlyStudied.map((t) => {
                const topic = topicById[t.topicId];
                if (!topic) return null;
                return (
                  <ProgressRow
                    key={topic.id}
                    icon={topic.icon}
                    tint={topic.tint} topicId={topic.id}
                    title={topic.short_title ?? topic.title}
                    percent={t.percent}
                  />
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-center rounded-2xl border border-grid bg-card p-5">
          <ProgressRing percent={stats.overallProgressPercent} />
        </div>
      </div>

      <div className="mt-4">
        {bannerTopic ? (
          <ContinueLearningBanner
            title={bannerTopic.title}
            subtitle={
              nextChapter
                ? `Chapter ${nextChapter.number}: ${nextChapter.title}`
                : "All chapters complete"
            }
            percent={mostRecent.percent}
            href={`/explore/${bannerTopic.id}`}
          />
        ) : (
          <Link
            href="/explore"
            className="flex items-center justify-between rounded-2xl border border-grid bg-card p-6"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Get Started</p>
              <p className="mt-1 text-lg font-bold text-ink">Pick a topic to start learning</p>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}

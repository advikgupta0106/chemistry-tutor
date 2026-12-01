"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import Link from "next/link";
import ContinueLearningCard from "@/components/ContinueLearningCard";
import QuickActions from "@/components/QuickActions";
import TopicRow from "@/components/TopicRow";
import type { Topic } from "@/lib/content";
import { getProgress, computeStats, relativeLabel, type ComputedStats } from "@/lib/progress";
import { getUserName, onUserNameChange } from "@/lib/userName";
import { useUserClass, topicMatchesUserClass } from "@/lib/userClass";

export default function HomeClient({ topics }: { topics: Topic[] }) {
  const [stats, setStats] = useState<ComputedStats | null>(null);
  const [userName, setUserNameState] = useState<string | null>(null);
  const userClass = useUserClass();
  const classTopics = topics.filter((t) => topicMatchesUserClass(t.class, userClass));

  useEffect(() => {
    setStats(computeStats(getProgress(), classTopics));
    setUserNameState(getUserName());
    return onUserNameChange(() => setUserNameState(getUserName()));
    // Deliberately re-runs only when userClass changes (to recompute stats
    // against the newly class-filtered topic list), not on every render —
    // classTopics/topics are omitted since they'd otherwise be a new array
    // reference each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userClass]);

  if (!stats) return null;

  const topicById = Object.fromEntries(classTopics.map((t) => [t.id, t]));
  const mostRecent = stats.recentlyStudied[0];
  const continueTopic = mostRecent ? topicById[mostRecent.topicId] : classTopics[0];
  const continuePercent = mostRecent ? mostRecent.percent : 0;

  const rowTopics = classTopics.slice(0, 3);

  return (
    <div className="mx-auto max-w-md px-6 pb-10 pt-8 md:max-w-2xl md:px-10">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink">
            {userName ? `Hello, ${userName} 👋` : "Hello 👋"}
          </h1>
          <p className="text-sm text-muted">Ready to explore today?</p>
        </div>
        <button className="relative flex h-10 w-10 items-center justify-center rounded-full bg-card">
          <Bell size={18} strokeWidth={1.5} className="text-muted" />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-pen" />
        </button>
      </div>

      {continueTopic && (
        <div className="mt-6">
          <ContinueLearningCard
            title={continueTopic.short_title ?? continueTopic.title}
            percent={continuePercent}
            href={`/explore/${continueTopic.id}`}
          />
        </div>
      )}

      <div className="mt-6">
        <h2 className="mb-3 text-sm font-semibold text-muted">Quick Actions</h2>
        <QuickActions />
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted">Topics</h2>
          <Link href="/explore" className="text-sm font-medium text-pen">
            View All
          </Link>
        </div>
        <div className="flex flex-col gap-2.5">
          {rowTopics.map((topic) => {
            const stat = stats.perTopic[topic.id];
            const subLabel = stat?.lastReadAt
              ? relativeLabel(stat.lastReadAt)
              : `${topic.chapters.length} Chapters`;
            return (
              <TopicRow
                key={topic.id}
                href={`/explore/${topic.id}`}
                icon={topic.icon}
                tint={topic.tint} topicId={topic.id}
                title={topic.short_title ?? topic.title}
                subLabel={subLabel}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

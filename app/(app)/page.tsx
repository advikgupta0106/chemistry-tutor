import HomeClient from "@/components/HomeClient";
import { getPublishedTopics } from "@/lib/content";
import { pageMetadata } from "@/lib/pageMetadata";
import { getBoardQuestions } from "@/lib/pastPapers";
import type { BoardIndex } from "@/lib/readiness";

export const metadata = pageMetadata(
  "Home",
  "Track your chemistry progress, pick up where you left off, and jump into topics, reactions, and practice."
);

export default function HomePage() {
  // Only what Home shows: the sections' full text stays on the server.
  const topics = getPublishedTopics().map((t) => ({
    id: t.id,
    title: t.title,
    shortTitle: t.short_title ?? t.title,
    tint: t.tint,
    class: t.class,
    chapters: t.chapters.map((c) => ({ id: c.id, title: c.title })),
  }));
  const board: BoardIndex = Object.fromEntries(
    getBoardQuestions().map((q) => [q.id, { chapterId: q.chapterId, marks: q.marks }])
  );
  return <HomeClient topics={topics} board={board} />;
}

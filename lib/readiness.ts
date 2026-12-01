import type { ProgressData } from "@/lib/progress";
import type { PastPaperAttempt } from "@/lib/pastPaperAttempts";

// Board readiness: how ready the student's own work on this device shows
// them to be, chapter by chapter. Half is sections read, half is questions:
// marks earned on this chapter's practice and board questions, reaching full
// weight once they've tried QUESTIONS_FOR_FULL_WEIGHT of them (so one lucky
// answer doesn't read as "ready").
export const QUESTIONS_FOR_FULL_WEIGHT = 10;

export type BoardIndex = Record<string, { chapterId: string; marks: number }>;

// Share of the marks earned (0–1), or null if it hasn't been marked yet.
function earned(a: PastPaperAttempt, marks: number): number | null {
  if (a.kind === "option") return a.correct ? 1 : 0;
  if (a.aiMark) return a.aiMark.result.total_awarded / a.aiMark.result.max_marks;
  return a.revealed ? a.score / marks : null;
}

export function chapterReadiness(
  topic: { id: string; chapters: { id: string }[] },
  progress: ProgressData,
  attempts: Record<string, PastPaperAttempt>,
  board: BoardIndex
): number {
  const sectionIds = new Set(topic.chapters.map((c) => c.id));
  const read = new Set(
    progress.chaptersRead.filter((c) => c.topicId === topic.id && sectionIds.has(c.chapterId)).map((c) => c.chapterId)
  ).size;

  // Latest try at each question.
  const scores = new Map<string, number>();
  for (const a of progress.answers) if (a.topicId === topic.id) scores.set(a.questionId, a.correct ? 1 : 0);
  for (const [id, attempt] of Object.entries(attempts)) {
    const q = board[id];
    if (q?.chapterId !== topic.id) continue;
    const share = earned(attempt, q.marks);
    if (share !== null) scores.set(`board:${id}`, share);
  }

  const tried = scores.size;
  const average = tried ? [...scores.values()].reduce((s, v) => s + v, 0) / tried : 0;
  const weight = Math.min(1, tried / QUESTIONS_FOR_FULL_WEIGHT);
  return 0.5 * (read / Math.max(1, topic.chapters.length)) + 0.5 * average * weight;
}

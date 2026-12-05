import type { ProgressData } from "@/lib/progress";
import type { PastPaperAttempt } from "@/lib/pastPaperAttempts";

// Board readiness. PROVISIONAL: this formula was invented for the prototype
// and still needs Advik's approval. Everything about it lives in this file.
//
// For each chapter of the student's class:
//   readiness = 0.5 × (sections read ÷ sections in the chapter)
//             + 0.5 × (average share of marks earned on the questions tried)
//                   × min(1, questions tried ÷ QUESTIONS_FOR_FULL_WEIGHT)
// "Questions tried" counts the latest try at each MCQ-practice question and
// each marked past-paper question in that chapter. The second factor stops one
// lucky answer from reading as "ready". Overall readiness is the plain average
// over the chapters. Nothing here is weighted by board-exam marks.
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

// Shown behind the "How is this worked out?" button, in one sentence.
export const READINESS_EXPLANATION = `Half comes from the sections you've read and half from your marks on practice and past-paper questions, which count fully once you've tried ${QUESTIONS_FOR_FULL_WEIGHT} in a chapter; the ring is the average over your class's chapters.`;

// Overall readiness (0–1) and each chapter's, for the student's chapters.
export function boardReadiness(
  topics: { id: string; chapters: { id: string }[] }[],
  progress: ProgressData,
  attempts: Record<string, PastPaperAttempt>,
  board: BoardIndex
): { overall: number; byChapter: Map<string, number> } {
  const byChapter = new Map(topics.map((t) => [t.id, chapterReadiness(t, progress, attempts, board)]));
  const overall = topics.length ? [...byChapter.values()].reduce((s, v) => s + v, 0) / topics.length : 0;
  return { overall, byChapter };
}

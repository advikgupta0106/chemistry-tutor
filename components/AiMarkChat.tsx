import { Check, Lightbulb, Loader2, RotateCcw, X } from "lucide-react";
import FormulaText from "@/components/FormulaText";
import { displayText, formatMarks } from "@/lib/boardText";
import { formatFormula } from "@/lib/formatFormula";
import type { AiMarkedPoint, AiMarkResult } from "@/lib/markAnswer";

export type ChatReply =
  | { kind: "loading"; elapsed: number }
  | { kind: "error"; message: string; onRetry: () => void }
  | { kind: "result"; result: AiMarkResult; stale: boolean };

// AI marking as a short chat: the student's answer on the right, the
// examiner's replies on the left.
export default function AiMarkChat({ answer, reply }: { answer: string; reply: ChatReply }) {
  return (
    <div className="mt-5 flex flex-col gap-3" aria-live="polite">
      <div className="ml-8 self-end rounded-2xl rounded-br-sm bg-pen-tint px-4 py-3">
        <p className="text-xs font-semibold text-ink">You</p>
        <p className="mt-1 whitespace-pre-line break-words text-sm text-ink">
          <FormulaText text={formatFormula(answer)} />
        </p>
      </div>

      {reply.kind === "loading" && (
        <Bubble>
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <Loader2 size={18} strokeWidth={1.5} className="shrink-0 animate-spin text-pen motion-reduce:animate-none" />
            Marking your answer… {reply.elapsed > 0 ? `${reply.elapsed}s` : ""}
          </p>
          {reply.elapsed >= 6 && (
            <p className="mt-1 text-sm text-muted">
              Waking up the marking server. The first answer after a quiet spell can take up to a minute.
            </p>
          )}
        </Bubble>
      )}

      {reply.kind === "error" && (
        <Bubble>
          <p className="text-sm text-ink">{reply.message}</p>
          <button
            onClick={reply.onRetry}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-pen bg-card px-3 py-1.5 text-xs font-semibold text-pen"
          >
            <RotateCcw size={14} strokeWidth={1.5} />
            Retry
          </button>
        </Bubble>
      )}

      {reply.kind === "result" && <Result result={reply.result} stale={reply.stale} />}
    </div>
  );
}

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="mr-4 min-w-0 self-start rounded-2xl rounded-bl-sm border border-grid bg-card px-4 py-3">{children}</div>
  );
}

function Result({ result, stale }: { result: AiMarkResult; stale: boolean }) {
  const branches = [...new Set(result.points.map((p) => p.branch))];
  const branchTotal = (b: number) =>
    result.points.filter((p) => p.branch === b).reduce((s, p) => s + p.awarded_marks, 0);
  // Only the best branch of an "OR" choice counts.
  const counted = branches.reduce((best, b) => (branchTotal(b) > branchTotal(best) ? b : best), branches[0]);
  const points = result.points.filter((p) => p.branch === counted);
  const others = result.points.filter((p) => p.branch !== counted);
  const right = points.filter((p) => p.awarded_marks > 0);
  const missed = points.filter((p) => p.awarded_marks < p.max_marks);
  const bonusLabel = result.practice_bonus === 1 ? "+1" : `+${formatMarks(result.practice_bonus)}`;

  return (
    <>
      <Bubble>
        <p className="text-xs font-semibold text-muted">AI marking</p>
        <p className={`mt-1 text-3xl font-bold ${result.total_awarded > 0 ? "text-tick" : "text-ink"}`}>
          {formatMarks(result.total_awarded)} / {result.max_marks}
        </p>
        {result.practice_bonus > 0 && (
          <p className="mt-2 inline-block rounded-full bg-hl-yellow px-3 py-1 text-xs font-semibold text-bench">
            Practice mark {formatMarks(result.practice_total)} / {result.max_marks} · includes {bonusLabel} encouragement
          </p>
        )}
        {stale && (
          <p className="mt-2 rounded-lg bg-sticky px-3 py-2 text-xs text-ink">
            You’ve changed your answer since this was marked. Mark it again to update.
          </p>
        )}
        {result.feedback && (
          <p className="mt-3 whitespace-pre-line text-sm text-ink">
            <FormulaText text={formatFormula(result.feedback)} />
          </p>
        )}
      </Bubble>

      {right.length > 0 && (
        <Bubble>
          <p className="text-sm font-semibold text-ink">What you got right</p>
          <ul className="mt-2 flex flex-col gap-2.5">
            {right.map((p, i) => (
              <li key={i} className="flex items-start gap-2">
                <Check size={18} strokeWidth={2.5} className="mt-0.5 shrink-0 text-tick" aria-hidden="true" />
                <PointText point={p} reason={p.awarded_marks >= p.max_marks} />
              </li>
            ))}
          </ul>
        </Bubble>
      )}

      {missed.length > 0 && (
        <Bubble>
          <ul className="flex flex-col gap-3">
            {missed.map((p, i) => (
              <li key={i} className="flex items-start gap-2">
                <X size={18} strokeWidth={2.5} className="mt-0.5 shrink-0 text-red-pen" aria-hidden="true" />
                <div className="min-w-0 text-sm">
                  <p className="whitespace-pre-line text-red-text">
                    Missed: {displayText(p.point ?? "(drawn in the official scheme)")}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    <Marks point={p} /> · <FormulaText text={formatFormula(p.reason)} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Bubble>
      )}

      {result.caution_notes.length > 0 && (
        <div className="mr-8 rotate-[-0.8deg] self-start rounded-sm bg-sticky p-4 shadow-md">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            <Lightbulb size={16} strokeWidth={1.5} aria-hidden="true" />
            Keep this in mind next time
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-ink">
            {result.caution_notes.map((n, i) => (
              <li key={i}>
                <FormulaText text={formatFormula(n)} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {others.length > 0 && (
        <details className="mr-4 self-start rounded-2xl border border-grid bg-card px-4 py-3">
          <summary className="cursor-pointer text-sm font-semibold text-pen">The other “OR” choice (not counted)</summary>
          <ul className="mt-2 flex flex-col gap-2.5">
            {others.map((p, i) => (
              <li key={i}>
                <PointText point={p} reason />
              </li>
            ))}
          </ul>
        </details>
      )}

      <p className="text-xs text-muted">AI marking is a guide. The official marking scheme is the final word.</p>
    </>
  );
}

function Marks({ point }: { point: AiMarkedPoint }) {
  return (
    <>
      {formatMarks(point.awarded_marks)} / {formatMarks(point.max_marks)}
    </>
  );
}

function PointText({ point, reason }: { point: AiMarkedPoint; reason: boolean }) {
  return (
    <div className="min-w-0 text-sm">
      <p className="whitespace-pre-line text-ink">
        <FormulaText text={displayText(point.point ?? "(drawn in the official scheme)")} />
      </p>
      <p className="mt-0.5 text-xs text-muted">
        <Marks point={point} />
        {reason && (
          <>
            {" · "}
            <FormulaText text={formatFormula(point.reason)} />
          </>
        )}
      </p>
    </div>
  );
}

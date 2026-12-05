import { AlertCircle, RotateCcw } from "lucide-react";

// Every error, validation failure and failed request looks the same: red-text
// message and icon on a red-text 8% tint. Red decorates nothing else.
export default function ErrorBox({
  children,
  onRetry,
  retryLabel = "Retry",
  className = "",
}: {
  children: React.ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}) {
  return (
    <div role="alert" className={`error-tint flex items-start gap-3 rounded-xl p-4 ${className}`}>
      <AlertCircle size={20} strokeWidth={1.5} className="mt-0.5 shrink-0 text-red-text" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="text-sm text-red-text">{children}</div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-control-border bg-card px-4 text-sm font-semibold text-ink"
          >
            <RotateCcw size={16} strokeWidth={1.5} aria-hidden="true" />
            {retryLabel}
          </button>
        )}
      </div>
    </div>
  );
}

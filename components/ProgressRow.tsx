import TopicIcon from "@/components/TopicIcon";

export default function ProgressRow({
  icon,
  tint,
  topicId,
  title,
  percent,
}: {
  icon: string;
  tint: string;
  topicId?: string;
  title: string;
  percent: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <TopicIcon icon={icon} tint={tint} topicId={topicId} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-ink">{title}</p>
        <div className="mt-1.5 h-1.5 w-full rounded-full bg-grid">
          <div
            className="h-1.5 rounded-full bg-pen"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
      <span className="shrink-0 text-sm font-medium text-muted">{percent}%</span>
    </div>
  );
}

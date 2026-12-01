import Link from "next/link";
import { ChevronRight } from "lucide-react";
import TopicIcon from "@/components/TopicIcon";

export default function TopicRow({
  href,
  icon,
  tint,
  topicId,
  title,
  subLabel,
}: {
  href: string;
  icon: string;
  tint: string;
  topicId?: string;
  title: string;
  subLabel: string;
}) {
  return (
    <Link
      href={href}
      className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-grid bg-card p-3"
    >
      <TopicIcon icon={icon} tint={tint} topicId={topicId} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{title}</p>
        <p className="text-xs text-muted">{subLabel}</p>
      </div>
      <ChevronRight size={18} strokeWidth={1.5} className="shrink-0 text-muted" />
    </Link>
  );
}

import { chapterColour } from "@/lib/chapterColour";
import { Atom, FlaskConical, Share2, Table2, Flame, Scale, Repeat, Hexagon, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  atom: Atom,
  flask: FlaskConical,
  bonds: Share2,
  table: Table2,
  flame: Flame,
  scale: Scale,
  redox: Repeat,
  hexagon: Hexagon,
};

export default function TopicIcon({
  icon,
  tint,
  topicId,
  size = "md",
}: {
  icon: string;
  tint: string;
  topicId?: string;
  size?: "sm" | "md";
}) {
  const Icon = ICONS[icon] ?? Atom;
  const box = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const iconSize = size === "sm" ? 18 : 20;

  return (
    <div className={`flex ${box} shrink-0 items-center justify-center rounded-xl ${chapterColour(topicId, tint)}`}>
      <Icon size={iconSize} strokeWidth={1.5} className="text-bench" />
    </div>
  );
}

import Link from "next/link";
import { Beaker, Scale, Atom, ClipboardCheck, type LucideIcon } from "lucide-react";

const ACTIONS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Solve Reaction", href: "/reactions", icon: Beaker },
  { label: "Balance Equation", href: "/reactions?tab=balance", icon: Scale },
  { label: "Explore Elements", href: "/explore", icon: Atom },
  { label: "Practice Quiz", href: "/practice", icon: ClipboardCheck },
];

export default function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {ACTIONS.map(({ label, href, icon: Icon }) => (
        <Link
          key={label}
          href={href}
          className="flex items-center gap-2.5 rounded-xl border border-pen bg-card p-3 text-sm font-medium text-pen hover:bg-pen-tint"
        >
          <Icon size={18} strokeWidth={1.5} className="shrink-0" />
          {label}
        </Link>
      ))}
    </div>
  );
}

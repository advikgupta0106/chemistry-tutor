import Link from "next/link";
import MoleculeHero from "@/components/MoleculeHero";

export default function ContinueLearningBanner({
  title,
  subtitle,
  percent,
  href,
}: {
  title: string;
  subtitle: string;
  percent: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="relative flex items-center justify-between overflow-hidden rounded-2xl border border-grid bg-card p-6"
    >
      <div className="relative max-w-md">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Continue Learning
        </p>
        <p className="mt-1 text-lg font-bold text-ink">{title}</p>
        <p className="text-sm text-muted">{subtitle}</p>
        <div className="mt-3 h-1.5 w-64 max-w-full rounded-full bg-grid">
          <div className="h-1.5 rounded-full bg-pen" style={{ width: `${percent}%` }} />
        </div>
      </div>
      <div className="absolute -right-8 top-1/2 hidden h-40 w-40 -translate-y-1/2 opacity-70 sm:block">
        <MoleculeHero />
      </div>
    </Link>
  );
}

import Link from "next/link";
import MoleculeHero from "@/components/MoleculeHero";

export default function ContinueLearningCard({
  title,
  percent,
  href,
}: {
  title: string;
  percent: number;
  href: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-grid bg-card p-4">
      <div className="absolute -right-6 -top-6 h-32 w-32 opacity-70">
        <MoleculeHero />
      </div>
      <div className="relative max-w-[65%]">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Continue Learning
        </p>
        <p className="mt-1 text-lg font-bold text-ink">{title}</p>
        <p className="mt-0.5 text-sm font-medium text-pen">{percent}% complete</p>
        <Link
          href={href}
          className="mt-3 inline-block rounded-full border border-pen px-4 py-1.5 text-xs font-semibold text-pen"
        >
          Continue
        </Link>
      </div>
    </div>
  );
}

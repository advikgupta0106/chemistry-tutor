const TINT_CLASSES: Record<string, string> = {
  purple: "bg-card",
  green: "bg-sticky-green",
  orange: "bg-sticky",
  plain: "bg-card",
};

export default function StatCard({
  label,
  value,
  tint = "plain",
}: {
  label: string;
  value: string;
  tint?: "purple" | "green" | "orange" | "plain";
}) {
  return (
    <div className={`rounded-2xl border border-grid p-4 ${TINT_CLASSES[tint]}`}>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink sm:text-[28px]">{value}</p>
    </div>
  );
}

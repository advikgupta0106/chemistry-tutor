"use client";

// In-page tabs / segmented control. Selected: pen-tint background, 1.5px pen
// border, pen text. Never a solid pen fill.
export default function SegmentedTabs<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={`min-h-11 rounded-lg border px-4 text-[15px] ${
              on ? "selected font-semibold" : "border-control-border bg-card font-medium text-ink hover:border-pen"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

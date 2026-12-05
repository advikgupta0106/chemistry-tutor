"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";
import { READINESS_EXPLANATION } from "@/lib/readiness";

// Board-readiness ring with a "How is this worked out?" button next to it.
export default function ReadinessRing({ percent }: { percent: number }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const radius = 40;
  const around = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-start gap-1">
        <div className="relative h-20 w-20" role="img" aria-label={`Board readiness ${percent} percent`}>
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx={50} cy={50} r={radius} fill="none" stroke="var(--grid)" strokeWidth={10} />
            {percent > 0 && (
              <circle
                cx={50}
                cy={50}
                r={radius}
                fill="none"
                stroke="var(--tick)"
                strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={around}
                strokeDashoffset={around * (1 - percent / 100)}
              />
            )}
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-heading text-lg font-bold text-ink">
            {percent}%
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          aria-label="How is this worked out?"
          title="How is this worked out?"
          className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:text-pen"
        >
          <Info size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1 text-[13px] font-semibold leading-[18px] text-muted">Board readiness</p>
      {open && (
        <p id={id} className="mt-2 max-w-64 text-sm leading-5 text-ink">
          {READINESS_EXPLANATION}
        </p>
      )}
    </div>
  );
}

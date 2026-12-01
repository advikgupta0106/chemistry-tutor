"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { setAppearance, useAppearance, type Appearance } from "@/lib/theme";

const OPTIONS: { value: Appearance; label: string; icon: LucideIcon }[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

// System / Light / Dark. Used in Settings and, once, right after the class
// choice on a first visit. Applies straight away so the student sees it.
export default function AppearancePicker() {
  const current = useAppearance();

  return (
    <div className="flex gap-2" role="radiogroup" aria-label="Appearance">
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const on = current === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setAppearance(value)}
            className={`flex flex-1 flex-col items-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold ${
              on ? "bg-pen text-paper" : "bg-card text-pen ring-1 ring-inset ring-pen"
            }`}
          >
            <Icon size={18} strokeWidth={1.5} />
            {label}
          </button>
        );
      })}
    </div>
  );
}

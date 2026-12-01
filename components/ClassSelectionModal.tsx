"use client";

import { useEffect, useState } from "react";
import { GraduationCap, SunMoon } from "lucide-react";
import AppearancePicker from "@/components/AppearancePicker";
import { getUserClass, setUserClass, type UserClass } from "@/lib/userClass";

const OPTIONS: { value: UserClass; label: string; hint: string }[] = [
  { value: "10", label: "Class 10", hint: "NCERT Class 10 Chemistry" },
  { value: "11", label: "Class 11", hint: "NCERT Class 11 Chemistry" },
];

// Shown once, the first time the app loads with no class chosen yet — every
// class-filtered list (Explore, Home, the reaction solver's chapter picker)
// depends on this being set, so there's no skip option. Settings is where a
// student changes it afterward. Choosing a class leads straight to the one
// other first-visit question: light or dark.
export default function ClassSelectionModal() {
  const [step, setStep] = useState<"closed" | "class" | "theme">("closed");

  useEffect(() => {
    if (getUserClass() === null) setStep("class");
  }, []);

  if (step === "closed") return null;

  function choose(value: UserClass) {
    setUserClass(value);
    setStep("theme");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bench/70 px-6 backdrop-blur-sm">
      {step === "class" ? (
        <div className="w-full max-w-sm rounded-2xl border border-grid bg-card p-6">
          <div className="flex items-center gap-2">
            <GraduationCap size={20} strokeWidth={1.5} className="text-pen" />
            <h2 className="text-base font-bold text-ink">Which class are you in?</h2>
          </div>
          <p className="mt-1 text-sm text-muted">
            This sets which chapters and topics you see. You can change it later in Settings.
          </p>

          <div className="mt-5 flex flex-col gap-2.5">
            {OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => choose(opt.value)}
                className="rounded-xl border border-pen bg-card p-4 text-left hover:bg-pen-tint"
              >
                <p className="text-sm font-semibold text-ink">{opt.label}</p>
                <p className="text-xs text-muted">{opt.hint}</p>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          className="w-full max-w-sm rounded-2xl border border-grid bg-card p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="theme-title"
        >
          <div className="flex items-center gap-2">
            <SunMoon size={20} strokeWidth={1.5} className="text-pen" />
            <h2 id="theme-title" className="text-base font-bold text-ink">
              Light or dark?
            </h2>
          </div>
          <p className="mb-5 mt-1 text-sm text-muted">
            Pick how Atomica looks. You can change it later in Settings.
          </p>
          <AppearancePicker />
          <button
            onClick={() => setStep("closed")}
            className="mt-5 w-full rounded-xl bg-pen py-3 text-sm font-semibold text-paper"
          >
            Start learning
          </button>
        </div>
      )}
    </div>
  );
}

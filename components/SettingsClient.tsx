"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import AppearancePicker from "@/components/AppearancePicker";
import { clearProgress } from "@/lib/progress";
import { clearNotes } from "@/lib/notes";
import { clearBookmarks } from "@/lib/bookmarks";
import { clearUserName, getUserName, setUserName } from "@/lib/userName";
import { useUserClass, setUserClass, type UserClass } from "@/lib/userClass";

type ClearAction = {
  key: string;
  label: string;
  description: string;
  onClear: () => void;
};

const ACTIONS: ClearAction[] = [
  {
    key: "progress",
    label: "Clear Progress Data",
    description: "Chapters read, quiz answers, and reactions solved.",
    onClear: clearProgress,
  },
  {
    key: "notes",
    label: "Clear Notes",
    description: "Everything saved in your Notebook.",
    onClear: clearNotes,
  },
  {
    key: "bookmarks",
    label: "Clear Bookmarks",
    description: "Saved topics and molecules.",
    onClear: clearBookmarks,
  },
];

export default function SettingsClient() {
  const [confirming, setConfirming] = useState<string | null>(null);
  const [cleared, setCleared] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameSaved, setNameSaved] = useState(false);
  const userClass = useUserClass();

  useEffect(() => {
    setName(getUserName() ?? "");
  }, []);

  function handleChangeClass(value: UserClass) {
    // setUserClass fires the change event every class-filtered list
    // (Explore, Home, the reaction solver's chapter picker) listens for via
    // useUserClass — they refilter immediately, no reload needed.
    setUserClass(value);
  }

  function handleClick(action: ClearAction) {
    if (confirming !== action.key) {
      setConfirming(action.key);
      return;
    }
    action.onClear();
    setConfirming(null);
    setCleared(action.key);
    setTimeout(() => setCleared(null), 2000);
  }

  function handleSaveName() {
    const trimmed = name.trim();
    if (trimmed) {
      setUserName(trimmed);
    } else {
      clearUserName();
    }
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  }

  return (
    <div className="mx-auto max-w-md px-6 pb-10 pt-8 md:max-w-2xl md:px-10">
      <h1 className="text-lg font-bold text-ink">Settings</h1>
      <p className="text-sm text-muted">Manage your account and local data.</p>

      <div className="mt-6 rounded-2xl border border-grid bg-card p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pen-tint text-lg font-bold text-pen">
            {name.trim() ? name.trim()[0].toUpperCase() : "?"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Your Name</p>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSaveName();
              }}
              placeholder="Add your name"
              className="mt-0.5 w-full bg-transparent text-sm font-medium text-ink placeholder:text-muted focus:outline-none"
            />
          </div>
          <button
            onClick={handleSaveName}
            className="shrink-0 rounded-lg bg-pen px-3 py-1.5 text-xs font-semibold text-paper"
          >
            Save
          </button>
        </div>
        {nameSaved && <p className="mt-2 text-xs font-medium text-tick">Saved.</p>}
      </div>

      <div className="mt-6 rounded-2xl border border-grid bg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Class</p>
        <p className="mt-0.5 text-xs text-muted">
          Sets which chapters and topics you see across the app.
        </p>
        <div className="mt-3 flex gap-2">
          {(["10", "11"] as const).map((c) => (
            <button
              key={c}
              onClick={() => handleChangeClass(c)}
              className={`flex-1 rounded-xl py-2.5 text-sm font-semibold ${
                userClass === c ? "bg-pen text-paper" : "bg-card text-pen ring-1 ring-inset ring-pen"
              }`}
            >
              Class {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-grid bg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Appearance</p>
        <p className="mb-3 mt-0.5 text-xs text-muted">System follows your phone&apos;s light or dark setting.</p>
        <AppearancePicker />
      </div>

      <div className="mt-6">
        <p className="mb-3 text-sm font-semibold text-muted">Data</p>
        <p className="mb-3 text-xs text-muted">
          Everything in this app is stored only on this device for now (no account or server yet).
        </p>
        <div className="flex flex-col gap-2.5">
          {ACTIONS.map((action) => (
            <div key={action.key} className="rounded-2xl border border-grid bg-card p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{action.label}</p>
                  <p className="text-xs text-muted">{action.description}</p>
                </div>
                <button
                  onClick={() => handleClick(action)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    confirming === action.key
                      ? "bg-ink text-paper"
                      : "border border-pen bg-card text-pen"
                  }`}
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                  {confirming === action.key ? "Confirm" : "Clear"}
                </button>
              </div>
              {cleared === action.key && (
                <p className="mt-2 text-xs font-medium text-tick">Cleared.</p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-grid bg-card p-4">
        <p className="text-sm font-medium text-ink">About</p>
        <p className="mt-1 text-xs text-muted">Atomica — exam-ready chemistry for CBSE Class XI–XII.</p>
      </div>
    </div>
  );
}

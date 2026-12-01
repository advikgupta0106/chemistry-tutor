"use client";

import { useEffect, useState } from "react";
import { THEME_KEY } from "@/lib/themeScript";

// Light/dark choice, saved in localStorage only (no accounts), same pattern
// as lib/userClass.ts. "system" follows prefers-color-scheme.

export type Appearance = "system" | "light" | "dark";

const CHANGE_EVENT = "atomica-appearance-change";
const DARK_QUERY = "(prefers-color-scheme: dark)";

// Choice for this visit when storage is blocked (private browsing).
let unsaved: Appearance | null = null;

export function getAppearance(): Appearance {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    // Fall through to this visit's choice.
  }
  return unsaved ?? "system";
}

function apply(): void {
  const choice = getAppearance();
  const dark = choice === "dark" || (choice === "system" && window.matchMedia(DARK_QUERY).matches);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
}

export function setAppearance(value: Appearance): void {
  unsaved = value;
  try {
    window.localStorage.setItem(THEME_KEY, value);
  } catch {
    // Storage unavailable: the choice still applies until the tab closes.
  }
  apply();
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useAppearance(): Appearance {
  const [value, setValue] = useState<Appearance>("system");
  useEffect(() => {
    const sync = () => setValue(getAppearance());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return value;
}

// Mounted once in the root layout: keeps every open page in step when the
// phone switches theme or another tab changes the setting.
export function useThemeSync(): void {
  useEffect(() => {
    const mq = window.matchMedia(DARK_QUERY);
    mq.addEventListener("change", apply);
    window.addEventListener("storage", apply);
    return () => {
      mq.removeEventListener("change", apply);
      window.removeEventListener("storage", apply);
    };
  }, []);
}

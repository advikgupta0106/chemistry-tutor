import { BookOpen, CalendarCheck, PenLine, UserRound, type LucideIcon } from "lucide-react";

// The four places in the app. Every route belongs to exactly one, and the
// nav highlights it from the URL alone (never from focus or a past click).

export type SectionId = "today" | "learn" | "practice" | "me";

export type Tab = { href: string; label: string };

export type Section = {
  id: SectionId;
  label: string;
  href: string;
  icon: LucideIcon;
  // Routes (and their children) that belong here.
  prefixes: string[];
  // Shown under the page title on the section's main pages.
  tabs: Tab[];
};

export const SECTIONS: Section[] = [
  { id: "today", label: "Today", href: "/dashboard", icon: CalendarCheck, prefixes: ["/dashboard"], tabs: [] },
  {
    id: "learn",
    label: "Learn",
    href: "/explore",
    icon: BookOpen,
    prefixes: ["/explore", "/molecules", "/molecule", "/reactions", "/mechanism"],
    tabs: [
      { href: "/explore", label: "Chapters" },
      { href: "/molecules", label: "Molecules" },
      { href: "/reactions", label: "Reactions" },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    href: "/past-papers",
    icon: PenLine,
    prefixes: ["/past-papers", "/practice", "/mistakes"],
    tabs: [
      { href: "/past-papers", label: "Past questions" },
      { href: "/practice", label: "MCQ practice" },
      { href: "/past-papers/test", label: "Section tests" },
    ],
  },
  {
    id: "me",
    label: "Me",
    href: "/progress",
    icon: UserRound,
    prefixes: ["/progress", "/saved", "/notebook", "/bookmarks", "/settings"],
    tabs: [
      { href: "/progress", label: "Progress" },
      { href: "/saved", label: "Saved" },
      { href: "/settings", label: "Settings" },
    ],
  },
];

const under = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

export function sectionFor(path: string): Section | undefined {
  if (path === "/") return SECTIONS[0];
  return SECTIONS.find((s) => s.prefixes.some((p) => under(path, p)));
}

// The tab for this exact page, if it is one of its section's tab pages.
export function tabFor(path: string, section: Section | undefined): Tab | undefined {
  return section?.tabs.find((t) => t.href === path);
}

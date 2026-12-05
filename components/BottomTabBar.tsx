"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SECTIONS, sectionFor } from "@/lib/nav";

// Below 1024px. 64px tall plus the phone's safe area. The active item comes
// from the URL only.
export default function BottomTabBar() {
  const current = sectionFor(usePathname())?.id;

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-grid bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto flex h-16 max-w-xl items-center gap-1 px-2">
        {SECTIONS.map(({ id, href, label, icon: Icon }) => {
          const active = id === current;
          return (
            <Link
              key={id}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-[13px] ${
                active ? "bg-pen-tint font-semibold text-pen" : "font-medium text-muted hover:bg-paper"
              }`}
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

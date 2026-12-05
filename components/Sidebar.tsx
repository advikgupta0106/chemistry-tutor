"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";
import { SECTIONS, sectionFor } from "@/lib/nav";

// Desktop (1024px and up). The active item comes from the URL only.
export default function Sidebar() {
  const current = sectionFor(usePathname())?.id;

  return (
    <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col border-r border-grid bg-card px-4 py-6 lg:flex">
      <Link href="/dashboard" className="mb-8 flex h-11 items-center self-start rounded-lg px-3" aria-label="Atomica, go to Today">
        <Logo />
      </Link>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {SECTIONS.map(({ id, href, label, icon: Icon }) => {
          const active = id === current;
          return (
            <Link
              key={id}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] ${
                active ? "bg-pen-tint font-semibold text-pen" : "font-medium text-muted hover:bg-paper"
              }`}
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

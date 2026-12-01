"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Atom, NotebookText, TrendingUp, Settings } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/molecules", label: "Molecules", icon: Atom },
  { href: "/notebook", label: "Notebook", icon: NotebookText },
  { href: "/progress", label: "Progress", icon: TrendingUp },
  // Was "/profile", which doesn't exist as a route (a broken link) —
  // /settings is the closest real equivalent (account + local data).
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-grid bg-card md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-between px-2 py-2">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg py-1.5 ${active ? "bg-pen-tint" : ""}`}
            >
              <Icon
                size={20}
                strokeWidth={1.5}
                className={active ? "text-pen" : "text-muted"}
              />
              <span className={`truncate text-[11px] ${active ? "font-medium text-pen" : "text-muted"}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

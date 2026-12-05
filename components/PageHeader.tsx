"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sectionFor, tabFor } from "@/lib/nav";

export type Crumb = { label: string; href?: string };

// The same header block at the top of every page: optional breadcrumb, the
// page title, an optional one-line description, then the section's tabs on
// the section's main pages. Actions sit to the right of the title.
export default function PageHeader({
  title,
  description,
  breadcrumb,
  actions,
  subtitle,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  breadcrumb?: Crumb[];
  actions?: React.ReactNode;
  // Sits right under the title (e.g. a molecule's formula).
  subtitle?: React.ReactNode;
}) {
  const path = usePathname();
  const section = sectionFor(path);
  const onTab = tabFor(path, section);

  return (
    <header className="mb-6">
      {breadcrumb && breadcrumb.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-2 text-[13px] leading-[18px] text-muted">
          <ol className="flex flex-wrap items-center gap-x-1.5">
            {breadcrumb.map((c, i) => (
              <li key={i} className="flex items-center gap-x-1.5">
                {i > 0 && <span aria-hidden="true">/</span>}
                {c.href ? (
                  <Link href={c.href} className="text-pen hover:underline">
                    {c.label}
                  </Link>
                ) : (
                  <span>{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-page-title text-ink">{title}</h1>
          {subtitle && <div className="mt-1">{subtitle}</div>}
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {onTab && section && (
        <nav aria-label={`${section.label} sections`} className="mt-5 flex gap-1 overflow-x-auto border-b border-grid">
          {section.tabs.map((t) => {
            const active = t.href === onTab.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`-mb-px flex min-h-11 shrink-0 items-center border-b-2 px-3 text-[15px] ${
                  active ? "border-pen font-semibold text-pen" : "border-transparent font-medium text-muted hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}

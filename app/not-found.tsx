import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <PageShell>
      <PageHeader
        title="Page not found"
        description="The page you're looking for may have moved, or the link might be broken."
      />
      <Link
        href="/dashboard"
        className="inline-flex min-h-11 items-center rounded-lg bg-pen px-5 text-[15px] font-semibold text-card"
      >
        Go to Today
      </Link>
    </PageShell>
  );
}

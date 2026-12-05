import Link from "next/link";
import Logo from "@/components/Logo";
import MoleculeHero from "@/components/MoleculeHero";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import { pageMetadata } from "@/lib/pageMetadata";

export const metadata = pageMetadata("Welcome", "Your intelligent companion for chemistry mastery.");

export default function WelcomePage() {
  return (
    <PageShell>
      <div className="mb-6 lg:hidden">
        <Logo />
      </div>
      <PageHeader title="Welcome to Atomica" description="Your intelligent companion for chemistry mastery." />
      <div className="mb-8 aspect-[380/320] w-full max-w-md overflow-hidden rounded-xl" aria-hidden="true">
        <MoleculeHero />
      </div>
      <Link
        href="/dashboard"
        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-pen px-5 text-[15px] font-semibold text-card sm:w-auto"
      >
        Get started
      </Link>
    </PageShell>
  );
}

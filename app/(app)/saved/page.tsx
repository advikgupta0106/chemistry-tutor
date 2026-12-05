import SavedClient from "@/components/SavedClient";
import { getAllMolecules, getAllTopics } from "@/lib/content";
import { pageMetadata } from "@/lib/pageMetadata";

export const metadata = pageMetadata("Saved", "Your notes and bookmarks, saved on this device.");

export default async function SavedPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return (
    <SavedClient
      initialTab={tab === "bookmarks" ? "bookmarks" : "notes"}
      allTopics={getAllTopics()}
      allMolecules={getAllMolecules()}
    />
  );
}

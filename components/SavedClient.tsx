"use client";

import { useState } from "react";
import BookmarksClient from "@/components/BookmarksClient";
import NotebookClient from "@/components/NotebookClient";
import PageHeader from "@/components/PageHeader";
import SegmentedTabs from "@/components/SegmentedTabs";
import type { Molecule, Topic } from "@/lib/content";

type SavedTab = "notes" | "bookmarks";

// Me > Saved: the notebook and bookmarks, one tab each.
export default function SavedClient({
  initialTab,
  allTopics,
  allMolecules,
}: {
  initialTab: SavedTab;
  allTopics: Topic[];
  allMolecules: Molecule[];
}) {
  const [tab, setTab] = useState<SavedTab>(initialTab);

  function choose(next: SavedTab) {
    setTab(next);
    // Keep the URL shareable without adding a history entry per click.
    window.history.replaceState(null, "", `/saved?tab=${next}`);
  }

  return (
    <div>
      <PageHeader title="Me" description="Your notes and bookmarks, saved on this device." />
      <SegmentedTabs
        label="Saved"
        value={tab}
        onChange={choose}
        options={[
          { value: "notes", label: "Notes" },
          { value: "bookmarks", label: "Bookmarks" },
        ]}
      />
      <div className="mt-6">
        {tab === "notes" ? (
          <NotebookClient />
        ) : (
          <BookmarksClient allTopics={allTopics} allMolecules={allMolecules} />
        )}
      </div>
    </div>
  );
}

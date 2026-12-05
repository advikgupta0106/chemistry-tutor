import { redirect } from "next/navigation";

// Notes and bookmarks now live together under Me > Saved.
export default function OldBookmarksPage() {
  redirect("/saved?tab=bookmarks");
}

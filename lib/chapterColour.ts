// Each chapter's highlighter. The four Class 10 board chapters have fixed
// colours; other chapters share those four by the `tint` in content/topics.
// hl-green (answered/science) and hl-lavender (marked for review) already
// mean something else, so chapters never use them.
const BY_CHAPTER: Record<string, string> = {
  "chemical-reactions-and-equations": "bg-hl-orange",
  "acids-bases-and-salts": "bg-hl-pink",
  "metals-and-non-metals": "bg-hl-sky",
  "carbon-and-its-compounds": "bg-hl-yellow",
};

const BY_TINT: Record<string, string> = {
  orange: "bg-hl-orange",
  red: "bg-hl-pink",
  blue: "bg-hl-sky",
  purple: "bg-hl-sky",
  green: "bg-hl-yellow",
};

export function chapterColour(topicId: string | undefined, tint: string): string {
  return (topicId && BY_CHAPTER[topicId]) || BY_TINT[tint] || "bg-hl-sky";
}

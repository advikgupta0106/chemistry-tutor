import { formatFormula } from "@/lib/formatFormula";

// Board-paper text keeps the PDF's own line wrapping. Joining wrapped lines
// back into sentences (while keeping real breaks before "(a)", "(i)", "OR",
// bullets, "Assertion"/"Reason") reads far better on a phone — the words
// themselves are untouched.
const NEW_ITEM =
  /^\s*(\(?[a-h]\)|\(?(?:i|ii|iii|iv|v|vi|vii|viii)\)|\([A-D]\)|\([IVX]+\)|[IVX]+\.|OR\b|•|||Assertion|Reason|Alternat|\d+\.\s|\(\d+\))/;

export function displayText(raw: string): string {
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  let out = "";
  for (const line of lines) {
    if (!out) out = line;
    else out += NEW_ITEM.test(line) ? `\n${line}` : ` ${line}`;
  }
  return formatFormula(out);
}

export function formatMarks(n: number): string {
  const whole = Math.floor(n);
  const half = n - whole >= 0.5;
  if (whole === 0 && half) return "½";
  return `${whole}${half ? "½" : ""}`;
}

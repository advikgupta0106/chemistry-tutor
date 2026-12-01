import { Fragment } from "react";

// What formatFormula() leaves behind in a formula: subscripts, superscripts
// and reaction arrows ("H₂SO₄", "Fe³⁺", "→").
const MARKED = /[₀-₉⁰-⁹⁺⁻²³¹→⇌]/;

// Two or more element symbols and nothing else ("PbO", "NaOH"), or one with a
// coefficient ("2Ag"). Real symbols only, so "CBSE" or "OR" don't count; nor do
// Roman numerals, "SI" or a temperature ("373K").
const ELEMENT =
  "(?:He|Li|Be|Ne|Na|Mg|Al|Si|Cl|Ar|Ca|Sc|Ti|Cr|Mn|Fe|Co|Ni|Cu|Zn|Ga|Ge|As|Se|Br|Kr|Rb|Sr|Ag|Cd|Sn|Sb|Xe|Cs|Ba|Pt|Au|Hg|Pb|Bi|H|B|C|N|O|F|P|S|K|I)";
const PLAIN = new RegExp(`^(?!I+$|SI$)(?:\\d{0,2}${ELEMENT}{2,}|\\d{1,2}${ELEMENT})$`);

// Punctuation around a word isn't part of the formula.
const WORD = /^(["'“]*)([^]*?)([.,;:!?"'”]*)$/;

// Nor is a bracket that only opens or only closes in this word: "(Br₂" or
// "Br₂)", but not "Ca(OH)₂".
function split(part: string): [string, string, string] {
  const m = part.match(WORD);
  if (!m) return ["", part, ""];
  let [, before, word, after] = m;
  const opens = (word.match(/\(/g) ?? []).length;
  const closes = (word.match(/\)/g) ?? []).length;
  if (word.startsWith("(") && (opens > closes || word.indexOf(")") === word.length - 1)) {
    before += "(";
    word = word.slice(1);
    if (opens === closes) {
      after = ")" + after;
      word = word.slice(0, -1);
    }
  } else if (word.endsWith(")") && closes > opens) {
    after = ")" + after;
    word = word.slice(0, -1);
  }
  return [before, word, after];
}

// Sets the formulas inside already-formatted text in blue-pen JetBrains Mono,
// leaving every other word exactly as it is.
export default function FormulaText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((part, i) => {
        const [before, word, after] = split(part);
        if (!word || !(MARKED.test(word) || PLAIN.test(word))) return <Fragment key={i}>{part}</Fragment>;
        return (
          <Fragment key={i}>
            {before}
            <span className="formula">{word}</span>
            {after}
          </Fragment>
        );
      })}
    </>
  );
}

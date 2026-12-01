import { Fragment } from "react";

// What formatFormula() leaves behind in a formula: subscripts, superscripts
// and reaction arrows ("H₂SO₄", "Fe³⁺", "→").
const MARKED = /[₀-₉⁰-⁹⁺⁻²³¹→⇌]/;

// Two or more element symbols and nothing else ("PbO", "NaOH", "HCl"). Real
// symbols only, so "CBSE" or "OR" don't count.
const ELEMENT =
  "(?:He|Li|Be|Ne|Na|Mg|Al|Si|Cl|Ar|Ca|Sc|Ti|Cr|Mn|Fe|Co|Ni|Cu|Zn|Ga|Ge|As|Se|Br|Kr|Rb|Sr|Ag|Cd|Sn|Sb|Xe|Cs|Ba|Pt|Au|Hg|Pb|Bi|H|B|C|N|O|F|P|S|K|I)";
const PLAIN = new RegExp(`^\\d*${ELEMENT}{2,}$`);

// Punctuation around a word isn't part of the formula.
const WORD = /^([("'“]*)(.*?)([.,;:!?"'”]*)$/;

// Sets the formulas inside already-formatted text in blue-pen JetBrains Mono,
// leaving every other word exactly as it is.
export default function FormulaText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((part, i) => {
        const [, before, word, after] = part.match(WORD) ?? [];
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

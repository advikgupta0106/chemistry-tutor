import { Fragment } from "react";

// Subscripts, superscripts and reaction arrows: what formatFormula() leaves
// behind in a word that's a formula ("H₂SO₄", "Fe³⁺", "→").
const FORMULA_WORD = /[₀-₉⁰-⁹⁺⁻²³¹→⇌]/;

// Sets the formulas inside already-formatted text in blue-pen JetBrains Mono,
// leaving every other word exactly as it is.
export default function FormulaText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((part, i) =>
        FORMULA_WORD.test(part) ? (
          <span key={i} className="formula">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

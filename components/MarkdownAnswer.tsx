"use client";

import { Children, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import FormulaText from "@/components/FormulaText";
import { formatFormula } from "@/lib/formatFormula";
import { convertScientificNotation } from "@/lib/scientificNotation";

// Shared renderer for every AI-generated answer in the app (Ask a Doubt,
// the reaction solver, the molecule identifier, generated quiz
// explanations, smart search) — these come back as Markdown-ish prose
// (**bold** labels, lists, the odd heading) plus inline chemistry/scientific
// notation ("H2O", "Fe3+", "10^23", "N_A"), and previously all of that was
// dumped into a plain <p> as literal text. This renders the Markdown for
// real and converts both notations to proper Unicode sub/superscripts
// before handing text to the Markdown parser, styled to match the app's
// theme instead of prose's defaults.
// Plain words stay as they are; formulas inside them get the blue pen.
function withFormulas(children: ReactNode): ReactNode {
  return Children.map(children, (child) => (typeof child === "string" ? <FormulaText text={child} /> : child));
}

export default function MarkdownAnswer({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const processed = convertScientificNotation(formatFormula(text));

  return (
    <div className={`text-sm leading-relaxed text-muted ${className}`}>
      <ReactMarkdown
        components={{
          p: ({ children }) => <p className="mb-2 last:mb-0">{withFormulas(children)}</p>,
          strong: ({ children }) => <strong className="font-semibold text-ink">{withFormulas(children)}</strong>,
          em: ({ children }) => <em className="italic text-ink">{withFormulas(children)}</em>,
          ul: ({ children }) => <ul className="mb-2 ml-4 list-disc space-y-1 last:mb-0">{children}</ul>,
          ol: ({ children }) => <ol className="mb-2 ml-4 list-decimal space-y-1 last:mb-0">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{withFormulas(children)}</li>,
          h1: ({ children }) => (
            <h3 className="mb-1 mt-3 text-sm font-bold text-ink first:mt-0">{children}</h3>
          ),
          h2: ({ children }) => (
            <h3 className="mb-1 mt-3 text-sm font-bold text-ink first:mt-0">{children}</h3>
          ),
          h3: ({ children }) => (
            <h4 className="mb-1 mt-3 text-sm font-semibold text-ink first:mt-0">{children}</h4>
          ),
          code: ({ children }) => (
            <code className="rounded bg-paper px-1 py-0.5 text-xs text-pen">{children}</code>
          ),
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-pen underline underline-offset-2"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-pen pl-3 text-muted">{children}</blockquote>
          ),
          hr: () => <hr className="my-3 border-grid" />,
        }}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
}

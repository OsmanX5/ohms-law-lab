import type { ReactNode } from "react";

interface Props {
  numerator: ReactNode;
  denominator: ReactNode;
  className?: string;
}

export default function Fraction({ numerator, denominator, className }: Props) {
  return (
    <span
      className={`inline-flex flex-col items-center mx-1 ${className ?? ""}`}
      style={{ verticalAlign: "middle" }}
    >
      <span className="px-1 leading-tight">{numerator}</span>
      <span className="w-full border-t border-current" aria-hidden="true" />
      <span className="px-1 leading-tight">{denominator}</span>
    </span>
  );
}

const fractionRegex =
  /(\([^)]+\)|[\p{L}\p{N}_.]+)\s*\/\s*(\([^)]+\)|[\p{L}\p{N}_.]+)/gu;

function stripParens(s: string): string {
  return s.startsWith("(") && s.endsWith(")") ? s.slice(1, -1) : s;
}

/** Parse a formula string and render `/` divisions as stacked fractions. */
export function renderFormula(formula: string): ReactNode {
  const tokens: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  for (const match of formula.matchAll(fractionRegex)) {
    const idx = match.index!;
    if (idx > lastIndex) {
      tokens.push(formula.slice(lastIndex, idx));
    }
    tokens.push(
      <Fraction
        key={key++}
        numerator={stripParens(match[1])}
        denominator={stripParens(match[2])}
      />,
    );
    lastIndex = idx + match[0].length;
  }

  if (lastIndex < formula.length) {
    tokens.push(formula.slice(lastIndex));
  }

  // No fractions found — return plain string
  if (tokens.length === 1 && typeof tokens[0] === "string") {
    return formula;
  }

  return <>{tokens}</>;
}

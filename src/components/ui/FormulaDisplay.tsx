import { renderFormula } from "./Fraction";

interface Props {
  /** The formula template with placeholders, e.g. "ج = ت × م" */
  formula: string;
  /** Key-value pairs to highlight, e.g. { ج: "12فولت", ت: "3أمبير", م: "4أوم" } */
  values?: Record<string, string>;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "text-sm",
  md: "text-lg",
  lg: "text-2xl",
};

export default function FormulaDisplay({
  formula,
  values,
  size = "md",
}: Props) {
  if (!values) {
    const rendered = renderFormula(formula);
    const hasFraction = typeof rendered !== "string";

    return (
      <div
        className={`font-mono ${sizeClasses[size]} text-slate-800 bg-slate-50 px-4 py-2 rounded-lg border border-slate-200 ${hasFraction ? "inline-flex items-center" : "inline-block"}`}
      >
        {rendered}
      </div>
    );
  }

  // Replace placeholders with colored values
  const display = formula;

  // Simple approach: split on known variable names and colorize
  const colorMap: Record<string, string> = {
    ج: "text-red-600",
    ت: "text-blue-600",
    م: "text-amber-600",
    "ق.د.ك.": "text-purple-600",
    مد: "text-purple-500",
    V: "text-red-600",
    I: "text-blue-600",
    R: "text-amber-600",
    EMF: "text-purple-600",
    r: "text-purple-500",
  };

  // Build highlighted string
  let result = display;
  for (const [key, val] of Object.entries(values)) {
    result = result.replace(new RegExp(`\\b${key}\\b`), `«${key}=${val}»`);
  }

  return (
    <div
      className={`font-mono ${sizeClasses[size]} bg-slate-50 px-4 py-3 rounded-lg border border-slate-200 inline-block`}
    >
      {result.split(/«|»/).map((segment, i) => {
        // Check if this segment is a "KEY=VALUE" part
        const match = segment.match(/^(\w+)=(.+)$/);
        if (match) {
          const [, key, val] = match;
          const color = colorMap[key] ?? "text-slate-800";
          return (
            <span key={i} className={`${color} font-bold`}>
              {val}
            </span>
          );
        }
        return (
          <span key={i} className="text-slate-600">
            {segment}
          </span>
        );
      })}
    </div>
  );
}

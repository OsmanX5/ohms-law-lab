import { useState } from "react";
import Fraction from "./Fraction";

type Variable = "V" | "I" | "R" | null;

type TextPart = { text: string; color: string };

type FormulaData =
  | { kind: "flat"; parts: TextPart[] }
  | {
      kind: "fraction";
      before: TextPart[];
      numerator: TextPart;
      denominator: TextPart;
    };

const formulas: Record<"V" | "I" | "R", FormulaData> = {
  V: {
    kind: "flat",
    parts: [
      { text: "ج", color: "#dc2626" },
      { text: " = ", color: "#475569" },
      { text: "ت", color: "#2563eb" },
      { text: " × ", color: "#475569" },
      { text: "م", color: "#d97706" },
    ],
  },
  I: {
    kind: "fraction",
    before: [
      { text: "ت", color: "#2563eb" },
      { text: " = ", color: "#475569" },
    ],
    numerator: { text: "ج", color: "#dc2626" },
    denominator: { text: "م", color: "#d97706" },
  },
  R: {
    kind: "fraction",
    before: [
      { text: "م", color: "#d97706" },
      { text: " = ", color: "#475569" },
    ],
    numerator: { text: "ج", color: "#dc2626" },
    denominator: { text: "ت", color: "#2563eb" },
  },
};

export default function OhmsLawTriangle() {
  const [active, setActive] = useState<Variable>(null);

  // Triangle geometry — viewBox is 0 0 200 190
  // Top vertex, bottom-left, bottom-right
  const topX = 100,
    topY = 10;
  const blX = 10,
    blY = 180;
  const brX = 190,
    brY = 180;

  // Midpoints for the horizontal divider (at ~55% height from top)
  const divY = 105;
  const divLeftX = blX + ((topX - blX) * (divY - topY)) / (blY - topY);
  const divRightX = brX - ((brX - topX) * (divY - topY)) / (brY - topY);

  // Vertical divider in the bottom half (center line from divider midpoint down)
  const midBottomX = 100;

  // Hit areas
  const topPath = `M ${topX} ${topY} L ${divLeftX} ${divY} L ${divRightX} ${divY} Z`;
  const bottomLeftPath = `M ${divLeftX} ${divY} L ${blX} ${blY} L ${midBottomX} ${blY} L ${midBottomX} ${divY} Z`;
  const bottomRightPath = `M ${midBottomX} ${divY} L ${midBottomX} ${blY} L ${brX} ${blY} L ${divRightX} ${divY} Z`;

  // Label positions (centroid of each sub-region)
  const topLabelX = topX;
  const topLabelY = (topY + divY + divY) / 3 + 2;
  const blLabelX = (divLeftX + blX + midBottomX + midBottomX) / 4;
  const blLabelY = (divY + blY + blY + divY) / 4 + 4;
  const brLabelX = (midBottomX + midBottomX + brX + divRightX) / 4;
  const brLabelY = blLabelY;

  const sections: {
    id: Variable;
    path: string;
    fill: string;
    fillActive: string;
    labelX: number;
    labelY: number;
    label: string;
    labelColor: string;
  }[] = [
    {
      id: "V",
      path: topPath,
      fill: "#fef2f2",
      fillActive: "#fecaca",
      labelX: topLabelX,
      labelY: topLabelY,
      label: "ج",
      labelColor: "#dc2626",
    },
    {
      id: "R",
      path: bottomLeftPath,
      fill: "#fffbeb",
      fillActive: "#fde68a",
      labelX: blLabelX,
      labelY: blLabelY,
      label: "م",
      labelColor: "#d97706",
    },
    {
      id: "I",
      path: bottomRightPath,
      fill: "#eff6ff",
      fillActive: "#bfdbfe",
      labelX: brLabelX,
      labelY: brLabelY,
      label: "ت",
      labelColor: "#2563eb",
    },
  ];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-row items-end gap-8 flex-wrap justify-center">
        {/* Main interactive triangle */}
        <svg
          viewBox="0 0 200 190"
          className="w-48 h-auto select-none"
          role="img"
          aria-label="مثلث قانون أوم"
        >
          {/* Outer triangle border */}
          <polygon
            points={`${topX},${topY} ${blX},${blY} ${brX},${blY}`}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Sections */}
          {sections.map((s) => {
            const isActive = active === s.id;
            const isCovered = active !== null && active !== s.id;
            return (
              <g
                key={s.id}
                onMouseEnter={() => setActive(s.id)}
                onMouseLeave={() => setActive(null)}
                onClick={() =>
                  setActive((prev) => (prev === s.id ? null : s.id))
                }
                style={{ cursor: "pointer" }}
              >
                <path
                  d={s.path}
                  fill={isActive ? s.fillActive : s.fill}
                  opacity={isCovered ? 0.45 : 1}
                  style={{ transition: "fill 0.2s, opacity 0.2s" }}
                />
                <text
                  x={s.labelX}
                  y={s.labelY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={s.labelColor}
                  fontSize="28"
                  fontWeight="bold"
                  fontFamily="system-ui, sans-serif"
                  opacity={isCovered ? 0.35 : 1}
                  style={{ transition: "opacity 0.2s", pointerEvents: "none" }}
                >
                  {s.label}
                </text>
              </g>
            );
          })}

          {/* Horizontal divider */}
          <line
            x1={divLeftX}
            y1={divY}
            x2={divRightX}
            y2={divY}
            stroke="#94a3b8"
            strokeWidth="2"
          />
          {/* Vertical divider */}
          <line
            x1={midBottomX}
            y1={divY}
            x2={midBottomX}
            y2={blY}
            stroke="#94a3b8"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Formula display below triangle */}
      <div
        className="min-h-10 flex items-center justify-center rounded-lg px-5 py-2 transition-all duration-200"
        style={{
          background: active ? "#f8fafc" : "transparent",
          border: active ? "1px solid #e2e8f0" : "1px solid transparent",
        }}
      >
        {active ? (
          <span
            className="text-xl font-mono font-bold inline-flex items-center"
            dir="rtl"
          >
            {(() => {
              const f = formulas[active];
              if (f.kind === "flat") {
                return f.parts.map((p, i) => (
                  <span key={i} style={{ color: p.color }}>
                    {p.text}
                  </span>
                ));
              }
              return (
                <>
                  {f.before.map((p, i) => (
                    <span key={i} style={{ color: p.color }}>
                      {p.text}
                    </span>
                  ))}
                  <Fraction
                    numerator={
                      <span style={{ color: f.numerator.color }}>
                        {f.numerator.text}
                      </span>
                    }
                    denominator={
                      <span style={{ color: f.denominator.color }}>
                        {f.denominator.text}
                      </span>
                    }
                  />
                </>
              );
            })()}
          </span>
        ) : (
          <span className="text-sm text-slate-400">
            مرر المؤشر على المثلث لعرض الصيغة
          </span>
        )}
      </div>
    </div>
  );
}

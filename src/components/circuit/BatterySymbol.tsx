interface Props {
  x: number;
  y: number;
  emf: number;
  internalResistance?: number;
  label?: string;
  rotation?: number;
  highlighted?: boolean;
  terminalVoltage?: number;
  current?: number;
  showInternal?: boolean;
  hideLabel?: boolean;
}

/**
 * IEEE-style battery symbol: long line (+) / short line (−).
 * Optionally renders internal resistance (Part 5).
 * Total width ≈ 80px when no internal resistance, ~140px with internal resistance.
 */
export default function BatterySymbol({
  x,
  y,
  emf,
  internalResistance = 0,
  label,
  rotation = 0,
  highlighted = false,
  terminalVoltage,
  current,
  showInternal = false,
  hideLabel = false,
}: Props) {
  const strokeColor = highlighted ? "#ef4444" : "#334155";
  const showR = showInternal && internalResistance > 0;

  // Battery cell: two parallel lines (long = +, short = −)
  const cellWidth = 16;
  const longH = 20; // half-height of long line
  const shortH = 12; // half-height of short line
  const gap = 6;

  // Center the battery body
  const cellX = showR ? 10 : 30;

  // Mini zigzag for internal resistance
  const rZigzag = [
    `M ${0} ${0}`,
    `L ${5} ${0}`,
    `L ${8} ${-6}`,
    `L ${14} ${6}`,
    `L ${20} ${-6}`,
    `L ${26} ${6}`,
    `L ${29} ${0}`,
    `L ${34} ${0}`,
  ].join(" ");

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation})`}>
      {/* Lead wire in */}
      <line
        x1={0}
        y1={0}
        x2={cellX}
        y2={0}
        stroke={strokeColor}
        strokeWidth={2}
      />

      {/* Long line (+) */}
      <line
        x1={cellX}
        y1={-longH}
        x2={cellX}
        y2={longH}
        stroke={strokeColor}
        strokeWidth={2.5}
      />

      {/* Short line (−) */}
      <line
        x1={cellX + gap}
        y1={-shortH}
        x2={cellX + gap}
        y2={shortH}
        stroke={strokeColor}
        strokeWidth={2.5}
      />

      {/* + and − labels */}
      <text
        x={cellX - 5}
        y={-longH - 4}
        textAnchor="middle"
        fontSize={12}
        fontWeight="bold"
        fill="#dc2626"
      >
        +
      </text>
      <text
        x={cellX + gap + 5}
        y={-shortH - 4}
        textAnchor="middle"
        fontSize={12}
        fontWeight="bold"
        fill="#2563eb"
      >
        −
      </text>

      {/* Lead wire to internal resistance or out */}
      {showR ? (
        <>
          <line
            x1={cellX + gap}
            y1={0}
            x2={cellX + gap + 6}
            y2={0}
            stroke={strokeColor}
            strokeWidth={2}
          />
          <g transform={`translate(${cellX + gap + 6}, 0)`}>
            <path
              d={rZigzag}
              fill="none"
              stroke="#9333ea"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x={17}
              y={-12}
              textAnchor="middle"
              fontSize={9}
              fontFamily="monospace"
              fill="#9333ea"
            >
              مد={internalResistance} أوم
            </text>
          </g>
          <line
            x1={cellX + gap + 6 + 34}
            y1={0}
            x2={80}
            y2={0}
            stroke={strokeColor}
            strokeWidth={2}
          />
        </>
      ) : (
        <line
          x1={cellX + gap}
          y1={0}
          x2={80}
          y2={0}
          stroke={strokeColor}
          strokeWidth={2}
        />
      )}

      {/* EMF label */}
      <text
        x={cellX + cellWidth / 2}
        y={-longH - 12}
        textAnchor="middle"
        fontSize={12}
        fontFamily="monospace"
        fontWeight="bold"
        fill={hideLabel ? "#9333ea" : "#1e293b"}
      >
        {hideLabel ? "? فولت" : (label ?? `${emf} فولت`)}
      </text>

      {/* Terminal voltage */}
      {terminalVoltage !== undefined && (
        <text
          x={40}
          y={longH + 16}
          textAnchor="middle"
          fontSize={10}
          fontFamily="monospace"
          fill="#dc2626"
        >
          ج_ط={parseFloat(terminalVoltage.toFixed(2))} فولت
        </text>
      )}

      {/* Current */}
      {current !== undefined && (
        <text
          x={40}
          y={longH + 28}
          textAnchor="middle"
          fontSize={10}
          fontFamily="monospace"
          fill="#2563eb"
        >
          {parseFloat(current.toFixed(2))} أمبير
        </text>
      )}
    </g>
  );
}

interface Props {
  x: number;
  y: number;
  resistance: number;
  label?: string;
  rotation?: number;
  highlighted?: boolean;
  voltage?: number;
  current?: number;
  hideLabel?: boolean;
}

/**
 * IEEE-style zigzag resistor symbol in SVG.
 * Rendered horizontally by default; use rotation for vertical placement.
 * Total width ≈ 80px, height ≈ 20px (centered on y).
 */
export default function ResistorSymbol({
  x,
  y,
  resistance,
  label,
  rotation = 0,
  highlighted = false,
  voltage,
  current,
  hideLabel = false,
}: Props) {
  // Zigzag path: 80px wide, ±10px amplitude
  const zigzag = [
    `M ${0} ${0}`,
    `L ${10} ${0}`,
    `L ${17} ${-10}`,
    `L ${31} ${10}`,
    `L ${45} ${-10}`,
    `L ${59} ${10}`,
    `L ${66} ${-10}`,
    `L ${70} ${0}`,
    `L ${80} ${0}`,
  ].join(" ");

  const strokeColor = highlighted ? "#ef4444" : "#334155";

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation})`}>
      {/* Zigzag path */}
      <path
        d={zigzag}
        fill="none"
        stroke={strokeColor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Resistance value label */}
      <text
        x={40}
        y={-18}
        textAnchor="middle"
        fontSize={12}
        fontFamily="monospace"
        fontWeight="bold"
        fill={hideLabel ? "#9333ea" : "#1e293b"}
      >
        {hideLabel ? "? أوم" : (label ?? `${resistance} أوم`)}
      </text>

      {/* Voltage across (shown below) */}
      {voltage !== undefined && (
        <text
          x={40}
          y={26}
          textAnchor="middle"
          fontSize={10}
          fontFamily="monospace"
          fill="#dc2626"
        >
          {parseFloat(voltage.toFixed(2))} فولت
        </text>
      )}

      {/* Current through (shown further below) */}
      {current !== undefined && (
        <text
          x={40}
          y={38}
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

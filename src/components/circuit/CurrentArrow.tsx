import type { Position } from "../../engine/types";

interface Props {
  from: Position;
  to: Position;
  current: number;
  /** Animation speed scale (higher = faster arrows) */
  speed?: number;
}

/**
 * Animated current arrow between two points.
 * Small triangles flow along the wire direction proportional to current magnitude.
 */
export default function CurrentArrow({ from, to, current, speed = 1 }: Props) {
  if (current === 0 || !isFinite(current)) return null;

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  // Animation duration inversely proportional to current (clamped)
  const clampedCurrent = Math.min(Math.abs(current), 20);
  const duration = Math.max(0.3, 3 / (clampedCurrent * speed));

  // The arrow direction should follow conventional current (+ to −)
  const flip = current < 0;

  return (
    <g>
      {/* Dashed line that animates */}
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke="#3b82f6"
        strokeWidth={1.5}
        strokeDasharray="6 8"
        opacity={0.6}
      >
        <animate
          attributeName="stroke-dashoffset"
          from={flip ? 0 : 28}
          to={flip ? 28 : 0}
          dur={`${duration}s`}
          repeatCount="indefinite"
        />
      </line>

      {/* Arrow head at midpoint */}
      <g
        transform={`translate(${(from.x + to.x) / 2}, ${(from.y + to.y) / 2}) rotate(${flip ? angle + 180 : angle})`}
      >
        <polygon points="-6,-4 6,0 -6,4" fill="#3b82f6" opacity={0.8} />
      </g>

      {/* Current magnitude label */}
      <text
        x={(from.x + to.x) / 2}
        y={(from.y + to.y) / 2 - 10}
        textAnchor="middle"
        fontSize={9}
        fontFamily="monospace"
        fill="#2563eb"
        opacity={0.9}
      >
        {parseFloat(Math.abs(current).toFixed(2))} أمبير
      </text>
    </g>
  );
}

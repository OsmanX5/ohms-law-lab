import type { Position } from "../../engine/types";

interface Props {
  from: Position;
  to: Position;
  highlighted?: boolean;
}

/** Straight wire segment between two points */
export default function WireSegment({ from, to, highlighted = false }: Props) {
  return (
    <line
      x1={from.x}
      y1={from.y}
      x2={to.x}
      y2={to.y}
      stroke={highlighted ? "#ef4444" : "#334155"}
      strokeWidth={2}
      strokeLinecap="round"
    />
  );
}

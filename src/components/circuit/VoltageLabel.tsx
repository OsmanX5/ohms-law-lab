import type { Position } from "../../engine/types";

interface Props {
  position: Position;
  voltage: number;
  /** Show polarity signs */
  showPolarity?: boolean;
}

/**
 * Voltage label displayed near a component.
 * Shows the voltage value with optional + / − polarity marks.
 */
export default function VoltageLabel({
  position,
  voltage,
  showPolarity = true,
}: Props) {
  return (
    <g>
      {showPolarity && (
        <>
          <text
            x={position.x - 20}
            y={position.y + 4}
            textAnchor="middle"
            fontSize={12}
            fontWeight="bold"
            fill="#dc2626"
          >
            +
          </text>
          <text
            x={position.x + 20}
            y={position.y + 4}
            textAnchor="middle"
            fontSize={12}
            fontWeight="bold"
            fill="#2563eb"
          >
            −
          </text>
        </>
      )}
      <text
        x={position.x}
        y={position.y + 18}
        textAnchor="middle"
        fontSize={10}
        fontFamily="monospace"
        fill="#dc2626"
      >
        {parseFloat(voltage.toFixed(2))} فولت
      </text>
    </g>
  );
}

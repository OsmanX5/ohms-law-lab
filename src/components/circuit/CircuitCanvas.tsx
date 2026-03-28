import { useMemo } from "react";
import type {
  Circuit,
  ComponentResult,
  ResistorNetwork,
  SolverResult,
} from "../../engine/types";
import ResistorSymbol from "./ResistorSymbol";
import BatterySymbol from "./BatterySymbol";
import WireSegment from "./WireSegment";
import CurrentArrow from "./CurrentArrow";

interface Props {
  circuit: Circuit;
  solverResult?: SolverResult;
  showValues?: boolean;
  showCurrent?: boolean;
  showInternal?: boolean;
  highlightedId?: string;
  hiddenIds?: Set<string>;
  width?: number;
  height?: number;
}

interface LayoutItem {
  type: "resistor" | "battery";
  id: string;
  x: number;
  y: number;
  rotation: number;
  // Resistor props
  resistance?: number;
  label?: string;
  // Battery props
  emf?: number;
  internalResistance?: number;
  // Result values
  voltage?: number;
  current?: number;
}

/**
 * Flatten a resistor network into a list of segments (with optional nesting info).
 * Returns an array of { kind, resistors[] } where kind is 'series' or 'parallel' grouping.
 */
interface FlatSegment {
  groupKind: "single" | "series-member" | "parallel-branch";
  resistorId: string;
  resistance: number;
  label?: string;
}

function flattenNetwork(network: ResistorNetwork): FlatSegment[] {
  switch (network.kind) {
    case "single":
      return [
        {
          groupKind: "single",
          resistorId: network.resistor.id,
          resistance: network.resistor.resistance,
          label: network.resistor.label,
        },
      ];
    case "series":
      return network.children.flatMap((child) => {
        const items = flattenNetwork(child);
        return items.map((item) => ({
          ...item,
          groupKind: "series-member" as const,
        }));
      });
    case "parallel":
      return network.children.flatMap((child) => {
        const items = flattenNetwork(child);
        return items.map((item) => ({
          ...item,
          groupKind: "parallel-branch" as const,
        }));
      });
  }
}

/**
 * Layout a simple loop circuit with batteries on top and resistors on bottom.
 * Supports series networks as a horizontal row and parallel as stacked branches.
 */
function layoutCircuit(
  circuit: Circuit,
  solverResult: SolverResult | undefined,
): {
  items: LayoutItem[];
  wires: { x1: number; y1: number; x2: number; y2: number }[];
  svgWidth: number;
  svgHeight: number;
} {
  const items: LayoutItem[] = [];
  const wires: { x1: number; y1: number; x2: number; y2: number }[] = [];

  const getResult = (id: string): ComponentResult | undefined =>
    solverResult?.components.find((c) => c.componentId === id);

  const PADDING = 40;
  const COMP_WIDTH = 80;
  const COMP_GAP = 40;
  const ROW_HEIGHT = 80;

  // Batteries go on top
  let bx = PADDING + 20;
  const by = PADDING + 20;
  for (const bat of circuit.batteries) {
    const result = getResult(bat.id);
    items.push({
      type: "battery",
      id: bat.id,
      x: bx,
      y: by,
      rotation: 0,
      emf: bat.emf,
      internalResistance: bat.internalResistance,
      voltage: result?.voltage,
      current: result?.current,
    });
    bx += COMP_WIDTH + COMP_GAP;
  }

  // Resistors layout depends on network structure
  const network = circuit.network;
  let bottomY = by + ROW_HEIGHT + 40;

  if (network.kind === "single") {
    const r = network.resistor;
    const result = getResult(r.id);
    const rx = PADDING + 20;
    items.push({
      type: "resistor",
      id: r.id,
      x: rx,
      y: bottomY,
      rotation: 0,
      resistance: r.resistance,
      label: r.label,
      voltage: result?.voltage,
      current: result?.current,
    });
    // Wires connecting battery to resistor (loop)
    // Top-right of battery → right side down → resistor right
    const batEndX = PADDING + 20 + COMP_WIDTH;
    const resEndX = rx + COMP_WIDTH;
    const rightX = Math.max(batEndX, resEndX) + 30;
    const leftX = PADDING + 20;

    // Left vertical wire: battery start down to resistor start
    wires.push({ x1: leftX, y1: by, x2: leftX, y2: bottomY });
    // Right vertical wire: battery end down to resistor end
    wires.push({ x1: rightX, y1: by, x2: rightX, y2: bottomY });
    // Top horizontal: battery end to right corner
    wires.push({ x1: batEndX, y1: by, x2: rightX, y2: by });
    // Bottom horizontal: resistor end to right corner
    wires.push({ x1: rx + COMP_WIDTH, y1: bottomY, x2: rightX, y2: bottomY });
  } else if (network.kind === "series") {
    let rx = PADDING + 20;
    const children = network.children;

    for (const child of children) {
      if (child.kind === "single") {
        const r = child.resistor;
        const result = getResult(r.id);
        items.push({
          type: "resistor",
          id: r.id,
          x: rx,
          y: bottomY,
          rotation: 0,
          resistance: r.resistance,
          label: r.label,
          voltage: result?.voltage,
          current: result?.current,
        });
        rx += COMP_WIDTH + COMP_GAP;
      } else {
        // Nested parallel inside series — flatten simply
        const flatItems = flattenNetwork(child);
        for (const fi of flatItems) {
          const result = getResult(fi.resistorId);
          items.push({
            type: "resistor",
            id: fi.resistorId,
            x: rx,
            y: bottomY,
            rotation: 0,
            resistance: fi.resistance,
            label: fi.label,
            voltage: result?.voltage,
            current: result?.current,
          });
          rx += COMP_WIDTH + COMP_GAP;
        }
      }
    }

    // Wire loop
    const batStartX = PADDING + 20;
    const batEndX =
      batStartX +
      COMP_WIDTH * circuit.batteries.length +
      COMP_GAP * (circuit.batteries.length - 1);
    const resEndX = rx - COMP_GAP;
    const rightX = Math.max(batEndX, resEndX) + 30;
    const leftX = PADDING + 20;

    wires.push({ x1: leftX, y1: by, x2: leftX, y2: bottomY });
    wires.push({ x1: rightX, y1: by, x2: rightX, y2: bottomY });
    wires.push({ x1: batEndX, y1: by, x2: rightX, y2: by });
    wires.push({ x1: resEndX, y1: bottomY, x2: rightX, y2: bottomY });

    // Horizontal wires connecting series resistors
    let prevEnd = PADDING + 20 + COMP_WIDTH;
    for (
      let i = 1;
      i < items.filter((it) => it.type === "resistor").length;
      i++
    ) {
      const nextStart = PADDING + 20 + i * (COMP_WIDTH + COMP_GAP);
      wires.push({ x1: prevEnd, y1: bottomY, x2: nextStart, y2: bottomY });
      prevEnd = nextStart + COMP_WIDTH;
    }
  } else if (network.kind === "parallel") {
    // Parallel: stack branches vertically
    const branchCount = network.children.length;
    const leftX = PADDING + 20;
    const rightX = leftX + COMP_WIDTH + 60;

    for (let i = 0; i < branchCount; i++) {
      const child = network.children[i];
      const branchY = bottomY + i * (ROW_HEIGHT - 10);

      if (child.kind === "single") {
        const r = child.resistor;
        const result = getResult(r.id);
        items.push({
          type: "resistor",
          id: r.id,
          x: leftX + 30,
          y: branchY,
          rotation: 0,
          resistance: r.resistance,
          label: r.label,
          voltage: result?.voltage,
          current: result?.current,
        });
      }
      // Horizontal wires for each branch
      wires.push({ x1: leftX, y1: branchY, x2: leftX + 30, y2: branchY });
      wires.push({
        x1: leftX + 30 + COMP_WIDTH,
        y1: branchY,
        x2: rightX + 50,
        y2: branchY,
      });
    }

    // Vertical bus wires on left and right
    const firstY = bottomY;
    const lastY = bottomY + (branchCount - 1) * (ROW_HEIGHT - 10);
    wires.push({ x1: leftX, y1: firstY, x2: leftX, y2: lastY });
    wires.push({ x1: rightX + 50, y1: firstY, x2: rightX + 50, y2: lastY });

    // Connect bus to battery loop
    const batEndX = PADDING + 20 + COMP_WIDTH;
    wires.push({ x1: leftX, y1: by, x2: leftX, y2: firstY });
    wires.push({ x1: rightX + 50, y1: by, x2: rightX + 50, y2: firstY });
    wires.push({ x1: batEndX, y1: by, x2: rightX + 50, y2: by });

    bottomY = lastY;
  }

  const svgWidth =
    Math.max(
      ...items.map((i) => i.x + COMP_WIDTH + 20),
      ...wires.map((w) => Math.max(w.x1, w.x2) + 20),
      300,
    ) + PADDING;

  const svgHeight = bottomY + 80;

  return { items, wires, svgWidth, svgHeight };
}

export default function CircuitCanvas({
  circuit,
  solverResult,
  showValues = true,
  showCurrent = true,
  showInternal = false,
  highlightedId,
  hiddenIds,
  width,
  height,
}: Props) {
  const layout = useMemo(
    () => layoutCircuit(circuit, solverResult),
    [circuit, solverResult],
  );

  const svgW = width ?? layout.svgWidth;
  const svgH = height ?? layout.svgHeight;

  return (
    <svg
      viewBox={`0 0 ${layout.svgWidth} ${layout.svgHeight}`}
      width={svgW}
      height={svgH}
      className="border border-slate-200 rounded-lg bg-white"
    >
      {/* Wires */}
      {layout.wires.map((w, i) => (
        <WireSegment
          key={`w-${i}`}
          from={{ x: w.x1, y: w.y1 }}
          to={{ x: w.x2, y: w.y2 }}
        />
      ))}

      {/* Current arrow on first wire */}
      {showCurrent && solverResult && layout.wires.length > 0 && (
        <CurrentArrow
          from={{ x: layout.wires[0].x1, y: layout.wires[0].y1 }}
          to={{ x: layout.wires[0].x2, y: layout.wires[0].y2 }}
          current={solverResult.totalCurrent}
        />
      )}

      {/* Components */}
      {layout.items.map((item) => {
        if (item.type === "battery") {
          return (
            <BatterySymbol
              key={item.id}
              x={item.x}
              y={item.y}
              emf={item.emf!}
              internalResistance={item.internalResistance}
              rotation={item.rotation}
              highlighted={item.id === highlightedId}
              terminalVoltage={showValues ? item.voltage : undefined}
              current={showValues ? item.current : undefined}
              showInternal={showInternal}
              hideLabel={hiddenIds?.has(item.id)}
            />
          );
        }
        return (
          <ResistorSymbol
            key={item.id}
            x={item.x}
            y={item.y}
            resistance={item.resistance!}
            label={item.label}
            rotation={item.rotation}
            highlighted={item.id === highlightedId}
            voltage={showValues ? item.voltage : undefined}
            current={showValues ? item.current : undefined}
            hideLabel={hiddenIds?.has(item.id)}
          />
        );
      })}
    </svg>
  );
}

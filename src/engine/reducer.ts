import type { ReductionStep, Resistor, ResistorNetwork } from "./types";
import { computeEquivalentResistance } from "./solver";

let _idCounter = 0;
function nextId(): string {
  return `req_${++_idCounter}`;
}

/** Reset the ID counter (useful for tests) */
export function resetIdCounter(): void {
  _idCounter = 0;
}

/** Format a number nicely: remove trailing zeros */
function fmt(n: number): string {
  return parseFloat(n.toFixed(4)).toString();
}

/** Collect all leaf resistor labels from a network */
function collectLabels(network: ResistorNetwork): string[] {
  switch (network.kind) {
    case "single":
      return [
        network.resistor.label ?? `${fmt(network.resistor.resistance)} أوم`,
      ];
    case "series":
    case "parallel":
      return network.children.flatMap(collectLabels);
  }
}

/** Collect all leaf resistance values */
function collectValues(network: ResistorNetwork): number[] {
  switch (network.kind) {
    case "single":
      return [network.resistor.resistance];
    case "series":
    case "parallel":
      return network.children.flatMap(collectValues);
  }
}

/**
 * Deep-clone a network, replacing the node at `targetPath` with `replacement`.
 * Path is an array of indices into children arrays.
 */
function replaceAtPath(
  root: ResistorNetwork,
  path: number[],
  replacement: ResistorNetwork,
): ResistorNetwork {
  if (path.length === 0) return replacement;

  if (root.kind === "single") return root; // shouldn't happen

  const [head, ...rest] = path;
  const newChildren = root.children.map((child, i) =>
    i === head ? replaceAtPath(child, rest, replacement) : child,
  );

  return { kind: root.kind, children: newChildren };
}

/**
 * Find the first reducible node — a series or parallel node
 * whose direct children are ALL 'single' resistors.
 * Returns the path (indices) to that node.
 */
function findReducible(
  network: ResistorNetwork,
  path: number[] = [],
): number[] | null {
  if (network.kind === "single") return null;

  // Check if all children are single (this node is directly reducible)
  const allSingle = network.children.every((c) => c.kind === "single");
  if (allSingle && network.children.length >= 2) return path;

  // Otherwise, search children depth-first
  for (let i = 0; i < network.children.length; i++) {
    const result = findReducible(network.children[i], [...path, i]);
    if (result) return result;
  }

  return null;
}

/**
 * Produce step-by-step reduction of a resistor network.
 * Each step reduces one series or parallel group into a single equivalent resistor.
 */
export function generateReductionSteps(
  network: ResistorNetwork,
): ReductionStep[] {
  resetIdCounter();
  const steps: ReductionStep[] = [];
  let current = network;

  while (true) {
    const path = findReducible(current);
    if (!path) break;

    // Get the node to reduce
    let node: ResistorNetwork = current;
    for (const idx of path) {
      if (node.kind !== "single") node = node.children[idx];
    }

    if (node.kind === "single") break;

    const before = structuredClone(current);
    const labels = collectLabels(node);
    const values = collectValues(node);
    const req = computeEquivalentResistance(node);

    let description: string;
    let formula: string;

    if (node.kind === "series") {
      description = `دمج ${labels.join("، ")} على التوالي`;
      formula = `م المكافئة = ${labels.join(" + ")} = ${values.map(fmt).join(" + ")} = ${fmt(req)} أوم`;
    } else {
      description = `دمج ${labels.join("، ")} على التوازي`;
      const invParts = labels.map((l) => `١/${l}`).join(" + ");
      const invValues = values.map((v) => `١/${fmt(v)}`).join(" + ");
      formula = `١/م المكافئة = ${invParts} = ${invValues} = ${fmt(1 / req)}  →  م المكافئة = ${fmt(req)} أوم`;
    }

    // Create equivalent single resistor
    const eqResistor: Resistor = {
      id: nextId(),
      type: "resistor",
      resistance: req,
      label: `م_مك(${fmt(req)} أوم)`,
    };

    const replacement: ResistorNetwork = {
      kind: "single",
      resistor: eqResistor,
    };

    current = replaceAtPath(current, path, replacement);

    // If the replacement left a series/parallel with one child, unwrap it
    current = simplify(current);

    steps.push({
      description,
      formula,
      before,
      after: structuredClone(current),
      equivalentResistance: req,
    });
  }

  return steps;
}

/** Remove wrapper nodes that have only one child */
function simplify(network: ResistorNetwork): ResistorNetwork {
  if (network.kind === "single") return network;

  const simplified = network.children.map(simplify);

  if (simplified.length === 1) return simplified[0];

  return { kind: network.kind, children: simplified };
}

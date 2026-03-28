import type {
  Battery,
  Circuit,
  ComponentResult,
  ResistorNetwork,
  SolverResult,
} from "./types";

// ─── Resistance Reduction ───

/** Compute equivalent resistance of a resistor network (recursive) */
export function computeEquivalentResistance(network: ResistorNetwork): number {
  switch (network.kind) {
    case "single":
      return network.resistor.resistance;

    case "series": {
      return network.children.reduce(
        (sum, child) => sum + computeEquivalentResistance(child),
        0,
      );
    }

    case "parallel": {
      const sumOfInverses = network.children.reduce(
        (sum, child) => sum + 1 / computeEquivalentResistance(child),
        0,
      );
      return sumOfInverses === 0 ? Infinity : 1 / sumOfInverses;
    }
  }
}

/** Total EMF of batteries in series */
export function totalEmf(batteries: Battery[]): number {
  return batteries.reduce((sum, b) => sum + b.emf, 0);
}

/** Total internal resistance of batteries in series */
export function totalInternalResistance(batteries: Battery[]): number {
  return batteries.reduce((sum, b) => sum + b.internalResistance, 0);
}

// ─── Voltage & Current Distribution ───

/**
 * Recursively compute voltage and current for every resistor in the network.
 * @param network the resistor network
 * @param totalCurrent the current flowing into this network
 * @param totalVoltage the voltage across this network
 */
function distributeVoltageAndCurrent(
  network: ResistorNetwork,
  totalCurrent: number,
  totalVoltage: number,
): ComponentResult[] {
  switch (network.kind) {
    case "single":
      return [
        {
          componentId: network.resistor.id,
          voltage: totalVoltage,
          current: totalCurrent,
        },
      ];

    case "series": {
      // In series: same current through all, voltage divides proportionally to R
      const results: ComponentResult[] = [];
      for (const child of network.children) {
        const req = computeEquivalentResistance(child);
        const vChild = totalCurrent * req;
        results.push(
          ...distributeVoltageAndCurrent(child, totalCurrent, vChild),
        );
      }
      return results;
    }

    case "parallel": {
      // In parallel: same voltage across all, current divides inversely to R
      const results: ComponentResult[] = [];
      for (const child of network.children) {
        const req = computeEquivalentResistance(child);
        const iChild = req === 0 ? Infinity : totalVoltage / req;
        results.push(
          ...distributeVoltageAndCurrent(child, iChild, totalVoltage),
        );
      }
      return results;
    }
  }
}

// ─── Main Solver ───

/** Solve a complete circuit and return voltages/currents for every component */
export function solveCircuit(circuit: Circuit): SolverResult {
  const emf = totalEmf(circuit.batteries);
  const rInternal = totalInternalResistance(circuit.batteries);
  const rExternal = computeEquivalentResistance(circuit.network);

  const rTotal = rInternal + rExternal;
  const current = rTotal === 0 ? Infinity : emf / rTotal;
  const vTerminal = emf - current * rInternal;

  // Component results for resistors
  const resistorResults = distributeVoltageAndCurrent(
    circuit.network,
    current,
    vTerminal,
  );

  // Component results for batteries
  const batteryResults: ComponentResult[] = circuit.batteries.map((b) => ({
    componentId: b.id,
    voltage: b.emf - current * b.internalResistance,
    current,
  }));

  return {
    totalEmf: emf,
    totalInternalResistance: rInternal,
    equivalentResistance: rExternal,
    totalCurrent: current,
    terminalVoltage: vTerminal,
    components: [...batteryResults, ...resistorResults],
  };
}

// ─── Convenience helpers ───

/** Simple Ohm's law: V = I * R */
export function ohmsLawVoltage(current: number, resistance: number): number {
  return current * resistance;
}

/** Simple Ohm's law: I = V / R */
export function ohmsLawCurrent(voltage: number, resistance: number): number {
  return resistance === 0 ? Infinity : voltage / resistance;
}

/** Simple Ohm's law: R = V / I */
export function ohmsLawResistance(voltage: number, current: number): number {
  return current === 0 ? Infinity : voltage / current;
}

/** Reduce resistors in series: R_eq = R1 + R2 + … */
export function reduceSeriesResistors(resistances: number[]): number {
  return resistances.reduce((sum, r) => sum + r, 0);
}

/** Reduce resistors in parallel: 1/R_eq = 1/R1 + 1/R2 + … */
export function reduceParallelResistors(resistances: number[]): number {
  const sumInv = resistances.reduce((sum, r) => sum + 1 / r, 0);
  return sumInv === 0 ? Infinity : 1 / sumInv;
}

// ─── Core Circuit Types ───

export interface Resistor {
  id: string;
  type: "resistor";
  resistance: number; // Ohms (Ω)
  label?: string;
}

export interface Battery {
  id: string;
  type: "battery";
  emf: number; // Volts (V)
  internalResistance: number; // Ohms (Ω), 0 for ideal battery
  label?: string;
}

export type Component = Resistor | Battery;

// ─── Circuit Topology ───

/** A simple loop circuit: one or more batteries in series with a network of resistors */
export interface Circuit {
  batteries: Battery[];
  /** The top-level resistor network (can be nested series/parallel) */
  network: ResistorNetwork;
}

/**
 * Recursive resistor network type.
 * - 'single': a single resistor
 * - 'series': resistors connected end-to-end (R_eq = R1 + R2 + …)
 * - 'parallel': resistors sharing the same two nodes (1/R_eq = 1/R1 + 1/R2 + …)
 */
export type ResistorNetwork =
  | { kind: "single"; resistor: Resistor }
  | { kind: "series"; children: ResistorNetwork[] }
  | { kind: "parallel"; children: ResistorNetwork[] };

// ─── Solver Results ───

export interface ComponentResult {
  componentId: string;
  voltage: number; // V across this component
  current: number; // A through this component
}

export interface SolverResult {
  totalEmf: number;
  totalInternalResistance: number;
  equivalentResistance: number;
  totalCurrent: number;
  terminalVoltage: number;
  components: ComponentResult[];
}

// ─── Reduction Steps (for animated walkthrough) ───

export interface ReductionStep {
  description: string;
  formula: string; // e.g. "R_eq = R1 + R2 = 3 + 5 = 8 Ω"
  before: ResistorNetwork;
  after: ResistorNetwork;
  equivalentResistance: number;
}

// ─── Problems / Quizzes ───

export type QuestionType =
  | "find-current"
  | "find-voltage"
  | "find-resistance"
  | "find-req";

export interface Problem {
  id: string;
  title: string;
  description: string;
  circuit: Circuit;
  questionType: QuestionType;
  /** Which component to ask about (for component-specific questions) */
  targetComponentId?: string;
  correctAnswer: number;
  unit: string; // "A", "V", "Ω"
  hint?: string;
}

// ─── Layout positions (for SVG rendering) ───

export interface Position {
  x: number;
  y: number;
}

export interface LayoutComponent {
  component: Component;
  position: Position;
  rotation: number; // degrees
  /** Endpoints for wire connections */
  start: Position;
  end: Position;
}

export interface CircuitLayout {
  components: LayoutComponent[];
  wires: WireSegment[];
  width: number;
  height: number;
}

export interface WireSegment {
  from: Position;
  to: Position;
}

import type {
  Battery,
  Circuit,
  Problem,
  Resistor,
  ResistorNetwork,
} from "./types";
import { solveCircuit, computeEquivalentResistance } from "./solver";

let _counter = 0;
function uid(): string {
  return `gen_${++_counter}`;
}

/** Random integer in [min, max] */
function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Pick nice resistor values */
function niceResistance(): number {
  const values = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 47, 50, 100];
  return values[randInt(0, values.length - 1)];
}

/** Pick nice voltage values */
function niceVoltage(): number {
  const values = [1.5, 3, 4.5, 5, 6, 9, 12, 24];
  return values[randInt(0, values.length - 1)];
}

function makeResistor(resistance?: number): Resistor {
  const id = uid();
  const r = resistance ?? niceResistance();
  return { id, type: "resistor", resistance: r, label: `م(${r} أوم)` };
}

function makeBattery(emf?: number, rInternal = 0): Battery {
  const id = uid();
  const v = emf ?? niceVoltage();
  return { id, type: "battery", emf: v, internalResistance: rInternal };
}

// ─── Problem generators per part ───

/** Part 1: single battery + single resistor — randomly ask for V, I, or R */
export function generatePart1Problem(): Problem {
  const r = makeResistor();
  const b = makeBattery();
  const circuit: Circuit = {
    batteries: [b],
    network: { kind: "single", resistor: r },
  };
  const result = solveCircuit(circuit);
  const current = parseFloat(result.totalCurrent.toFixed(4));

  const variant = randInt(0, 2); // 0 = find current, 1 = find voltage, 2 = find resistance

  if (variant === 1) {
    return {
      id: uid(),
      title: "أوجد الجهد",
      description: `مقاومة ${r.resistance} أوم يمر بها تيار ${current} أمبير. ما هو الجهد؟`,
      circuit,
      questionType: "find-voltage",
      targetComponentId: r.id,
      correctAnswer: parseFloat(b.emf.toFixed(4)),
      unit: "فولت",
      hint: "استخدم ج = ت × م",
    };
  }

  if (variant === 2) {
    return {
      id: uid(),
      title: "أوجد المقاومة",
      description: `بطارية ${b.emf} فولت تُمرر تياراً ${current} أمبير. ما هي المقاومة؟`,
      circuit,
      questionType: "find-resistance",
      targetComponentId: r.id,
      correctAnswer: parseFloat(r.resistance.toFixed(4)),
      unit: "أوم",
      hint: "استخدم م = ج / ت",
    };
  }

  return {
    id: uid(),
    title: "أوجد التيار",
    description: `بطارية ${b.emf} فولت موصّلة بمقاومة ${r.resistance} أوم. ما هو التيار؟`,
    circuit,
    questionType: "find-current",
    targetComponentId: r.id,
    correctAnswer: current,
    unit: "أمبير",
    hint: "استخدم ت = ج / م",
  };
}

/** Part 2a: series resistors — find R_eq */
export function generateSeriesReductionProblem(): Problem {
  const count = randInt(2, 4);
  const resistors = Array.from({ length: count }, () => makeResistor());
  const network: ResistorNetwork = {
    kind: "series",
    children: resistors.map((r) => ({ kind: "single" as const, resistor: r })),
  };
  const b = makeBattery();
  const circuit: Circuit = { batteries: [b], network };
  const req = computeEquivalentResistance(network);
  return {
    id: uid(),
    title: "اختزال التوالي",
    description: `المقاومات ${resistors.map((r) => `${r.resistance} أوم`).join("، ")} موصّلة على التوالي. أوجد م المكافئة.`,
    circuit,
    questionType: "find-req",
    correctAnswer: parseFloat(req.toFixed(4)),
    unit: "أوم",
    hint: "م = م١ + م٢ + …",
  };
}

/** Part 2b: parallel resistors — find R_eq */
export function generateParallelReductionProblem(): Problem {
  const count = randInt(2, 3);
  const resistors = Array.from({ length: count }, () => makeResistor());
  const network: ResistorNetwork = {
    kind: "parallel",
    children: resistors.map((r) => ({ kind: "single" as const, resistor: r })),
  };
  const b = makeBattery();
  const circuit: Circuit = { batteries: [b], network };
  const req = computeEquivalentResistance(network);
  return {
    id: uid(),
    title: "اختزال التوازي",
    description: `المقاومات ${resistors.map((r) => `${r.resistance} أوم`).join("، ")} موصّلة على التوازي. أوجد م المكافئة.`,
    circuit,
    questionType: "find-req",
    correctAnswer: parseFloat(req.toFixed(4)),
    unit: "أوم",
    hint: "١/م = ١/م١ + ١/م٢ + …",
  };
}

/** Part 3: mixed circuit — find current through a specific resistor given voltage */
export function generateCurrentCalcProblem(): Problem {
  // series-parallel mix: two in parallel, then one in series
  const r1 = makeResistor();
  const r2 = makeResistor();
  const r3 = makeResistor();

  const parallel: ResistorNetwork = {
    kind: "parallel",
    children: [
      { kind: "single", resistor: r1 },
      { kind: "single", resistor: r2 },
    ],
  };
  const network: ResistorNetwork = {
    kind: "series",
    children: [parallel, { kind: "single", resistor: r3 }],
  };
  const b = makeBattery();
  const circuit: Circuit = { batteries: [b], network };
  const result = solveCircuit(circuit);

  const targetResult = result.components.find((c) => c.componentId === r3.id)!;

  return {
    id: uid(),
    title: "أوجد التيار",
    description: `في دائرة مختلطة ببطارية ${b.emf} فولت: م١=${r1.resistance} أوم ∥ م٢=${r2.resistance} أوم على التوالي مع م٣=${r3.resistance} أوم. أوجد التيار عبر م٣.`,
    circuit,
    questionType: "find-current",
    targetComponentId: r3.id,
    correctAnswer: parseFloat(targetResult.current.toFixed(4)),
    unit: "أمبير",
    hint: "أوجد م المكافئة للمقاومات المتوازية أولاً، ثم أضف م٣. استخدم ت = ج / م الكلية.",
  };
}

/** Part 5: internal resistance — find terminal voltage */
export function generateInternalResistanceProblem(): Problem {
  const rInternal = randInt(1, 3);
  const r = makeResistor();
  const b = makeBattery(undefined, rInternal);
  const circuit: Circuit = {
    batteries: [b],
    network: { kind: "single", resistor: r },
  };
  const result = solveCircuit(circuit);
  return {
    id: uid(),
    title: "الجهد الطرفي",
    description: `بطارية ق.د.ك.=${b.emf} فولت ومقاومة داخلية مد=${rInternal} أوم تغذي مقاومة ${r.resistance} أوم. أوجد الجهد الطرفي.`,
    circuit,
    questionType: "find-voltage",
    targetComponentId: b.id,
    correctAnswer: parseFloat(result.terminalVoltage.toFixed(4)),
    unit: "فولت",
    hint: "ج الطرفي = ق.د.ك. − ت × مد. أولاً أوجد ت = ق.د.ك. / (مخ + مد).",
  };
}

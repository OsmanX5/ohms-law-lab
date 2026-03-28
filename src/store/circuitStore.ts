import { create } from "zustand";
import type { Battery, Resistor, ResistorNetwork } from "../engine/types";

type ConnectionKind = "series" | "parallel";

interface SandboxState {
  resistors: Resistor[];
  batteries: Battery[];
  connectionKind: ConnectionKind;

  addResistor: (resistance: number) => void;
  removeResistor: (id: string) => void;
  updateResistor: (id: string, resistance: number) => void;
  addBattery: (emf: number) => void;
  removeBattery: (id: string) => void;
  updateBattery: (id: string, emf: number) => void;
  setConnectionKind: (kind: ConnectionKind) => void;
  reset: () => void;
}

let _counter = 0;
function nextId(prefix: string): string {
  return `${prefix}_${++_counter}`;
}

export const useSandboxStore = create<SandboxState>((set) => ({
  resistors: [
    { id: nextId("r"), type: "resistor", resistance: 10, label: "م١(10 أوم)" },
    { id: nextId("r"), type: "resistor", resistance: 20, label: "م٢(20 أوم)" },
  ],
  batteries: [
    { id: nextId("b"), type: "battery", emf: 12, internalResistance: 0 },
  ],
  connectionKind: "series",

  addResistor: (resistance) =>
    set((state) => {
      const id = nextId("r");
      const idx = state.resistors.length + 1;
      return {
        resistors: [
          ...state.resistors,
          {
            id,
            type: "resistor",
            resistance,
            label: `م${idx}(${resistance} أوم)`,
          },
        ],
      };
    }),

  removeResistor: (id) =>
    set((state) => ({
      resistors: state.resistors.filter((r) => r.id !== id),
    })),

  updateResistor: (id, resistance) =>
    set((state) => ({
      resistors: state.resistors.map((r) =>
        r.id === id
          ? {
              ...r,
              resistance,
              label:
                r.label?.replace(/\d+\s*أوم/, `${resistance} أوم`) ??
                r.label?.replace(/\d+Ω/, `${resistance} أوم`) ??
                `${resistance} أوم`,
            }
          : r,
      ),
    })),

  addBattery: (emf) =>
    set((state) => ({
      batteries: [
        ...state.batteries,
        { id: nextId("b"), type: "battery", emf, internalResistance: 0 },
      ],
    })),

  removeBattery: (id) =>
    set((state) => ({
      batteries: state.batteries.filter((b) => b.id !== id),
    })),

  updateBattery: (id, emf) =>
    set((state) => ({
      batteries: state.batteries.map((b) => (b.id === id ? { ...b, emf } : b)),
    })),

  setConnectionKind: (kind) => set({ connectionKind: kind }),

  reset: () => {
    _counter = 0;
    set({
      resistors: [
        {
          id: nextId("r"),
          type: "resistor",
          resistance: 10,
          label: "م١(10 أوم)",
        },
        {
          id: nextId("r"),
          type: "resistor",
          resistance: 20,
          label: "م٢(20 أوم)",
        },
      ],
      batteries: [
        { id: nextId("b"), type: "battery", emf: 12, internalResistance: 0 },
      ],
      connectionKind: "series",
    });
  },
}));

/** Build a Circuit object from the sandbox state */
export function buildCircuit(
  state: Pick<SandboxState, "resistors" | "batteries" | "connectionKind">,
): {
  batteries: Battery[];
  network: ResistorNetwork;
} | null {
  if (state.resistors.length === 0 || state.batteries.length === 0) return null;

  const network: ResistorNetwork =
    state.resistors.length === 1
      ? { kind: "single", resistor: state.resistors[0] }
      : {
          kind: state.connectionKind,
          children: state.resistors.map((r) => ({
            kind: "single" as const,
            resistor: r,
          })),
        };

  return {
    batteries: state.batteries,
    network,
  };
}

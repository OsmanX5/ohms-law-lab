# ⚡ Ohm's Law Lab

An interactive educational application that teaches **Ohm's Law** and basic DC circuit analysis through progressive lessons, real-time circuit visualization, and hands-on practice problems.

Built with **React**, **TypeScript**, **Tailwind CSS**, and **SVG** circuit rendering — runs entirely in the browser with no backend required.

---

## Table of Contents

- [Features](#features)
- [Lessons](#lessons)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
- [Engine](#engine)
- [SVG Circuit Renderer](#svg-circuit-renderer)
- [Available Scripts](#available-scripts)
- [Tech Stack](#tech-stack)

---

## Features

- **Real-time circuit simulation** — voltages and currents update instantly as you adjust values
- **IEEE-standard SVG circuit symbols** — resistor zigzags, battery symbols with polarity marks
- **Animated current flow** — directional arrows that speed up/slow down with current magnitude
- **Step-by-step reduction** — watch series and parallel resistor networks simplify one step at a time
- **Random problem generator** — unlimited practice problems with instant feedback and hints
- **Free-build sandbox** — add resistors and batteries, toggle series/parallel, solve and inspect results
- **Internal resistance modeling** — see how a battery's internal resistance affects terminal voltage

---

## Lessons

The app is structured into **5 progressive parts**, each building on the previous:

### Part 1 — Ohm's Law Basics (`/`)

Introduces V = IR with a single battery and resistor. Adjustable sliders let you change voltage and resistance in real time and observe the effect on current. Shows voltage drop and current flow across the resistor. Includes an interactive Ohm's Law triangle — hover over V, I, or R to highlight the corresponding formula.

**Key concepts:** V = IR, I = V/R, voltage drop across a resistor, Ohm's Law triangle.

### Part 2a — Series Resistance (`/series`)

Demonstrates series circuits with 2–4 resistors. Includes step-by-step reduction animation showing how R₁ + R₂ + R₃ combines into R_eq. Highlights the voltage divider rule.

**Key concepts:** R_eq = R₁ + R₂ + …, same current through all, voltage divides proportionally.

### Part 2b — Parallel Resistance (`/parallel`)

Demonstrates parallel circuits with 2–3 resistors. Step-by-step animation shows 1/R_eq = 1/R₁ + 1/R₂. Shows current dividing between branches.

**Key concepts:** 1/R_eq = 1/R₁ + 1/R₂ + …, same voltage across all, current divides inversely.

### Part 3 — Current Calculation (`/current-calc`)

Mixed series-parallel circuits. Given a circuit topology, reduce step by step to find total current, then work backwards for individual components. Includes show/hide solution toggle.

**Key concepts:** Multi-step reduction strategy, finding branch currents from total current.

### Part 4 — Open Practice Sandbox (`/practice`)

Free-form circuit builder. Add and remove resistors and batteries at will, adjust their values with sliders, toggle between series and parallel connections, then press **Solve** to display all voltages and currents in a results table.

**Key concepts:** Building intuition through experimentation.

### Part 5 — Internal Resistance (`/internal-resistance`)

Models real batteries as an ideal EMF source with an internal resistance in series. Shows how terminal voltage drops under load with a visual voltage distribution bar. The battery SVG renders the internal resistance as a small zigzag.

**Key concepts:** V_terminal = EMF − I × r, short-circuit current, why old batteries fail under load.

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9

### Install and Run

```bash
# Clone the repository
git clone <repo-url>
cd electrical-circuits

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open the URL shown in the terminal (default: http://localhost:5173/).

### Production Build

```bash
npm run build
npm run preview
```

---

## Project Structure

```
electrical-circuits/
├── public/                         # Static assets
├── src/
│   ├── engine/                     # Core simulation logic (no React dependency)
│   │   ├── types.ts                # All TypeScript types and interfaces
│   │   ├── solver.ts               # Ohm's law solver, resistance reduction
│   │   ├── reducer.ts              # Step-by-step reduction for animated walkthrough
│   │   └── generator.ts            # Random problem generator for all 5 parts
│   │
│   ├── components/
│   │   ├── circuit/                # SVG circuit rendering components
│   │   │   ├── ResistorSymbol.tsx  # IEEE zigzag resistor symbol
│   │   │   ├── BatterySymbol.tsx   # Battery with optional internal resistance
│   │   │   ├── WireSegment.tsx     # Wire connection lines
│   │   │   ├── CurrentArrow.tsx    # Animated current flow arrows
│   │   │   ├── VoltageLabel.tsx    # Voltage labels with polarity
│   │   │   └── CircuitCanvas.tsx   # Main SVG canvas with layout engine
│   │   │
│   │   ├── ui/                     # Reusable UI components
│   │   │   ├── Slider.tsx          # Range slider with label and unit
│   │   │   ├── Button.tsx          # Styled button (primary/secondary/success/danger)
│   │   │   ├── Panel.tsx           # Card container for sections
│   │   │   ├── FormulaDisplay.tsx  # Renders formulas with color-coded variables
│   │   │   ├── OhmsLawTriangle.tsx # Interactive SVG Ohm's Law triangle (V, I, R)
│   │   │   └── AnswerInput.tsx     # Quiz input with check, hints, and scoring
│   │   │
│   │   └── layout/                 # App shell components
│   │       ├── Sidebar.tsx         # Navigation sidebar with lesson links
│   │       └── AppLayout.tsx       # Main layout wrapper
│   │
│   ├── pages/                      # One page component per lesson
│   │   ├── Part1OhmsLaw.tsx
│   │   ├── Part2SeriesReduction.tsx
│   │   ├── Part2ParallelReduction.tsx
│   │   ├── Part3CurrentCalc.tsx
│   │   ├── Part4OpenPractice.tsx
│   │   └── Part5InternalResistance.tsx
│   │
│   ├── store/
│   │   └── circuitStore.ts         # Zustand store for Part 4 sandbox state
│   │
│   ├── App.tsx                     # Root component with React Router
│   ├── main.tsx                    # Entry point
│   └── index.css                   # Tailwind CSS import
│
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── eslint.config.js
```

---

## Architecture

### Engine

The `src/engine/` directory contains all physics and math logic, completely independent of React. This makes it easy to test and reuse.

#### `types.ts`

Defines the core data model:

- **`Resistor`** — `{ id, resistance, label }`
- **`Battery`** — `{ id, emf, internalResistance }`
- **`ResistorNetwork`** — recursive union type:
  - `{ kind: 'single', resistor }` — a leaf node
  - `{ kind: 'series', children: ResistorNetwork[] }` — series combination
  - `{ kind: 'parallel', children: ResistorNetwork[] }` — parallel combination
- **`Circuit`** — `{ batteries[], network }` — batteries in series driving a resistor network
- **`SolverResult`** — `{ totalEmf, equivalentResistance, totalCurrent, terminalVoltage, components[] }`

#### `solver.ts`

Core functions:

| Function                               | Description                                                       |
| -------------------------------------- | ----------------------------------------------------------------- |
| `computeEquivalentResistance(network)` | Recursively computes R_eq for any network                         |
| `solveCircuit(circuit)`                | Full solve: total EMF, R_eq, I, V_terminal, per-component V and I |
| `reduceSeriesResistors(values[])`      | R₁ + R₂ + …                                                       |
| `reduceParallelResistors(values[])`    | 1/(1/R₁ + 1/R₂ + …)                                               |
| `ohmsLawVoltage(I, R)`                 | V = IR                                                            |
| `ohmsLawCurrent(V, R)`                 | I = V/R                                                           |

#### `reducer.ts`

`generateReductionSteps(network)` produces an array of `ReductionStep` objects, each containing:

- `description` — human-readable explanation ("Combine R₁, R₂ in series")
- `formula` — the math ("R_eq = 3 + 5 = 8 Ω")
- `before` / `after` — network snapshots
- `equivalentResistance` — the result of this step

The algorithm finds the deepest fully-reducible node (all children are single resistors), reduces it, and repeats until only one resistor remains.

#### `generator.ts`

Each part has a dedicated problem generator that creates circuits with randomized "nice" values (common resistor/voltage values like 1Ω, 4.7Ω, 10Ω, 12V, etc.):

| Generator                             | For                              |
| ------------------------------------- | -------------------------------- |
| `generatePart1Problem()`              | Single battery + single resistor |
| `generateSeriesReductionProblem()`    | 2–4 series resistors             |
| `generateParallelReductionProblem()`  | 2–3 parallel resistors           |
| `generateCurrentCalcProblem()`        | Mixed series-parallel            |
| `generateInternalResistanceProblem()` | Battery with r_internal          |

---

### SVG Circuit Renderer

All circuit visuals are SVG, rendered with React components:

- **`ResistorSymbol`** — Draws an IEEE zigzag (80px wide). Accepts optional `voltage` and `current` props to display values below the symbol.
- **`BatterySymbol`** — Long/short parallel lines with + / − polarity. When `showInternal` is true, renders a small purple zigzag for internal resistance.
- **`CurrentArrow`** — Animated dashed line and arrowhead between two points. Animation speed scales with current magnitude.
- **`CircuitCanvas`** — The main renderer. Takes a `Circuit` and optional `SolverResult`, runs an auto-layout algorithm, and renders batteries on top, resistors on bottom, connected by wires. Supports single, series, and parallel layouts.

---

## Available Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start Vite dev server with HMR       |
| `npm run build`   | TypeScript check + production build  |
| `npm run preview` | Preview the production build locally |
| `npm run lint`    | Run ESLint on all files              |

---

## Tech Stack

| Technology                                   | Purpose                          |
| -------------------------------------------- | -------------------------------- |
| [React 19](https://react.dev)                | UI framework                     |
| [TypeScript 5.9](https://typescriptlang.org) | Type safety                      |
| [Vite 8](https://vite.dev)                   | Build tool and dev server        |
| [Tailwind CSS 4](https://tailwindcss.com)    | Utility-first styling            |
| [React Router 7](https://reactrouter.com)    | Client-side routing              |
| [Zustand 5](https://zustand.docs.pmnd.rs)    | Lightweight state (sandbox only) |

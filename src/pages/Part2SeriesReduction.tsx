import { useState, useMemo, useCallback } from "react";
import Panel from "../components/ui/Panel";
import Slider from "../components/ui/Slider";
import FormulaDisplay from "../components/ui/FormulaDisplay";
import Fraction from "../components/ui/Fraction";
import AnswerInput from "../components/ui/AnswerInput";
import { renderFormula } from "../components/ui/Fraction";
import Button from "../components/ui/Button";
import CircuitCanvas from "../components/circuit/CircuitCanvas";
import { solveCircuit, reduceSeriesResistors } from "../engine/solver";
import { generateReductionSteps } from "../engine/reducer";
import { generateSeriesReductionProblem } from "../engine/generator";
import type { Circuit, ResistorNetwork, Resistor } from "../engine/types";

export default function Part2SeriesReduction() {
  // ─── Interactive Explorer ───
  const [r1, setR1] = useState(3);
  const [r2, setR2] = useState(5);
  const [r3, setR3] = useState(2);
  const [batteryV, setBatteryV] = useState(12);

  const resistors: Resistor[] = useMemo(
    () => [
      { id: "r1", type: "resistor", resistance: r1, label: `م١(${r1} أوم)` },
      { id: "r2", type: "resistor", resistance: r2, label: `م٢(${r2} أوم)` },
      { id: "r3", type: "resistor", resistance: r3, label: `م٣(${r3} أوم)` },
    ],
    [r1, r2, r3],
  );

  const network: ResistorNetwork = useMemo(
    () => ({
      kind: "series",
      children: resistors.map((r) => ({
        kind: "single" as const,
        resistor: r,
      })),
    }),
    [resistors],
  );

  const circuit: Circuit = useMemo(
    () => ({
      batteries: [
        { id: "b1", type: "battery", emf: batteryV, internalResistance: 0 },
      ],
      network,
    }),
    [batteryV, network],
  );

  const result = useMemo(() => solveCircuit(circuit), [circuit]);
  const req = useMemo(() => reduceSeriesResistors([r1, r2, r3]), [r1, r2, r3]);

  // Reduction steps
  const steps = useMemo(() => generateReductionSteps(network), [network]);
  const [currentStep, setCurrentStep] = useState(0);

  // ─── Quiz ───
  const [problem, setProblem] = useState(() =>
    generateSeriesReductionProblem(),
  );
  const [problemResult, setProblemResult] = useState(() =>
    solveCircuit(problem.circuit),
  );

  const newProblem = useCallback(() => {
    const p = generateSeriesReductionProblem();
    setProblem(p);
    setProblemResult(solveCircuit(p.circuit));
  }, []);

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          الجزء ٢أ: المقاومات على التوالي
        </h2>
        <p className="text-slate-600">
          عند توصيل المقاومات على التوالي (واحدة تلو الأخرى)، تكون المقاومة
          الكلية هي مجموع المقاومات الفردية.
        </p>
      </div>

      {/* Formula */}
      <Panel title="صيغة اختزال التوالي">
        <div className="flex flex-col items-center gap-4">
          <FormulaDisplay formula="م = م١ + م٢ + م٣ + …" size="lg" />
          <p className="text-sm text-slate-600">
            في دائرة التوالي، يمر <strong>نفس التيار</strong> عبر جميع
            المقاومات. ويتقسم الجهد <strong>بالتناسب</strong> مع كل مقاومة.
          </p>
        </div>
      </Panel>

      {/* Interactive */}
      <Panel title="دائرة التوالي التفاعلية">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex flex-col gap-4 w-full lg:w-64">
            <Slider
              label="البطارية (فولت)"
              value={batteryV}
              min={1}
              max={24}
              step={0.5}
              unit=" فولت"
              onChange={setBatteryV}
            />
            <Slider
              label="م١"
              value={r1}
              min={1}
              max={50}
              unit=" أوم"
              onChange={setR1}
            />
            <Slider
              label="م٢"
              value={r2}
              min={1}
              max={50}
              unit=" أوم"
              onChange={setR2}
            />
            <Slider
              label="م٣"
              value={r3}
              min={1}
              max={50}
              unit=" أوم"
              onChange={setR3}
            />

            <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200 space-y-2">
              <p className="text-sm text-amber-800 font-medium">خطوة بخطوة:</p>
              <p className="text-sm font-mono text-amber-900">
                م = {r1} + {r2} + {r3} = <strong>{req} أوم</strong>
              </p>
              <p className="text-sm font-mono text-blue-800 flex items-center">
                ت =<Fraction numerator={batteryV} denominator={req} />={" "}
                <strong>{parseFloat((batteryV / req).toFixed(4))} أمبير</strong>
              </p>
              <hr className="border-amber-200" />
              <p className="text-xs text-amber-700 font-medium">
                الجهد عبر كل مقاومة:
              </p>
              {resistors.map((r) => {
                const v = result.components.find((c) => c.componentId === r.id);
                return (
                  <p key={r.id} className="text-xs font-mono text-slate-700">
                    V_{r.label} = ت × {r.resistance} ={" "}
                    {v ? parseFloat(v.voltage.toFixed(2)) : "?"} فولت
                  </p>
                );
              })}
            </div>
          </div>

          <div className="flex-1 flex justify-center">
            <CircuitCanvas
              circuit={circuit}
              solverResult={result}
              showValues={true}
              showCurrent={true}
            />
          </div>
        </div>
      </Panel>

      {/* Reduction Animation */}
      {steps.length > 0 && (
        <Panel title="خطوات الاختزال">
          <div className="flex flex-col gap-4">
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                disabled={currentStep === 0}
              >
                السابق →
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  setCurrentStep((s) => Math.min(steps.length - 1, s + 1))
                }
                disabled={currentStep >= steps.length - 1}
              >
                ← التالي
              </Button>
              <span className="text-sm text-slate-500 self-center me-2">
                الخطوة {currentStep + 1} من {steps.length}
              </span>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border">
              <p className="font-medium text-slate-800">
                {steps[currentStep].description}
              </p>
              <p className="font-mono text-sm text-slate-700 mt-2 flex items-center flex-wrap">
                {renderFormula(steps[currentStep].formula)}
              </p>
            </div>
          </div>
        </Panel>
      )}

      {/* Key Concepts */}
      <Panel title="المفاهيم الأساسية">
        <ul className="space-y-3 text-slate-700">
          <li className="flex items-start gap-2">
            <span className="text-amber-500 font-bold">←</span>
            <span>
              <strong>نفس التيار</strong> يمر عبر جميع المقاومات في التوالي
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-amber-500 font-bold">←</span>
            <span>
              <strong>يتقسم الجهد</strong>: ج١/ج٢ = م١/م٢ (قاعدة تقسيم الجهد)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-amber-500 font-bold">←</span>
            <span>
              مجموع الجهد عبر جميع المقاومات = جهد البطارية: ج = ج١ + ج٢ + ج٣
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-amber-500 font-bold">←</span>
            <span>
              إضافة مقاومة على التوالي <strong>تقلل</strong> التيار
            </span>
          </li>
        </ul>
      </Panel>

      {/* Quiz */}
      <Panel title="تمارين">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <button
              onClick={newProblem}
              className="text-sm text-blue-600 hover:underline cursor-pointer"
            >
              مسألة جديدة ←
            </button>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-slate-800 font-medium mb-3">
              {problem.description}
            </p>
            <div className="mb-4">
              <CircuitCanvas
                circuit={problem.circuit}
                solverResult={problemResult}
                showValues={false}
                showCurrent={false}
              />
            </div>
            <AnswerInput
              key={problem.id}
              correctAnswer={problem.correctAnswer}
              unit={problem.unit}
              hint={problem.hint}
            />
          </div>
        </div>
      </Panel>
    </div>
  );
}

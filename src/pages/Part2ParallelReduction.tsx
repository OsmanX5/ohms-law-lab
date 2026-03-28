import { useState, useMemo, useCallback } from "react";
import Panel from "../components/ui/Panel";
import Slider from "../components/ui/Slider";
import FormulaDisplay from "../components/ui/FormulaDisplay";
import Fraction from "../components/ui/Fraction";
import AnswerInput from "../components/ui/AnswerInput";
import { renderFormula } from "../components/ui/Fraction";
import Button from "../components/ui/Button";
import CircuitCanvas from "../components/circuit/CircuitCanvas";
import { solveCircuit, reduceParallelResistors } from "../engine/solver";
import { generateReductionSteps } from "../engine/reducer";
import { generateParallelReductionProblem } from "../engine/generator";
import type { Circuit, ResistorNetwork, Resistor } from "../engine/types";

export default function Part2ParallelReduction() {
  // ─── Interactive Explorer ───
  const [r1, setR1] = useState(6);
  const [r2, setR2] = useState(3);
  const [batteryV, setBatteryV] = useState(12);

  const resistors: Resistor[] = useMemo(
    () => [
      { id: "r1", type: "resistor", resistance: r1, label: `م١(${r1} أوم)` },
      { id: "r2", type: "resistor", resistance: r2, label: `م٢(${r2} أوم)` },
    ],
    [r1, r2],
  );

  const network: ResistorNetwork = useMemo(
    () => ({
      kind: "parallel",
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
  const req = useMemo(() => reduceParallelResistors([r1, r2]), [r1, r2]);

  // Reduction steps
  const steps = useMemo(() => generateReductionSteps(network), [network]);
  const [currentStep, setCurrentStep] = useState(0);

  // ─── Quiz ───
  const [problem, setProblem] = useState(() =>
    generateParallelReductionProblem(),
  );
  const [problemResult, setProblemResult] = useState(() =>
    solveCircuit(problem.circuit),
  );

  const newProblem = useCallback(() => {
    const p = generateParallelReductionProblem();
    setProblem(p);
    setProblemResult(solveCircuit(p.circuit));
  }, []);

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          الجزء ٢ب: المقاومات على التوازي
        </h2>
        <p className="text-slate-600">
          عند توصيل المقاومات على التوازي (تتشارك نفس العقدتين)، تكون المقاومة
          المكافئة دائماً <strong>أقل من</strong> أصغر مقاومة فردية.
        </p>
      </div>

      {/* Formula */}
      <Panel title="صيغة اختزال التوازي">
        <div className="flex flex-col items-center gap-4">
          <FormulaDisplay formula="١/م = ١/م١ + ١/م٢ + …" size="lg" />
          <p className="text-sm text-slate-500 mt-1">لمقاومتين، الاختصار:</p>
          <FormulaDisplay formula="م = (م١ × م٢) / (م١ + م٢)" size="md" />
          <p className="text-sm text-slate-600 mt-2">
            في التوازي، جميع المقاومات لها <strong>نفس الجهد</strong>. ويتقسم
            التيار <strong>عكسياً</strong> — تيار أكبر يمر عبر المقاومات الأصغر.
          </p>
        </div>
      </Panel>

      {/* Interactive */}
      <Panel title="دائرة التوازي التفاعلية">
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

            <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200 space-y-2">
              <p className="text-sm text-green-800 font-medium">خطوة بخطوة:</p>
              <p className="text-sm font-mono text-green-900 flex items-center flex-wrap">
                <Fraction numerator="١" denominator="م" /> =
                <Fraction numerator="١" denominator={r1} /> +
                <Fraction numerator="١" denominator={r2} /> ={" "}
                {parseFloat((1 / r1).toFixed(4))} +{" "}
                {parseFloat((1 / r2).toFixed(4))} ={" "}
                {parseFloat((1 / req).toFixed(4))}
              </p>
              <p className="text-sm font-mono text-green-900">
                م = <strong>{parseFloat(req.toFixed(4))} أوم</strong>
              </p>
              <p className="text-sm font-mono text-blue-800 flex items-center">
                ت_الكلي =
                <Fraction
                  numerator={batteryV}
                  denominator={parseFloat(req.toFixed(4))}
                />
                ={" "}
                <strong>
                  {parseFloat(result.totalCurrent.toFixed(4))} أمبير
                </strong>
              </p>
              <hr className="border-green-200" />
              <p className="text-xs text-green-700 font-medium">
                التيار عبر كل فرع:
              </p>
              {resistors.map((r) => {
                const comp = result.components.find(
                  (c) => c.componentId === r.id,
                );
                return (
                  <p
                    key={r.id}
                    className="text-xs font-mono text-slate-700 flex items-center"
                  >
                    ت_{r.label} =
                    <Fraction numerator={batteryV} denominator={r.resistance} />
                    = {comp ? parseFloat(comp.current.toFixed(4)) : "?"} أمبير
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

      {/* Reduction steps */}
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
            <span className="text-green-500 font-bold">←</span>
            <span>
              <strong>نفس الجهد</strong> عبر جميع المقاومات المتوازية
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-500 font-bold">←</span>
            <span>
              <strong>يتقسم التيار</strong>: ت١/ت٢ = م٢/م١ (تناسب عكسي)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-500 font-bold">←</span>
            <span>
              م المكافئة دائماً <strong>أقل من</strong> أصغر مقاومة فردية
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-500 font-bold">←</span>
            <span>
              إضافة مسارات متوازية <strong>تقلل</strong> المقاومة الكلية،{" "}
              <strong>وتزيد</strong> التيار الكلي
            </span>
          </li>
        </ul>
      </Panel>

      {/* Quiz */}
      <Panel title="تمارين">
        <div className="flex flex-col gap-6">
          <button
            onClick={newProblem}
            className="text-sm text-blue-600 hover:underline cursor-pointer self-end"
          >
            مسألة جديدة ←
          </button>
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

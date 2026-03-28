import { useState, useMemo, useCallback } from "react";
import Panel from "../components/ui/Panel";
import Slider from "../components/ui/Slider";
import FormulaDisplay from "../components/ui/FormulaDisplay";
import Fraction from "../components/ui/Fraction";
import AnswerInput from "../components/ui/AnswerInput";
import OhmsLawTriangle from "../components/ui/OhmsLawTriangle";
import CircuitCanvas from "../components/circuit/CircuitCanvas";
import { solveCircuit } from "../engine/solver";
import { generatePart1Problem } from "../engine/generator";
import type { Circuit } from "../engine/types";

export default function Part1OhmsLaw() {
  // ─── Interactive Explorer ───
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(4);

  const circuit: Circuit = useMemo(
    () => ({
      batteries: [
        { id: "b1", type: "battery", emf: voltage, internalResistance: 0 },
      ],
      network: {
        kind: "single",
        resistor: {
          id: "r1",
          type: "resistor",
          resistance,
          label: `م(${resistance} أوم)`,
        },
      },
    }),
    [voltage, resistance],
  );

  const result = useMemo(() => solveCircuit(circuit), [circuit]);
  const current = result.totalCurrent;

  // ─── Quiz ───
  const [problem, setProblem] = useState(() => generatePart1Problem());
  const [problemResult, setProblemResult] = useState(() =>
    solveCircuit(problem.circuit),
  );
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  const quizHiddenIds = useMemo(() => {
    if (problem.questionType === "find-voltage") {
      return new Set(problem.circuit.batteries.map((b) => b.id));
    }
    if (
      problem.questionType === "find-resistance" &&
      problem.targetComponentId
    ) {
      return new Set([problem.targetComponentId]);
    }
    return new Set<string>();
  }, [problem]);

  const quizShowCurrent = problem.questionType !== "find-current";

  const newProblem = useCallback(() => {
    const p = generatePart1Problem();
    setProblem(p);
    setProblemResult(solveCircuit(p.circuit));
  }, []);

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          الجزء ١: أساسيات قانون أوم
        </h2>
        <p className="text-slate-600">
          ينص قانون أوم على أن التيار المار في موصل يتناسب طردياً مع فرق الجهد
          بين طرفيه وعكسياً مع مقاومته.
        </p>
      </div>

      {/* The Law */}
      <Panel title="الصيغة">
        <div className="flex flex-col items-center gap-4">
          <FormulaDisplay formula="ج = ت × م" size="lg" />
          <div className="flex gap-6 text-sm text-slate-600">
            <span>
              <strong className="text-red-600">ج</strong> = الجهد (فولت)
            </span>
            <span>
              <strong className="text-blue-600">ت</strong> = التيار (أمبير)
            </span>
            <span>
              <strong className="text-amber-600">م</strong> = المقاومة (أوم)
            </span>
          </div>
          <div className="flex gap-4 mt-2">
            <FormulaDisplay formula="ت = ج / م" size="sm" />
            <FormulaDisplay formula="م = ج / ت" size="sm" />
          </div>

          {/* Interactive Ohm's Law Triangle */}
          <div className="mt-4 pt-4 border-t border-slate-200 w-full">
            <p className="text-sm text-slate-500 text-center mb-2">
              مثلث قانون أوم — مرر المؤشر على المتغير المطلوب
            </p>
            <OhmsLawTriangle />
          </div>
        </div>
      </Panel>

      {/* Interactive Circuit */}
      <Panel title="الدائرة التفاعلية">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Controls */}
          <div className="flex flex-col gap-4 w-full lg:w-64">
            <Slider
              label="جهد البطارية (ج)"
              value={voltage}
              min={1}
              max={24}
              step={0.5}
              unit=" فولت"
              onChange={setVoltage}
            />
            <Slider
              label="المقاومة (م)"
              value={resistance}
              min={1}
              max={100}
              step={1}
              unit=" أوم"
              onChange={setResistance}
            />

            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800 flex items-center">
                <strong>ت =</strong>
                <Fraction
                  numerator={<strong>ج</strong>}
                  denominator={<strong>م</strong>}
                />
              </p>
              <p className="text-sm text-blue-800 flex items-center">
                ت =
                <Fraction numerator={voltage} denominator={resistance} />
              </p>
              <p className="text-lg font-bold text-blue-900">
                ت = {parseFloat(current.toFixed(4))} أمبير
              </p>
            </div>

            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-sm text-red-800">
                <strong>الجهد عبر م:</strong>{" "}
                {parseFloat((current * resistance).toFixed(2))} فولت
              </p>
              <p className="text-sm text-blue-800 mt-1">
                <strong>التيار عبر م:</strong> {parseFloat(current.toFixed(4))}{" "}
                أمبير
              </p>
            </div>
          </div>

          {/* Circuit visualization */}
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

      {/* Key Concepts */}
      <Panel title="المفاهيم الأساسية">
        <ul className="space-y-3 text-slate-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-500 font-bold">←</span>
            <span>
              عبر كل مقاومة، يوجد <strong>فرق جهد</strong> يساوي ت × م
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 font-bold">←</span>
            <span>
              <strong>التيار ت</strong> يسري عبر المقاومة من الجهد العالي (+)
              إلى الجهد المنخفض (−)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 font-bold">←</span>
            <span>
              في دائرة بسيطة ببطارية واحدة: الجهد عبر المقاومة يساوي جهد
              البطارية
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 font-bold">←</span>
            <span>
              زيادة م تقلل ت (تناسب عكسي). زيادة ج تزيد ت (تناسب طردي).
            </span>
          </li>
        </ul>
      </Panel>

      {/* Practice Problems */}
      <Panel title="تمارين">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              النتيجة: {quizScore.correct} / {quizScore.total}
            </p>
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
                showCurrent={quizShowCurrent}
                hiddenIds={quizHiddenIds}
              />
            </div>
            <AnswerInput
              key={problem.id}
              correctAnswer={problem.correctAnswer}
              unit={problem.unit}
              hint={problem.hint}
              onResult={(correct) =>
                setQuizScore((s) => ({
                  correct: s.correct + (correct ? 1 : 0),
                  total: s.total + 1,
                }))
              }
            />
          </div>
        </div>
      </Panel>
    </div>
  );
}

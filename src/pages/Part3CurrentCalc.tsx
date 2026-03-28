import { useState, useCallback } from "react";
import Panel from "../components/ui/Panel";
import FormulaDisplay from "../components/ui/FormulaDisplay";
import Fraction from "../components/ui/Fraction";
import AnswerInput from "../components/ui/AnswerInput";
import CircuitCanvas from "../components/circuit/CircuitCanvas";
import { solveCircuit } from "../engine/solver";
import { generateCurrentCalcProblem } from "../engine/generator";

export default function Part3CurrentCalc() {
  const [problem, setProblem] = useState(() => generateCurrentCalcProblem());
  const [solverResult, setSolverResult] = useState(() =>
    solveCircuit(problem.circuit),
  );
  const [showSolution, setShowSolution] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const newProblem = useCallback(() => {
    const p = generateCurrentCalcProblem();
    setProblem(p);
    setSolverResult(solveCircuit(p.circuit));
    setShowSolution(false);
  }, []);

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          الجزء ٣: حساب التيار
        </h2>
        <p className="text-slate-600">
          في الدوائر المختلطة (توالي-توازي)، استخدم الاختزال خطوة بخطوة لإيجاد
          المقاومة الكلية، ثم احسب التيار باستخدام قانون أوم.
        </p>
      </div>

      {/* Method */}
      <Panel title="الاستراتيجية">
        <ol className="space-y-3 text-slate-700 list-decimal list-inside">
          <li>
            حدد أي المقاومات على <strong>التوازي</strong> وأيها على{" "}
            <strong>التوالي</strong>
          </li>
          <li>
            اختزل مجموعات التوازي أولاً:{" "}
            <FormulaDisplay formula="١/م = ١/م١ + ١/م٢" size="sm" />
          </li>
          <li>
            ثم اختزل توصيلات التوالي:{" "}
            <FormulaDisplay formula="م_الكلية = م_مك + م٣" size="sm" />
          </li>
          <li>
            أوجد التيار الكلي:{" "}
            <FormulaDisplay formula="ت = ج / م_الكلية" size="sm" />
          </li>
          <li>ارجع للخلف لإيجاد تيارات وجهود الفروع الفردية</li>
        </ol>
      </Panel>

      {/* Problem */}
      <Panel title="تمرين">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              النتيجة: {score.correct} / {score.total}
            </p>
            <button
              onClick={newProblem}
              className="text-sm text-blue-600 hover:underline cursor-pointer"
            >
              مسألة جديدة ←
            </button>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-slate-800 font-medium mb-4">
              {problem.description}
            </p>

            <div className="mb-4 flex justify-center">
              <CircuitCanvas
                circuit={problem.circuit}
                solverResult={showSolution ? solverResult : undefined}
                showValues={showSolution}
                showCurrent={showSolution}
              />
            </div>

            <AnswerInput
              key={problem.id}
              correctAnswer={problem.correctAnswer}
              unit={problem.unit}
              hint={problem.hint}
              onResult={(correct) => {
                setScore((s) => ({
                  correct: s.correct + (correct ? 1 : 0),
                  total: s.total + 1,
                }));
                if (correct) setShowSolution(true);
              }}
            />

            {!showSolution && (
              <button
                onClick={() => setShowSolution(true)}
                className="mt-3 text-sm text-slate-500 hover:underline cursor-pointer"
              >
                إظهار الحل
              </button>
            )}

            {showSolution && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm font-medium text-blue-800 mb-2">
                  تفصيل الحل:
                </p>
                <div className="space-y-1 text-sm font-mono text-blue-900">
                  <p>
                    م المكافئة ={" "}
                    {parseFloat(solverResult.equivalentResistance.toFixed(4))}{" "}
                    أوم
                  </p>
                  <p className="flex items-center">
                    ت_الكلي =
                    <Fraction
                      numerator={solverResult.totalEmf}
                      denominator={parseFloat(
                        solverResult.equivalentResistance.toFixed(4),
                      )}
                    />
                    = {parseFloat(solverResult.totalCurrent.toFixed(4))} أمبير
                  </p>
                  {solverResult.components
                    .filter((c) => !c.componentId.startsWith("b"))
                    .map((c) => (
                      <p key={c.componentId}>
                        {c.componentId}: ج={parseFloat(c.voltage.toFixed(2))}{" "}
                        فولت، ت={parseFloat(c.current.toFixed(4))} أمبير
                      </p>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Panel>

      {/* Tips */}
      <Panel title="نصائح">
        <ul className="space-y-3 text-slate-700">
          <li className="flex items-start gap-2">
            <span className="text-purple-500 font-bold">←</span>
            <span className="flex items-center flex-wrap">
              إذا عرفت <strong className="mx-1">الجهد عبر</strong> مقاومة معينة،
              استخدم{" "}
              <strong className="inline-flex items-center">
                ت =<Fraction numerator="ج" denominator="م" />
              </strong>{" "}
              مباشرة
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 font-bold">←</span>
            <span>
              في دائرة التوالي، <strong>التيار واحد</strong> في كل مكان — إيجاد
              ت في أي نقطة يعطيك ت في كل مكان
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 font-bold">←</span>
            <span>
              في الفروع المتوازية، <strong>الجهد واحد</strong> عبر جميع الفروع —
              استخدم ذلك لإيجاد تيارات الفروع
            </span>
          </li>
        </ul>
      </Panel>
    </div>
  );
}

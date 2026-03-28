import { useState, useMemo, useCallback } from "react";
import Panel from "../components/ui/Panel";
import Slider from "../components/ui/Slider";
import FormulaDisplay from "../components/ui/FormulaDisplay";
import Fraction from "../components/ui/Fraction";
import AnswerInput from "../components/ui/AnswerInput";
import CircuitCanvas from "../components/circuit/CircuitCanvas";
import { solveCircuit } from "../engine/solver";
import { generateInternalResistanceProblem } from "../engine/generator";
import type { Circuit } from "../engine/types";

export default function Part5InternalResistance() {
  // ─── Interactive Explorer ───
  const [emf, setEmf] = useState(12);
  const [rInternal, setRInternal] = useState(1);
  const [rExternal, setRExternal] = useState(8);

  const circuit: Circuit = useMemo(
    () => ({
      batteries: [
        {
          id: "b1",
          type: "battery",
          emf,
          internalResistance: rInternal,
        },
      ],
      network: {
        kind: "single",
        resistor: {
          id: "r1",
          type: "resistor",
          resistance: rExternal,
          label: `مخ(${rExternal} أوم)`,
        },
      },
    }),
    [emf, rInternal, rExternal],
  );

  const result = useMemo(() => solveCircuit(circuit), [circuit]);

  // ─── Quiz ───
  const [problem, setProblem] = useState(() =>
    generateInternalResistanceProblem(),
  );
  const [, setProblemResult] = useState(() => solveCircuit(problem.circuit));
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const newProblem = useCallback(() => {
    const p = generateInternalResistanceProblem();
    setProblem(p);
    setProblemResult(solveCircuit(p.circuit));
  }, []);

  const vTerminal = result.terminalVoltage;
  const current = result.totalCurrent;
  const vDrop = current * rInternal;

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          الجزء ٥: المقاومة الداخلية
        </h2>
        <p className="text-slate-600">
          البطاريات الحقيقية ليست مثالية — لها{" "}
          <strong>مقاومة داخلية (مد)</strong> تجعل الجهد الطرفي أقل من القوة
          الدافعة الكهربية عند مرور التيار.
        </p>
      </div>

      {/* Formula */}
      <Panel title="نموذج المقاومة الداخلية">
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <p className="text-sm text-purple-700 mb-2">
              البطارية الحقيقية = مصدر ق.د.ك. مثالي + مقاومة داخلية مد على
              التوالي
            </p>
            <FormulaDisplay formula="ج_الطرفي = ق.د.ك. − ت × مد" size="lg" />
          </div>
          <div className="flex gap-4">
            <FormulaDisplay formula="ت = ق.د.ك. / (مخ + مد)" size="md" />
          </div>
          <p className="text-sm text-slate-600">
            كلما زاد التيار، زاد الجهد المفقود داخل البطارية، وانخفض الجهد
            الطرفي.
          </p>
        </div>
      </Panel>

      {/* Interactive */}
      <Panel title="الدائرة التفاعلية">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex flex-col gap-4 w-full lg:w-72">
            <Slider
              label="ق.د.ك. (ε)"
              value={emf}
              min={1}
              max={24}
              step={0.5}
              unit=" فولت"
              onChange={setEmf}
            />
            <Slider
              label="المقاومة الداخلية (مد)"
              value={rInternal}
              min={0.1}
              max={10}
              step={0.1}
              unit=" أوم"
              onChange={setRInternal}
            />
            <Slider
              label="المقاومة الخارجية (مخ)"
              value={rExternal}
              min={1}
              max={100}
              step={1}
              unit=" أوم"
              onChange={setRExternal}
            />

            <div className="mt-4 space-y-3">
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 space-y-2">
                <p className="text-sm font-medium text-purple-800">الحساب:</p>
                <p className="text-sm font-mono text-purple-900 flex items-center flex-wrap">
                  ت =<Fraction numerator="ق.د.ك." denominator="(مخ + مد)" />
                  =
                  <Fraction
                    numerator={emf}
                    denominator={
                      <>
                        {rExternal} + {rInternal}
                      </>
                    }
                  />
                  = <strong>{parseFloat(current.toFixed(4))} أمبير</strong>
                </p>
                <p className="text-sm font-mono text-purple-900">
                  ج_الداخلي = ت × مد = {parseFloat(current.toFixed(4))} ×{" "}
                  {rInternal} ={" "}
                  <strong>{parseFloat(vDrop.toFixed(4))} فولت</strong>
                </p>
                <p className="text-sm font-mono text-purple-900">
                  ج_الطرفي = ق.د.ك. − ت×مد = {emf} −{" "}
                  {parseFloat(vDrop.toFixed(4))} ={" "}
                  <strong>{parseFloat(vTerminal.toFixed(4))} فولت</strong>
                </p>
              </div>

              {/* Visual bar showing voltage distribution */}
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-xs text-slate-600 mb-2 font-medium">
                  توزيع الجهد
                </p>
                <div className="flex h-6 rounded overflow-hidden">
                  <div
                    className="bg-red-400 flex items-center justify-center text-white text-xs font-mono"
                    style={{
                      width: `${(vDrop / emf) * 100}%`,
                      minWidth: "20px",
                    }}
                  >
                    {parseFloat(vDrop.toFixed(1))} فولت
                  </div>
                  <div
                    className="bg-emerald-500 flex items-center justify-center text-white text-xs font-mono"
                    style={{
                      width: `${(vTerminal / emf) * 100}%`,
                      minWidth: "40px",
                    }}
                  >
                    {parseFloat(vTerminal.toFixed(1))} فولت
                  </div>
                </div>
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>الفقد الداخلي (مد)</span>
                  <span>الجهد الطرفي (مخ)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 flex justify-center">
            <CircuitCanvas
              circuit={circuit}
              solverResult={result}
              showValues={true}
              showCurrent={true}
              showInternal={true}
            />
          </div>
        </div>
      </Panel>

      {/* Key Concepts */}
      <Panel title="المفاهيم الأساسية">
        <ul className="space-y-3 text-slate-700">
          <li className="flex items-start gap-2">
            <span className="text-purple-500 font-bold">←</span>
            <span>
              <strong>ق.د.ك. (ε)</strong> هي الطاقة الكلية لكل وحدة شحنة توفرها
              البطارية
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 font-bold">←</span>
            <span>
              <strong>الجهد الطرفي</strong> هو ما تقيسه فعلياً بين طرفي
              البطارية: ج = ε − ت×مد
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 font-bold">←</span>
            <span>عندما لا يسري تيار (دائرة مفتوحة)، ج_الطرفي = ق.د.ك.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 font-bold">←</span>
            <span className="flex items-center">
              تيار القصر (مخ=0): ت_ماكس =
              <Fraction numerator="ق.د.ك." denominator="مد" /> — كل الطاقة تُبدد
              داخلياً!
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500 font-bold">←</span>
            <span>
              البطاريات القديمة لها مقاومة داخلية عالية — لذلك لا تستطيع توفير
              تيار كبير
            </span>
          </li>
        </ul>
      </Panel>

      {/* Quiz */}
      <Panel title="تمارين">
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
            <p className="text-slate-800 font-medium mb-3">
              {problem.description}
            </p>
            <div className="mb-4">
              <CircuitCanvas
                circuit={problem.circuit}
                showValues={false}
                showCurrent={false}
                showInternal={true}
              />
            </div>
            <AnswerInput
              key={problem.id}
              correctAnswer={problem.correctAnswer}
              unit={problem.unit}
              hint={problem.hint}
              onResult={(correct) =>
                setScore((s) => ({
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

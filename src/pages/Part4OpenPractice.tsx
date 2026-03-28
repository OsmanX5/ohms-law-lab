import { useMemo, useState } from "react";
import Panel from "../components/ui/Panel";
import Button from "../components/ui/Button";
import Slider from "../components/ui/Slider";
import CircuitCanvas from "../components/circuit/CircuitCanvas";
import { solveCircuit } from "../engine/solver";
import { useSandboxStore, buildCircuit } from "../store/circuitStore";
import type { SolverResult } from "../engine/types";

export default function Part4OpenPractice() {
  const {
    resistors,
    batteries,
    connectionKind,
    addResistor,
    removeResistor,
    updateResistor,
    addBattery,
    removeBattery,
    updateBattery,
    setConnectionKind,
    reset,
  } = useSandboxStore();

  const [solved, setSolved] = useState(false);
  const [result, setResult] = useState<SolverResult | null>(null);

  const circuit = useMemo(
    () => buildCircuit({ resistors, batteries, connectionKind }),
    [resistors, batteries, connectionKind],
  );

  const handleSolve = () => {
    if (!circuit) return;
    const r = solveCircuit(circuit);
    setResult(r);
    setSolved(true);
  };

  const handleReset = () => {
    reset();
    setSolved(false);
    setResult(null);
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          الجزء ٤: تمارين حرة
        </h2>
        <p className="text-slate-600">
          ابنِ دائرتك الخاصة! أضف مقاومات وبطاريات، اختر توالي أو توازي، ثم احل
          لترى جميع الجهود والتيارات.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Controls panel */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
          {/* Connection type */}
          <Panel title="نوع التوصيل">
            <div className="flex gap-2">
              <Button
                variant={connectionKind === "series" ? "primary" : "secondary"}
                onClick={() => {
                  setConnectionKind("series");
                  setSolved(false);
                }}
              >
                توالي
              </Button>
              <Button
                variant={
                  connectionKind === "parallel" ? "primary" : "secondary"
                }
                onClick={() => {
                  setConnectionKind("parallel");
                  setSolved(false);
                }}
              >
                توازي
              </Button>
            </div>
          </Panel>

          {/* Batteries */}
          <Panel title="البطاريات (على التوالي)">
            <div className="flex flex-col gap-3">
              {batteries.map((b, i) => (
                <div key={b.id} className="flex items-center gap-2">
                  <Slider
                    label={`بطارية ${i + 1}`}
                    value={b.emf}
                    min={1}
                    max={24}
                    step={0.5}
                    unit=" فولت"
                    onChange={(v) => {
                      updateBattery(b.id, v);
                      setSolved(false);
                    }}
                  />
                  {batteries.length > 1 && (
                    <button
                      onClick={() => {
                        removeBattery(b.id);
                        setSolved(false);
                      }}
                      className="text-red-500 hover:text-red-700 text-lg cursor-pointer"
                      title="حذف البطارية"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <Button
                variant="secondary"
                onClick={() => {
                  addBattery(9);
                  setSolved(false);
                }}
                className="text-sm"
              >
                + إضافة بطارية
              </Button>
            </div>
          </Panel>

          {/* Resistors */}
          <Panel title="المقاومات">
            <div className="flex flex-col gap-3">
              {resistors.map((r, i) => (
                <div key={r.id} className="flex items-center gap-2">
                  <Slider
                    label={`م${i + 1}`}
                    value={r.resistance}
                    min={1}
                    max={100}
                    step={1}
                    unit=" أوم"
                    onChange={(v) => {
                      updateResistor(r.id, v);
                      setSolved(false);
                    }}
                  />
                  {resistors.length > 1 && (
                    <button
                      onClick={() => {
                        removeResistor(r.id);
                        setSolved(false);
                      }}
                      className="text-red-500 hover:text-red-700 text-lg cursor-pointer"
                      title="حذف المقاومة"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <Button
                variant="secondary"
                onClick={() => {
                  addResistor(10);
                  setSolved(false);
                }}
                className="text-sm"
              >
                + إضافة مقاومة
              </Button>
            </div>
          </Panel>

          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="success" onClick={handleSolve} disabled={!circuit}>
              حل الدائرة
            </Button>
            <Button variant="danger" onClick={handleReset}>
              إعادة ضبط
            </Button>
          </div>
        </div>

        {/* Circuit visualization */}
        <div className="flex-1 flex flex-col gap-6">
          {circuit && (
            <Panel title="مخطط الدائرة">
              <CircuitCanvas
                circuit={circuit}
                solverResult={solved ? (result ?? undefined) : undefined}
                showValues={solved}
                showCurrent={solved}
              />
            </Panel>
          )}

          {/* Results */}
          {solved && result && (
            <Panel title="النتائج">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <p className="text-xs text-purple-600 font-medium">
                    القوة الدافعة الكلية
                  </p>
                  <p className="text-lg font-bold font-mono text-purple-900">
                    {parseFloat(result.totalEmf.toFixed(2))} فولت
                  </p>
                </div>
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-xs text-amber-600 font-medium">
                    م المكافئة
                  </p>
                  <p className="text-lg font-bold font-mono text-amber-900">
                    {parseFloat(result.equivalentResistance.toFixed(4))} أوم
                  </p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-xs text-blue-600 font-medium">
                    التيار الكلي
                  </p>
                  <p className="text-lg font-bold font-mono text-blue-900">
                    {parseFloat(result.totalCurrent.toFixed(4))} أمبير
                  </p>
                </div>
                <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-xs text-red-600 font-medium">
                    الجهد الطرفي
                  </p>
                  <p className="text-lg font-bold font-mono text-red-900">
                    {parseFloat(result.terminalVoltage.toFixed(2))} فولت
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <h4 className="text-sm font-medium text-slate-600 mb-2">
                  تفاصيل العناصر
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-right py-2 px-3 text-slate-600">
                          العنصر
                        </th>
                        <th className="text-left py-2 px-3 text-red-600">
                          الجهد (فولت)
                        </th>
                        <th className="text-left py-2 px-3 text-blue-600">
                          التيار (أمبير)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.components.map((c) => (
                        <tr
                          key={c.componentId}
                          className="border-b border-slate-100"
                        >
                          <td className="py-2 px-3 font-mono text-slate-800">
                            {c.componentId}
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-red-700">
                            {parseFloat(c.voltage.toFixed(4))}
                          </td>
                          <td className="py-2 px-3 text-right font-mono text-blue-700">
                            {parseFloat(c.current.toFixed(4))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

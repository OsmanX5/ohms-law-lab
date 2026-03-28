import { useState } from "react";
import Button from "./Button";

interface Props {
  correctAnswer: number;
  unit: string;
  tolerance?: number;
  hint?: string;
  onResult?: (correct: boolean) => void;
}

export default function AnswerInput({
  correctAnswer,
  unit,
  tolerance = 0.05,
  hint,
  onResult,
}: Props) {
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const handleCheck = () => {
    const parsed = parseFloat(input);
    if (isNaN(parsed)) return;

    const isCorrect =
      Math.abs(parsed - correctAnswer) <=
      Math.max(tolerance, Math.abs(correctAnswer) * tolerance);

    setFeedback(isCorrect ? "correct" : "wrong");
    setAttempts((a) => a + 1);
    onResult?.(isCorrect);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleCheck();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setFeedback(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder="إجابتك"
          step="any"
          className={`w-36 px-3 py-2 border rounded-lg font-mono text-lg outline-none transition-colors
            ${feedback === "correct" ? "border-emerald-500 bg-emerald-50" : ""}
            ${feedback === "wrong" ? "border-red-500 bg-red-50" : ""}
            ${feedback === null ? "border-slate-300 focus:border-blue-500" : ""}
          `}
        />
        <span className="text-slate-600 font-mono">{unit}</span>
        <Button onClick={handleCheck} disabled={!input}>
          تحقق
        </Button>
      </div>

      {feedback === "correct" && (
        <p className="text-emerald-600 font-medium">
          صحيح! الإجابة هي {correctAnswer} {unit}
        </p>
      )}
      {feedback === "wrong" && (
        <div>
          <p className="text-red-600 font-medium">ليست صحيحة. حاول مرة أخرى!</p>
          {attempts >= 2 && (
            <p className="text-sm text-slate-500 mt-1">
              الإجابة الصحيحة هي {parseFloat(correctAnswer.toFixed(4))} {unit}
            </p>
          )}
        </div>
      )}

      {hint && (
        <div>
          {!showHint ? (
            <button
              onClick={() => setShowHint(true)}
              className="text-sm text-blue-600 hover:underline cursor-pointer"
            >
              إظهار تلميح
            </button>
          ) : (
            <p className="text-sm text-blue-700 bg-blue-50 px-3 py-2 rounded-lg">
              💡 {hint}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

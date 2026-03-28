import { Routes, Route } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import Part1OhmsLaw from "./pages/Part1OhmsLaw";
import Part2SeriesReduction from "./pages/Part2SeriesReduction";
import Part2ParallelReduction from "./pages/Part2ParallelReduction";
import Part3CurrentCalc from "./pages/Part3CurrentCalc";
import Part4OpenPractice from "./pages/Part4OpenPractice";
import Part5InternalResistance from "./pages/Part5InternalResistance";

function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Part1OhmsLaw />} />
        <Route path="/series" element={<Part2SeriesReduction />} />
        <Route path="/parallel" element={<Part2ParallelReduction />} />
        <Route path="/current-calc" element={<Part3CurrentCalc />} />
        <Route path="/practice" element={<Part4OpenPractice />} />
        <Route
          path="/internal-resistance"
          element={<Part5InternalResistance />}
        />
      </Routes>
    </AppLayout>
  );
}

export default App;

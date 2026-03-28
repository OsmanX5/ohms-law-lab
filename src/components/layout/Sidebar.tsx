import { NavLink } from "react-router-dom";

const lessons = [
  { path: "/", label: "الجزء ١: أساسيات قانون أوم" },
  { path: "/series", label: "الجزء ٢أ: التوصيل على التوالي" },
  { path: "/parallel", label: "الجزء ٢ب: التوصيل على التوازي" },
  { path: "/current-calc", label: "الجزء ٣: حساب التيار" },
  { path: "/practice", label: "الجزء ٤: تمارين حرة" },
  { path: "/internal-resistance", label: "الجزء ٥: المقاومة الداخلية" },
];

export default function Sidebar() {
  return (
    <aside className="w-72 bg-slate-900 text-white min-h-screen p-6 flex flex-col gap-2">
      <h1 className="text-xl font-bold mb-6 tracking-tight">
        ⚡ معمل قانون أوم
      </h1>

      <nav className="flex flex-col gap-1">
        {lessons.map((lesson) => (
          <NavLink
            key={lesson.path}
            to={lesson.path}
            end
            className={({ isActive }) =>
              `px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            {lesson.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto text-xs text-slate-500 pt-8">
        محاكي تفاعلي لقانون أوم
      </div>
    </aside>
  );
}

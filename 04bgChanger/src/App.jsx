// ============================================================================
// 04 - BACKGROUND CHANGER
// ============================================================================
// one piece of state (color) and one inline style. this is the smallest
// useful react app: event -> setState -> re-render -> new style.
//
// style={{ backgroundColor: color }} is a plain object, not a css string.
// ============================================================================

import { useState } from "react";
import "./App.css";

const COLORS = [
  { name: "olive", text: "text-white" },
  { name: "orange", text: "text-white" },
  { name: "purple", text: "text-white" },
  { name: "green", text: "text-white" },
  { name: "yellow", text: "text-black" },
  { name: "cyan", text: "text-black" },
  { name: "blueviolet", text: "text-white" },
  { name: "oldlace", text: "text-black" },
];

function App() {
  const [color, setColor] = useState("olive");

  return (
    <div
      className="w-full h-screen duration-200"
      style={{ backgroundColor: color }}
    >
      <div className="fixed flex flex-wrap justify-center bottom-12 inset-x-0 px-2">
        <div className="flex flex-wrap justify-center gap-3 shadow-lg bg-white px-3 py-2 rounded-xl">
          {COLORS.map((option) => (
            <button
              key={option.name}
              onClick={() => setColor(option.name)}
              className={`outline-none px-4 py-1 rounded-full shadow-lg ${option.text}`}
              style={{ backgroundColor: option.name }}
            >
              {option.name}
            </button>
          ))}

          <button
            onClick={() => setColor("olive")}
            className="outline-none px-4 py-1 rounded-full text-white shadow-lg bg-gray-700"
          >
            reset
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;

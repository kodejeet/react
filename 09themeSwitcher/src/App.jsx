// ============================================================================
// 09 - THEME SWITCHER
// ============================================================================
// the theme is one string: "light" or "dark".
// the class goes on <html>, not <body>, because tailwind's dark variant and
// the page background both live there.
//
// extras the original version missed:
//   - remember the choice in localStorage
//   - start from the os preference on the first visit
//   - clean up the previous class instead of piling classes up
// ============================================================================

import { useEffect, useState } from "react";
import { ThemeProvider } from "./contexts/theme.js";
import ThemeBtn from "./components/ThemeBtn.jsx";
import Card from "./components/Card.jsx";

const STORAGE_KEY = "theme";

function getInitialTheme() {
  if (typeof window === "undefined") return "light";

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function App() {
  const [themeMode, setThemeMode] = useState(getInitialTheme);

  const lightTheme = () => setThemeMode("light");
  const darkTheme = () => setThemeMode("dark");

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(themeMode);
    window.localStorage.setItem(STORAGE_KEY, themeMode);
  }, [themeMode]);

  return (
    <ThemeProvider value={{ themeMode, lightTheme, darkTheme }}>
      <div className="flex flex-wrap min-h-screen items-center">
        <div className="w-full">
          <div className="w-full max-w-sm mx-auto flex justify-end mb-4">
            <ThemeBtn />
          </div>
          <div className="w-full max-w-sm mx-auto">
            <Card />
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;

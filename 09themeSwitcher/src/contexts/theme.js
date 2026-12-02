// ============================================================================
// 09 - THEME CONTEXT
// ============================================================================
// the context is the contract: a mode and two functions. the default value
// keeps consumers safe if they are rendered outside the provider.
// ============================================================================

import { createContext, useContext } from "react";

export const ThemeContext = createContext({
  themeMode: "light",
  lightTheme: () => {},
  darkTheme: () => {},
});

export const ThemeProvider = ThemeContext.Provider;

export default function useTheme() {
  return useContext(ThemeContext);
}

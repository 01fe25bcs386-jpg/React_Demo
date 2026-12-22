import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("techfest-theme") === "dark";
    } catch {
      return false;
    }
  });

  function toggleTheme() {
    setDark(prev => {
      const next = !prev;
      try {
        localStorage.setItem("techfest-theme", next ? "dark" : "light");
      } catch {
        // Ignore storage errors in restricted environments
      }
      return next;
    });
  }

  return (
    <ThemeContext.Provider value={{ dark, toggleTheme }}>
      <div className={dark ? "app dark" : "app"}>{children}</div>
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

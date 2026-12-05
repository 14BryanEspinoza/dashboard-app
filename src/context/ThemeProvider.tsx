import { useEffect, useRef, useState, type ReactNode } from "react";
import { ThemeContext, type Theme } from "./themeContext";

const THEME_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

const isTheme = (value: string | null | undefined): value is Theme =>
  value === "light" || value === "dark";

const readStoredTheme = (): Theme | null => {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
};

const systemTheme = (): Theme => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }

  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
};

const initialTheme = (): Theme => {
  const attribute = document.documentElement.dataset.theme;

  if (isTheme(attribute)) return attribute;

  return readStoredTheme() ?? systemTheme();
};

const persistTheme = (theme: Theme): void => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Blocked storage must not crash the provider; the DOM attribute still updates.
  }
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const hasChosenRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;

    const query = window.matchMedia(DARK_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      if (hasChosenRef.current || readStoredTheme() !== null) return;

      setTheme(event.matches ? "dark" : "light");
    };

    query.addEventListener("change", handleChange);

    return () => query.removeEventListener("change", handleChange);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";

    hasChosenRef.current = true;
    setTheme(next);
    persistTheme(next);
  };

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
};

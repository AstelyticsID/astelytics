import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEFAULT_THEME, THEME_STORAGE_KEY, storedTheme, type Theme } from "@/lib/theme";

const ThemeContext = createContext<{ theme: Theme; setTheme: (theme: Theme) => void } | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // SSR and the first hydration render are always dark; storage is read only after mount.
  const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const apply = useCallback((value: Theme) => {
    document.documentElement.classList.toggle("dark", value === "dark");
    document.documentElement.classList.toggle("light", value === "light");
    document.documentElement.dataset["theme"] = value;
    setThemeState(value);
  }, []);
  useEffect(() => {
    try { apply(storedTheme(window.localStorage.getItem(THEME_STORAGE_KEY))); }
    catch { apply(DEFAULT_THEME); }
    const sync = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) apply(storedTheme(event.newValue));
    };
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("storage", sync);
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
      document.documentElement.classList.remove("theme-transition");
    };
  }, [apply]);
  const setTheme = useCallback((value: Theme) => {
    document.documentElement.classList.add("theme-transition");
    apply(value);
    try { window.localStorage.setItem(THEME_STORAGE_KEY, value); } catch { /* Session switching still works with restricted storage. */ }
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    transitionTimer.current = setTimeout(() => document.documentElement.classList.remove("theme-transition"), 300);
  }, [apply]);
  const context = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
  return <ThemeContext.Provider value={context}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
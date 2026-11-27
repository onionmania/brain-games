import { jsx } from "../../vendor/react.js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "../../vendor/react.js";
const KEY = "brain-hub-theme";
const ThemeContext = createContext(null);
function saveTheme(theme) {
  try {
    window.localStorage.setItem(KEY, theme);
  } catch {
  }
}
function applyThemeClass(theme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("light", theme === "light");
  root.classList.toggle("dark", theme === "dark");
}
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("light");
  useEffect(() => {
    if (typeof window === "undefined") return;
    let saved = null;
    try {
      saved = window.localStorage.getItem(KEY);
    } catch {
    }
    if (saved === "light" || saved === "dark") {
      setThemeState(saved);
      applyThemeClass(saved);
    } else {
      applyThemeClass("light");
    }
  }, []);
  const setTheme = useCallback((t) => {
    setThemeState(t);
    applyThemeClass(t);
    saveTheme(t);
  }, []);
  const toggle = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      applyThemeClass(next);
      saveTheme(next);
      return next;
    });
  }, []);
  const value = useMemo(() => ({ theme, setTheme, toggle }), [theme, setTheme, toggle]);
  return /* @__PURE__ */ jsx(ThemeContext.Provider, { value, children });
}
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (ctx) return ctx;
  return { theme: "dark", setTheme: () => {
  }, toggle: () => {
  } };
}

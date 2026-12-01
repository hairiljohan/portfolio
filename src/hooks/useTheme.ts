import { useEffect, useState } from "react";
import { isDarkTheme, THEME_STORAGE_KEY, toThemeMode, type ThemeMode } from "../theme";
export type { ThemeMode } from "../theme";
function readTheme(): ThemeMode {
  try {
    return toThemeMode(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}
function applyTheme(mode: ThemeMode) {
  const dark = isDarkTheme(mode, matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}
export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(readTheme);
  useEffect(() => {
    applyTheme(mode);
    const media = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme(mode);
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) setMode(readTheme());
    };
    media.addEventListener("change", onChange);
    window.addEventListener("storage", onStorage);
    return () => {
      media.removeEventListener("change", onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, [mode]);
  return [
    mode,
    (next: ThemeMode) => {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        /* Theme still works when storage is unavailable. */
      }
      applyTheme(next);
      setMode(next);
    },
  ] as const;
}

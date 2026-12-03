// The single theme rule. public/theme-init.js must run as a dependency-free
// script before first paint, so it repeats this rule; tests/theme-init.test.mjs
// checks the two agree for every stored value and system preference.
export type ThemeMode = "light" | "dark" | "system";
export const THEME_STORAGE_KEY = "theme";

/** Unknown or missing stored values follow the system, like "system". */
export function toThemeMode(stored: string | null | undefined): ThemeMode {
  return stored === "light" || stored === "dark" ? stored : "system";
}

export function isDarkTheme(mode: ThemeMode, systemDark: boolean): boolean {
  return mode === "dark" || (mode === "system" && systemDark);
}

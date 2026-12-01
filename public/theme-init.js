(() => {
  let stored;
  try {
    stored = localStorage.getItem("theme");
  } catch {
    /* Use system preference when storage is unavailable. */
  }
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  // Mirrors src/theme.ts: anything other than "light"/"dark" follows the system.
  const isSystem = stored !== "light" && stored !== "dark";
  const isDark = stored === "dark" || (isSystem && prefersDark);
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", isDark);
  }
})();

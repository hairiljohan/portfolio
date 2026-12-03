import { useSyncExternalStore } from "react";

// One MutationObserver for the whole page, shared by every subscriber
// (each theme-aware image used to create its own).
const listeners = new Set<() => void>();
let observer: MutationObserver | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!observer) {
    observer = new MutationObserver(() => listeners.forEach((notify) => notify()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      observer?.disconnect();
      observer = null;
    }
  };
}

const getSnapshot = () => document.documentElement.classList.contains("dark");

/** Follows the rendered site theme, including explicit overrides of the OS theme. */
export function useDarkClass() {
  return useSyncExternalStore(subscribe, getSnapshot);
}

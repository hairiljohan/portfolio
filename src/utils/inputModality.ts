// Records whether the last interaction was keyboard or pointer on <html>, as
// data-input="keyboard" | "pointer". WebKit doesn't match :focus-visible on a
// radio moved with the arrow keys, so CSS uses this to show focus rings there.
export function trackInputModality(root = document.documentElement) {
  const set = (mode: "keyboard" | "pointer") => {
    if (root.dataset.input !== mode) root.dataset.input = mode;
  };
  addEventListener("keydown", (event) => {
    if (!event.metaKey && !event.ctrlKey && !event.altKey) set("keyboard");
  }, true);
  addEventListener("pointerdown", () => set("pointer"), true);
}

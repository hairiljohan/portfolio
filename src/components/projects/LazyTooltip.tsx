import { useEffect, useRef, useState } from "react";
import type { ComponentType, ReactElement, ReactNode } from "react";
import type { TooltipProps } from "../arc/tooltip/tooltip";

// The Arc tooltip (Radix + floating-ui, ~20 KB gzip) isn't needed for first
// paint, and phones never hover. Render the plain control first and wrap it
// in the real tooltip once the page has loaded and the browser is idle
// (PERF-10). A hover in that first moment gets no tooltip.
let tooltipModule: Promise<ComponentType<TooltipProps>> | undefined;
const loadTooltip = () => (tooltipModule ??= import("../arc/tooltip/tooltip").then((module) => module.Tooltip));

export default function LazyTooltip({ content, children }: { content: ReactNode; children: ReactElement }) {
  const [Tooltip, setTooltip] = useState<ComponentType<TooltipProps> | null>(null);
  const slot = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let cancelled = false;
    const swap = (Loaded: ComponentType<TooltipProps>) => {
      if (cancelled) return;
      const node = slot.current;
      // Wrapping remounts the control, which would drop keyboard focus, so
      // wait until focus has left it.
      if (node?.contains(document.activeElement)) {
        node.addEventListener("focusout", () => swap(Loaded), { once: true });
        return;
      }
      setTooltip(() => Loaded);
    };
    const start = () => {
      const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1));
      idle(() => void loadTooltip().then(swap));
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
    };
  }, []);

  return (
    <span ref={slot} style={{ display: "contents" }} data-tooltip-ready={Tooltip ? "" : undefined}>
      {Tooltip ? <Tooltip content={content}>{children}</Tooltip> : children}
    </span>
  );
}

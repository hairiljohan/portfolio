import { StrictMode, type ReactNode } from "react";
import ReactDOM from "react-dom/client";
import { LazyMotion } from "motion/react";
import { trackInputModality } from "./utils/inputModality";

// Page components stay in their own entry files so Vite can split their code.
// Titles, descriptions and Open Graph/Twitter tags live in each entry's HTML
// <head>, the only place crawlers and link unfurlers read them.
const loadMotionFeatures = () => import("./motion-features").then((module) => module.default);
// Analytics and Speed Insights wait for the load event, in their own chunk.
const startAnalytics = () => void import("./analytics").then((module) => module.startAnalytics());

export function mountPage(page: ReactNode) {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Could not find root element to mount to");
  }

  trackInputModality();
  if (document.readyState === "complete") startAnalytics();
  else window.addEventListener("load", startAnalytics, { once: true });
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      {/* Components use the slim `m` API; animation features load in their own
          chunk after first paint. `strict` stops a full `motion` import from
          sneaking back into the shared bundle. */}
      <LazyMotion features={loadMotionFeatures} strict>
        {page}
      </LazyMotion>
    </StrictMode>,
  );
}

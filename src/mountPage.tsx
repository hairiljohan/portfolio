import { StrictMode, type ReactNode } from "react";
import ReactDOM from "react-dom/client";
import { LazyMotion } from "motion/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";
import { trackInputModality } from "./utils/inputModality";

// Page components stay in their own entry files so Vite can split their code.
// Titles, descriptions and Open Graph/Twitter tags live in each entry's HTML
// <head>, the only place crawlers and link unfurlers read them.
const loadMotionFeatures = () => import("./motion-features").then((module) => module.default);

export function mountPage(page: ReactNode) {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Could not find root element to mount to");
  }

  trackInputModality();
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      {/* Components use the slim `m` API; animation features load in their own
          chunk after first paint. `strict` stops a full `motion` import from
          sneaking back into the shared bundle. */}
      <LazyMotion features={loadMotionFeatures} strict>
        {page}
      </LazyMotion>
      <SpeedInsights />
      <Analytics />
    </StrictMode>,
  );
}

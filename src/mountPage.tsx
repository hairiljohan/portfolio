import { StrictMode, type ReactNode } from "react";
import ReactDOM from "react-dom/client";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";

// Page components stay in their own entry files so Vite can split their code.
// Titles, descriptions and Open Graph/Twitter tags live in each entry's HTML
// <head>, the only place crawlers and link unfurlers read them.
export function mountPage(page: ReactNode) {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    throw new Error("Could not find root element to mount to");
  }

  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      {page}
      <SpeedInsights />
      <Analytics />
    </StrictMode>,
  );
}

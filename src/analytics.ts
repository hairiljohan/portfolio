// Vercel Web Analytics and Speed Insights. mountPage loads this module after
// the page's load event, so neither sits in the shared chunk (PERF-17). Their
// beacon scripts were injected after load before this change too.
import { inject } from "@vercel/analytics";
import { injectSpeedInsights } from "@vercel/speed-insights";

export function startAnalytics() {
  inject({ framework: "react" });
  injectSpeedInsights({ framework: "react" });
}

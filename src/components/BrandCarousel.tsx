import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { Button } from "./arc/button/button";
import styles from "./BrandCarousel.module.css";

// GitHub's lockup comes from brand.github.com/foundations/logo. The colour
// artwork for Microsoft and Amazon comes from their own site header and press
// centre respectively. Amazon's reverse lockup is from the About Amazon footer.
// Codex and Claude Code use the icons from their publishers' VS Code listings
// (openai.chatgpt and anthropic.claude-code).
const brands = [
  { name: "Codex", file: "codex.png", width: 40, darkMask: true },
  { name: "IKEA", file: "ikea.svg", width: 92 },
  { name: "Claude Code", file: "claude-code.png", width: 40 },
  { name: "GitHub", file: "github.svg", width: 128, mono: true },
  { name: "Vercel", file: "vercel.svg", width: 122, mono: true },
  { name: "Figma", file: "figma.svg", width: 26 },
  { name: "Microsoft", file: "microsoft.png", width: 130 },
  { name: "Apple", file: "apple.svg", width: 29, mono: true },
  { name: "Coca-Cola", file: "coca-cola.svg", width: 109 },
  { name: "Logitech", file: "logitech.svg", width: 110 },
  { name: "Amazon", file: "amazon.png", width: 104, darkFile: "amazon-dark.svg" },
];

export default function BrandCarousel() {
  const [paused, setPaused] = useState(false);
  // Reduced motion turns the strip into a static, scrollable row; keyboard
  // users need a tab stop to scroll it. Otherwise the pause button is the
  // control, and the strip itself needs no focus.
  const reduceMotion = useReducedMotion();
  return (
    <section className={`container ${styles.carousel}`} aria-labelledby="brands-title">
      <div className={styles.header}>
        <h2 className={styles.heading} id="brands-title">
          <span>An <em>avid</em> user of <strong className={styles.emphasis}>products</strong> made by</span>
        </h2>
        {!reduceMotion && (
          <div className="arc-controls">
            <Button type="button" variant="ghost" size="sm" className={styles.toggle}
              aria-label={paused ? "Play logo animation" : "Pause logo animation"} aria-pressed={paused}
              onClick={() => setPaused((value) => !value)}>
              {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
            </Button>
          </div>
        )}
      </div>
      <div className={styles.viewport} tabIndex={reduceMotion ? 0 : undefined} role="group" aria-label="Brand logos">
        <div className={styles.track} data-paused={paused || undefined}>
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} role="list" aria-hidden={duplicate || undefined}>
              {brands.map(({ name, file, width, mono, darkFile, darkMask }) => (
                <li key={name}>
                  <img
                    src={`/brands/${file}`}
                    alt={name}
                    width={width}
                    className={mono ? styles.monochrome : darkMask ? styles.codex : darkFile ? styles.lightOnly : undefined}
                    // The theme-only pair is hidden with display: none in the
                    // other theme; lazy images that aren't rendered never
                    // download (PERF-15).
                    loading={darkFile ? "lazy" : undefined}
                  />
                  {darkFile && (
                    <img className={styles.darkOnly} src={`/brands/${darkFile}`} alt={name} width={width} loading="lazy" />
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

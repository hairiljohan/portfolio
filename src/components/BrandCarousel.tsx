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
  return (
    <section className={`container ${styles.carousel}`} aria-labelledby="brands-title" aria-roledescription="carousel">
      <h2 className={styles.heading} id="brands-title">
        <span>An <em>avid</em> user of <u>products</u> made by</span>
      </h2>
      <div className={styles.viewport} tabIndex={0} role="group" aria-label="Brand logos">
        <div className={styles.track}>
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} role="list" aria-hidden={duplicate || undefined}>
              {brands.map(({ name, file, width, mono, darkFile, darkMask }) => (
                <li key={name}>
                  <img
                    src={`/brands/${file}`}
                    alt={name}
                    width={width}
                    className={mono ? styles.monochrome : darkMask ? styles.codex : darkFile ? styles.lightOnly : undefined}
                  />
                  {darkFile && (
                    <img className={styles.darkOnly} src={`/brands/${darkFile}`} alt={name} width={width} />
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

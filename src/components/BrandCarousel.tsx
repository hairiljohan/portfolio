import styles from "./BrandCarousel.module.css";

// GitHub's lockup comes from brand.github.com/foundations/logo. The colour
// artwork for Microsoft and Amazon comes from their own site header and press
// centre respectively. Amazon's reverse lockup is from the About Amazon footer.
const brands = [
  { name: "OpenAI", file: "openai.svg", width: 117, mono: true },
  { name: "Anthropic", file: "anthropic.svg", width: 149, mono: true },
  { name: "GitHub", file: "github.svg", width: 128, mono: true },
  { name: "Vercel", file: "vercel.svg", width: 122, mono: true },
  { name: "Microsoft", file: "microsoft.png", width: 130 },
  { name: "Apple", file: "apple.svg", width: 29, mono: true },
  { name: "Logitech", file: "logitech.svg", width: 110 },
  { name: "Amazon", file: "amazon.png", width: 104, darkFile: "amazon-dark.svg" },
  { name: "Coca-Cola", file: "coca-cola.svg", width: 109 },
  { name: "IKEA", file: "ikea.svg", width: 92 },
];

export default function BrandCarousel() {
  return (
    <section className={`container ${styles.carousel}`} aria-labelledby="brands-title" aria-roledescription="carousel">
      <h2 className={styles.heading} id="brands-title">
        <span>An <em>avid</em> user of</span>
      </h2>
      <div className={styles.viewport} tabIndex={0} role="group" aria-label="Brand logos">
        <div className={styles.track}>
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} role="list" aria-hidden={duplicate || undefined}>
              {brands.map(({ name, file, width, mono, darkFile }) => (
                <li key={name}>
                  <img
                    src={`/brands/${file}`}
                    alt={name}
                    width={width}
                    className={mono ? styles.monochrome : darkFile ? styles.lightOnly : undefined}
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

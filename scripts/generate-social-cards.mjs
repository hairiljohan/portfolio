// Run from the repository root: node scripts/generate-social-cards.mjs
// Renders a 1200x630 link-preview card per project to public/social/<id>.jpg
// from the project's pixel-art cover (or screenshot) and title. The home page
// keeps its own social-card-light.jpg.
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { PROJECTS } from "../src/data/projects.ts";

const font = (weight) =>
  readFileSync(`node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff2`).toString("base64");
const dataUrl = (path) => `data:image/webp;base64,${readFileSync(`public${path}`).toString("base64")}`;

mkdirSync("public/social", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

for (const project of PROJECTS) {
  const art = project.cover ?? project.image;
  const pixel = Boolean(project.cover);
  await page.setContent(`<!doctype html><html><head><style>
    @font-face { font-family: Inter; font-weight: 400; src: url(data:font/woff2;base64,${font(400)}) format("woff2"); }
    @font-face { font-family: Inter; font-weight: 500; src: url(data:font/woff2;base64,${font(500)}) format("woff2"); }
    * { margin: 0; box-sizing: border-box; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #202822; color: #f1f2ef; font-family: Inter, sans-serif; position: relative; }
    .art { position: absolute; inset: 0 0 0 auto; width: ${pixel ? 760 : 720}px; display: grid; place-items: center; }
    .art img { ${pixel ? "width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated;" : "width: 88%; border-radius: 10px; box-shadow: 0 24px 60px -24px rgb(0 0 0 / 70%);"} }
    .fade { position: absolute; inset: 0 auto 0 0; width: 600px; background: linear-gradient(90deg, #202822 62%, rgb(32 40 34 / 0%)); }
    .copy { position: absolute; left: 72px; top: 0; bottom: 0; width: 360px; display: flex; flex-direction: column; justify-content: center; gap: 20px; }
    .category { color: #a5aaa5; font-size: 26px; }
    h1 { font-size: 64px; font-weight: 500; letter-spacing: -0.045em; line-height: 1.02; }
    .by { position: absolute; left: 72px; bottom: 56px; color: #a5aaa5; font-size: 24px; }
  </style></head><body>
    <div class="art"><img src="${dataUrl(art.src)}" alt=""></div>
    <div class="fade"></div>
    <div class="copy"><p class="category">${project.category}</p><h1>${project.title}</h1></div>
    <p class="by">Hairil Johan</p>
  </body></html>`);
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((img) => img.decode())]));
  await page.screenshot({ path: `public/social/${project.id}.jpg`, type: "jpeg", quality: 82 });
  console.log(`public/social/${project.id}.jpg`);
}
await browser.close();

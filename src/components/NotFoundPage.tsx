import { ArrowLeft, ArrowRight } from "lucide-react";
import Header from "./layout/Header";
import Footer from "./layout/Footer";
import styles from "./NotFoundPage.module.css";

// Served by Vercel for unknown URLs (dist/404.html), so visitors who follow
// an old or mistyped link still get the site's navigation and a way back.
export default function NotFoundPage() {
  return (
    <>
      <Header />
      <main id="main" className={`container ${styles.page}`}>
        <div id="hero">
          <p className={styles.code}>404</p>
          <h1>This page doesn’t exist.</h1>
          <p className={styles.lead}>
            The link may be old or mistyped. Everything on the site is one step
            away from here.
          </p>
          <div className={styles.links}>
            <a className="action-link" href="/">
              <ArrowLeft aria-hidden="true" />
              Go to the home page
            </a>
            <a className="text-link" href="/#showcase">
              See all projects
              <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

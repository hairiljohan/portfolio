import { PROJECTS } from "../../data/projects";
import ProjectImage from "./ProjectImage";
import styles from "./FeaturedWork.module.css";

// Phones only (hidden above the 700px breakpoint, which also removes it from
// the accessibility tree): the full showcase sits several screens down on a
// phone, so offer direct links to a few projects right after the hero.
const featured = PROJECTS.filter((project) => project.cover).slice(0, 3);

export default function FeaturedWork() {
  return (
    <section className={`container ${styles.featured}`} aria-labelledby="featured-work-title">
      <div className={styles.heading}>
        <h2 id="featured-work-title">Featured work</h2>
        <a className="text-link" href="#showcase">All projects</a>
      </div>
      <ul className={styles.list}>
        {featured.map((project) => (
          <li key={project.id}>
            <a href={project.link} className={styles.card}>
              <span className={styles.media}>
                <ProjectImage image={project.cover!} alt="" sizes="30vw" loading="lazy" />
              </span>
              <span className={styles.title}>{project.title}</span>
              <span className={styles.category}>{project.category}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

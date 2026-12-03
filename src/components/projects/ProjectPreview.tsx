import { ArrowRight } from "lucide-react";
import type { Project } from "../../types";
import styles from "./ProjectPreview.module.css";
import ProjectImage from "./ProjectImage";
export default function ProjectPreview({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  // The first project is featured; every other preview is a carousel card.
  const featured = index === 0;
  return (
    <article
      className={`${styles.preview} ${featured ? styles.featured : styles.card} ${project.cover ? styles.pixelCover : ""}`}
      data-project={project.id}
    >
      <a
        className={styles.media}
        href={project.link}
        tabIndex={-1}
        aria-hidden="true"
      >
        <ProjectImage
          image={project.cover ?? project.image}
          alt=""
          // On phones the featured image is limited by its 16:9 frame's
          // height, not its width: (frame width × 9/16 − 2 × padding) × 1.6,
          // where the padding is max(1.25rem, 4vw) (PERF-16).
          sizes={featured
            ? "(max-width: 500px) calc((100vw - 2.5rem) * 0.9 - 4rem), (max-width: 700px) calc((100vw - 2.5rem) * 0.9 - 12.8vw), min(72rem, 100vw - 6rem)"
            : "(max-width: 700px) 88vw, min(35rem, 50vw)"}
          loading={featured ? "eager" : "lazy"}
          fetchPriority={featured ? "high" : "auto"}
          decoding="async"
        />
        {project.cover && <span className={styles.signal} aria-hidden="true" />}
      </a>
      <div className={styles.copy}>
        <p className={styles.category}>{project.category}</p>
        <h3>{project.title}</h3>
        <p className={styles.description}>{project.description}</p>
        <ul className={`tag-list ${styles.tags}`} aria-label="Technologies">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <a className="text-link" href={project.link}>
          View {project.title}
          <ArrowRight aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

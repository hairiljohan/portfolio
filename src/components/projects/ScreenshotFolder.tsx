import { useState } from "react";
import { ProjectFolder } from "../beui/project-folder";
import type { ProjectImage } from "../../types";
import styles from "./ScreenshotFolder.module.css";
import ProjectImageView from "./ProjectImage";

export default function ScreenshotFolder({
  title,
  images,
  stacked = false,
}: {
  title: string;
  images: ProjectImage[];
  stacked?: boolean;
}) {
  // Closed, the previews are ~90px thumbnails, so ask for the smallest width
  // variant; the gallery remounts them at full size when it opens (PERF-08).
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={styles.collection}>
      <ProjectFolder
        title={title}
        stacked={stacked}
        expanded={expanded}
        onExpandedChange={setExpanded}
        description="Open gallery"
        itemLabel="image"
        // No aria-label: the previews are aria-hidden, so the accessible name
        // is exactly the visible "Title · N images · Open gallery" text, which
        // voice-control users can speak (WCAG 2.5.3).
        previews={images.map((image, index) => ({
          id: `${index}-${image.src}`,
          content: (
            <span className={styles.figure} role="figure">
              <ProjectImageView
                image={image}
                sizes={expanded ? "(max-width: 700px) 100vw, 60rem" : "96px"}
                loading="lazy"
                decoding="async"
              />
              <span className={styles.caption}>
                {image.caption ?? image.alt}
              </span>
            </span>
          ),
        }))}
      />
    </div>
  );
}

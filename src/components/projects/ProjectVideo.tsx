import styles from "./ProjectVideo.module.css";

// A click-to-play project demo with a poster and caption (REF-04). `spaced`
// adds the margin it needs when it stands in for the page's hero figure.
export default function ProjectVideo({
  src,
  poster,
  label,
  caption,
  spaced = false,
}: {
  src: string;
  poster: string;
  label: string;
  caption: string;
  spaced?: boolean;
}) {
  return (
    <figure className={`${styles.figure} ${spaced ? styles.spaced : ""}`}>
      <video className={styles.video} src={src} poster={poster} controls playsInline preload="metadata" aria-label={label} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

import { useSyncExternalStore, type CSSProperties, type ImgHTMLAttributes } from "react";
import type { ProjectImage as ProjectImageData } from "../../types";

// Follow the rendered site theme, including explicit overrides of the OS theme.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

export default function ProjectImage({
  image,
  style,
  ...props
}: { image: ProjectImageData } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height">) {
  const dark = useSyncExternalStore(subscribe, getSnapshot);
  const source = dark && image.dark ? image.dark : image;
  return (
    <img
      src={source.src}
      width={source.width}
      height={source.height}
      alt={image.alt}
      decoding="async"
      {...props}
      // Expose the intrinsic size so layouts that override width/height can
      // still reserve the box before the image loads (no layout shift).
      style={{
        "--img-ratio": `${source.width} / ${source.height}`,
        "--img-width": `${source.width}px`,
        aspectRatio: `${source.width} / ${source.height}`,
        ...style,
      } as CSSProperties}
    />
  );
}

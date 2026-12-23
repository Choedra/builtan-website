import type { CSSProperties } from "react";

type Props = {
  url: string;
  alt?: string;
  className?: string;
  sizes?: string;
  /** Load straight away (for the photo at the top of a page). */
  priority?: boolean;
  /** Cover the nearest positioned parent, like a banner background. */
  fill?: boolean;
};

const fillStyle: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

/** A plain img: photos now come from the dashboard, so their addresses aren't known at build time. */
export function SitePhoto({ url, alt = "", className, sizes, priority = false, fill = false }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      sizes={sizes}
      className={className}
      style={fill ? fillStyle : undefined}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}

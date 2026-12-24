import Image from "next/image";
import { localPhoto } from "@/content/photos";
import { optimizedPhotoHost } from "@/lib/photoHost";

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

const host = optimizedPhotoHost(process.env.NEXT_PUBLIC_BACKEND_URL);

// Next resizes photos from this site and from the backend's /files/ folder (see next.config.ts).
// Anything else, and a backend running on this computer, is shown as it is.
function canResize(url: string) {
  if (!host) return false;
  try {
    const u = new URL(url);
    return u.host === host && u.pathname.startsWith("/files/");
  } catch {
    return false;
  }
}

/**
 * A site photo whose address comes from the dashboard. The website's own photos keep their blur
 * preview and are resized for each screen; uploaded photos are resized once the backend is online.
 * The page CSS sets each photo's shape, so width and height below only give Next the proportions.
 */
export function SitePhoto({ url, alt = "", className, sizes, priority = false, fill = false }: Props) {
  const local = localPhoto(url);
  const common = {
    className,
    loading: priority ? ("eager" as const) : ("lazy" as const),
    fetchPriority: priority ? ("high" as const) : undefined,
  };

  if (local) {
    return fill ? (
      <Image src={local} alt={alt} fill sizes={sizes ?? "100vw"} placeholder="blur" {...common} />
    ) : (
      <Image src={local} alt={alt} sizes={sizes} placeholder="blur" {...common} />
    );
  }

  const unoptimized = !canResize(url);
  return fill ? (
    <Image src={url} alt={alt} fill sizes={sizes ?? "100vw"} unoptimized={unoptimized} {...common} />
  ) : (
    <Image src={url} alt={alt} width={1600} height={1200} sizes={sizes} unoptimized={unoptimized} {...common} />
  );
}

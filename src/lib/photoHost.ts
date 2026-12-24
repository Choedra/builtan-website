/*
 * The backend address whose uploaded photos Next may resize, shared by next.config.ts and SitePhoto.
 * A backend on this computer (localhost) is left out: Next won't fetch photos from a local address,
 * so while testing locally uploaded photos are shown at their original size.
 */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1", "0.0.0.0"]);

export function backendPhotoUrl(backendUrl: string | undefined): URL | null {
  if (!backendUrl) return null;
  try {
    const u = new URL(backendUrl);
    if (LOCAL_HOSTS.has(u.hostname) || u.hostname.endsWith(".localhost")) return null;
    return u;
  } catch {
    return null;
  }
}

export function optimizedPhotoHost(backendUrl: string | undefined): string | null {
  return backendPhotoUrl(backendUrl)?.host ?? null;
}

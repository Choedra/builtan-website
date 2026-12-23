import { USE_MOCK, mockDelay, request } from "@/lib/api";

/*
 * Backend (signed upload, the same shape as the travel project's logo upload):
 *   POST /uploads  { contentType, sizeBytes, purpose }   purpose: hero | about | banner | service | project | profile (profile: any signed-in user)
 *     → { data: { url, fields, publicUrl } }
 *   Then the browser POSTs the file straight to storage (`url` + `fields`, e.g. S3 presigned POST),
 *   and `publicUrl` is what gets saved in a Photo.
 */

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

export type PhotoPurpose = "hero" | "about" | "banner" | "service" | "project" | "profile";

/** Checks a file before upload. Returns an error message, or null when it's fine. */
export function checkPhoto(file: File): string | null {
  if (!PHOTO_TYPES.includes(file.type)) return "Choose a JPG, PNG or WebP photo.";
  if (file.size > MAX_PHOTO_BYTES) return "That photo is over 8 MB. Choose a smaller one.";
  return null;
}

/** Uploads a photo and returns its public URL. `onProgress` gets 0 to 1. */
export async function uploadPhoto(
  file: File,
  purpose: PhotoPurpose,
  onProgress: (fraction: number) => void = () => {},
): Promise<string> {
  if (USE_MOCK) {
    for (const step of [0.2, 0.45, 0.7, 0.9, 1]) {
      await mockDelay(160);
      onProgress(step);
    }
    // Lives until the page reloads: enough to preview the change.
    return URL.createObjectURL(file);
  }

  const { data } = await request<{ data: { url: string; fields: Record<string, string>; publicUrl: string } }>(
    "/uploads",
    { method: "POST", body: { contentType: file.type, sizeBytes: file.size, purpose } },
  );
  await postToStorage(data.url, data.fields, file, onProgress);
  return data.publicUrl;
}

/** XHR rather than fetch, because fetch can't report upload progress. */
function postToStorage(url: string, fields: Record<string, string>, file: File, onProgress: (f: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) form.append(key, value);
    form.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error("The photo didn’t upload. Try again.")));
    xhr.onerror = () => reject(new Error("The photo didn’t upload. Check your connection and try again."));
    xhr.send(form);
  });
}

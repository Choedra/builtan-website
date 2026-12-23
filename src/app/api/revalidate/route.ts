import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";

// Called by the backend right after the dashboard saves content, so the public pages refresh at once
// instead of waiting for the one-minute cache. Needs the same REVALIDATE_SECRET the backend has.
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret") ?? "";
  const ok = !!secret && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return Response.json({ ok: false }, { status: 401 });

  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}

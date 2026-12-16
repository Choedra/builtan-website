import { formText, quotePhotos, validateQuote } from "@/lib/quote";
import { oneLine, resultResponse, sendEnquiryEmail } from "@/lib/send-email";

// Emails each quote enquiry to the business. See src/lib/send-email.ts for the settings it needs.
export async function POST(request: Request) {
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }

  // Bots fill the hidden field; pretend it worked so they don't retry.
  if (formText(data, "bot-field")) return Response.json({ ok: true });

  const errors = validateQuote(data);
  if (Object.keys(errors).length) return Response.json({ ok: false, errors }, { status: 422 });

  const f = (k: string) => formText(data, k);
  const photos = quotePhotos(data);
  const text = [
    `Name: ${f("name")}`,
    `Email: ${f("email")}`,
    `Phone: ${f("phone")}`,
    `Suburb: ${f("suburb")}`,
    `Job address: ${f("address")}`,
    `Service: ${f("service")}`,
    `Preferred inspection date: ${f("date") || "(not given)"}`,
    "",
    "Scope of work:",
    f("details"),
    "",
    `Measurements: ${f("measurements") || "(not given)"}`,
    "",
    photos.length ? `${photos.length} photo${photos.length > 1 ? "s" : ""} attached.` : "No photos attached.",
    "The customer agreed to be contacted about this enquiry.",
  ].join("\n");

  const attachments = await Promise.all(
    photos.map(async (p, i) => ({
      filename: oneLine(p.name) || `photo-${i + 1}.jpg`,
      content: Buffer.from(await p.arrayBuffer()).toString("base64"),
    })),
  );

  return resultResponse(
    await sendEnquiryEmail({
      subject: `Quote request: ${f("service")} in ${f("suburb")} (${f("name")})`,
      text,
      replyTo: f("email"),
      attachments,
    }),
  );
}

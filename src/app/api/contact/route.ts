import { formText, validateContact } from "@/lib/quote";
import { resultResponse, sendEnquiryEmail } from "@/lib/send-email";

// Emails each Contact Us message to the business. See src/lib/send-email.ts for the settings it needs.
export async function POST(request: Request) {
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "bad-request" }, { status: 400 });
  }

  if (formText(data, "bot-field")) return Response.json({ ok: true });

  const errors = validateContact(data);
  if (Object.keys(errors).length) return Response.json({ ok: false, errors }, { status: 422 });

  const f = (k: string) => formText(data, k);
  return resultResponse(
    await sendEnquiryEmail({
      subject: `Website message from ${f("name")}`,
      text: [
        `Name: ${f("name")}`,
        `Email: ${f("email")}`,
        `Phone: ${f("phone")}`,
        "",
        "Message:",
        f("message"),
        "",
        "The sender agreed to be contacted about this enquiry.",
      ].join("\n"),
      replyTo: f("email"),
    }),
  );
}

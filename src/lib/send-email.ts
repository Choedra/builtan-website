// Sends an email through Resend (https://resend.com). Shared by the quote and contact forms.
// Set these in Vercel → Project → Settings → Environment Variables:
//   RESEND_API_KEY    the Resend API key
//   QUOTE_TO_EMAIL    where enquiries go (comma-separate several addresses)
//   QUOTE_FROM_EMAIL  optional sender; defaults to Resend's test sender until builtan.com.au is verified in Resend
const DEFAULT_FROM = "Builtan Home website <onboarding@resend.dev>";

export const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 120);

export type SendResult = { ok: true; simulated?: boolean } | { ok: false; error: "not-configured" | "send-failed" };

export async function sendEnquiryEmail(message: {
  subject: string;
  text: string;
  replyTo?: string;
  attachments?: { filename: string; content: string }[];
}): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.QUOTE_TO_EMAIL?.split(",").map((s) => s.trim()).filter(Boolean);
  if (!apiKey || !to?.length) {
    if (process.env.NODE_ENV !== "production") {
      // Local development without keys: accept the enquiry so the form can be tried out.
      console.info("[enquiry] RESEND_API_KEY or QUOTE_TO_EMAIL not set; enquiry not emailed.");
      return { ok: true, simulated: true };
    }
    console.error("[enquiry] RESEND_API_KEY or QUOTE_TO_EMAIL is missing.");
    return { ok: false, error: "not-configured" };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.QUOTE_FROM_EMAIL || DEFAULT_FROM,
      to,
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      subject: oneLine(message.subject),
      text: message.text,
      ...(message.attachments?.length ? { attachments: message.attachments } : {}),
    }),
  });

  if (!res.ok) {
    console.error("[enquiry] Resend error", res.status, await res.text().catch(() => ""));
    return { ok: false, error: "send-failed" };
  }
  return { ok: true };
}

export function resultResponse(result: SendResult) {
  if (result.ok) return Response.json(result);
  return Response.json(result, { status: result.error === "not-configured" ? 503 : 502 });
}

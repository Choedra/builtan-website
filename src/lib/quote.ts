// Form rules, shared by the forms in the browser (instant feedback) and the server routes (the real check).
// Fields follow Cheling's original quote and contact forms.

export type QuoteField =
  | "name"
  | "email"
  | "phone"
  | "suburb"
  | "service"
  | "address"
  | "details"
  | "measurements"
  | "date"
  | "photos"
  | "consent";
export type QuoteErrors = Partial<Record<QuoteField, string>>;

export type ContactField = "name" | "email" | "phone" | "message" | "consent";
export type ContactErrors = Partial<Record<ContactField, string>>;

export const MAX_PHOTOS = 5;
// Vercel rejects requests over 4.5 MB, so photos (plus the text) must stay under that.
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

export const formText = (data: FormData, k: string) => String(data.get(k) ?? "").trim();

export function quotePhotos(data: FormData): File[] {
  return data.getAll("photos").filter((f): f is File => typeof f === "object" && f !== null && f.size > 0);
}

function checkPerson(data: FormData, errors: Record<string, string>) {
  if (!formText(data, "name")) errors.name = "Enter your full name.";
  const email = formText(data, "email");
  if (!email) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter an email address like name@example.com.";
  const phone = formText(data, "phone").replace(/[\s()-]/g, "");
  if (!phone) errors.phone = "Enter a phone number so we can call you back.";
  else if (!/^\+?\d{8,12}$/.test(phone)) errors.phone = "Enter a phone number like 0412 345 678.";
  if (!formText(data, "consent")) errors.consent = "Tick the box so we can contact you about this enquiry.";
}

export function validateQuote(data: FormData): QuoteErrors {
  const errors: QuoteErrors = {};
  checkPerson(data, errors);
  if (!formText(data, "suburb")) errors.suburb = "Enter the suburb where the job is.";
  if (!formText(data, "service")) errors.service = "Choose the service you need.";
  if (!formText(data, "address")) errors.address = "Enter the job address.";
  if (!formText(data, "details")) errors.details = "Tell us briefly what needs doing.";
  const photos = quotePhotos(data);
  if (photos.length > MAX_PHOTOS) errors.photos = `Choose up to ${MAX_PHOTOS} photos.`;
  else if (photos.some((f) => !f.type.startsWith("image/"))) errors.photos = "Photos must be image files.";
  else if (photos.reduce((t, f) => t + f.size, 0) > MAX_PHOTO_BYTES)
    errors.photos = "Your photos add up to more than 4 MB. Choose fewer or smaller photos.";
  return errors;
}

export function validateContact(data: FormData): ContactErrors {
  const errors: ContactErrors = {};
  checkPerson(data, errors);
  if (!formText(data, "message")) errors.message = "Write a short message.";
  return errors;
}

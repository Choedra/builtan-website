"use client";

import { validateContact, type ContactErrors } from "@/lib/quote";
import { useEnquiry } from "./useEnquiry";
import { BotField, FieldError, SendError, Sent, footnote } from "./FormParts";
import s from "./QuoteForm.module.css";

// Cheling's "Get in touch" form.
export function ContactForm() {
  const { status, errors, field, onSubmit, onInput, reset } = useEnquiry<ContactErrors>("/api/contact", validateContact);

  if (status === "sent") return <Sent onAgain={reset} />;

  return (
    <form className={s.form} onSubmit={onSubmit} onInput={onInput} noValidate aria-labelledby="form-title">
      <h2 id="form-title" className={`${s.formTitle} ${s.full}`}>
        Get in touch
      </h2>
      <BotField />

      <div className={`${s.field} ${s.full}`}>
        <label htmlFor="f-name">Full name</label>
        <input className={s.input} type="text" autoComplete="name" {...field("name")} />
        <FieldError name="name" errors={errors} />
      </div>
      <div className={s.field}>
        <label htmlFor="f-email">Email</label>
        <input className={s.input} type="email" autoComplete="email" spellCheck={false} {...field("email")} />
        <FieldError name="email" errors={errors} />
      </div>
      <div className={s.field}>
        <label htmlFor="f-phone">Phone</label>
        <input className={s.input} type="tel" autoComplete="tel" inputMode="tel" {...field("phone")} />
        <FieldError name="phone" errors={errors} />
      </div>
      <div className={`${s.field} ${s.full}`}>
        <label htmlFor="f-message">Message</label>
        <textarea className={s.input} rows={5} {...field("message")} />
        <FieldError name="message" errors={errors} />
      </div>
      <div className={`${s.field} ${s.full}`}>
        <label className={s.check}>
          <input type="checkbox" value="yes" {...field("consent")} />
          <span>I agree to be contacted about this enquiry.</span>
        </label>
        <FieldError name="consent" errors={errors} />
      </div>

      <button type="submit" className={`${s.submit} ${s.full}`} disabled={status === "sending"}>
        {status === "sending" ? "Sending message…" : "Send message"}
      </button>
      {status === "error" && <SendError />}
      <p className={`${s.note} ${s.full}`}>{footnote}</p>
    </form>
  );
}

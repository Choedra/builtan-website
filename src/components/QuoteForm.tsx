"use client";

import { useState } from "react";
import { MAX_PHOTOS, validateQuote, type QuoteErrors } from "@/lib/quote";
import { useEnquiry } from "./useEnquiry";
import { BotField, FieldError, SendError, Sent, footnote } from "./FormParts";
import s from "./QuoteForm.module.css";

// Cheling's Project Enquiry Form.
export function QuoteForm({ initialService = "", services }: { initialService?: string; services: { id: string; name: string }[] }) {
  const { status, errors, field, onSubmit, onInput, reset } = useEnquiry<QuoteErrors>("/api/quote", validateQuote);
  const [service, setService] = useState(initialService);
  const [photoNote, setPhotoNote] = useState(`optional, up to ${MAX_PHOTOS}`);

  if (status === "sent") {
    return (
      <Sent
        onAgain={() => {
          reset();
          setService("");
          setPhotoNote(`optional, up to ${MAX_PHOTOS}`);
        }}
      />
    );
  }

  return (
    <form className={s.form} onSubmit={onSubmit} onInput={onInput} noValidate aria-labelledby="form-title">
      <h2 id="form-title" className={`${s.formTitle} ${s.full}`}>
        Project Enquiry Form
      </h2>
      <BotField />

      <div className={s.field}>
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
      <div className={s.field}>
        <label htmlFor="f-suburb">Suburb</label>
        <input className={s.input} type="text" autoComplete="address-level2" {...field("suburb")} />
        <FieldError name="suburb" errors={errors} />
      </div>
      <div className={s.field}>
        <label htmlFor="f-service">Service required</label>
        <select className={s.input} value={service} onChange={(e) => setService(e.target.value)} {...field("service")}>
          <option value="" disabled>
            Select a service
          </option>
          {services.map((sv) => (
            <option key={sv.id}>{sv.name}</option>
          ))}
        </select>
        <FieldError name="service" errors={errors} />
      </div>
      <div className={s.field}>
        <label htmlFor="f-address">Job address</label>
        <input className={s.input} type="text" autoComplete="street-address" {...field("address")} />
        <FieldError name="address" errors={errors} />
      </div>
      <div className={`${s.field} ${s.full}`}>
        <label htmlFor="f-details">Scope of work</label>
        <textarea
          className={s.input}
          rows={4}
          placeholder="For example: the back door sticks and the gutter above it is overflowing…"
          {...field("details")}
        />
        <FieldError name="details" errors={errors} />
      </div>
      <div className={s.field}>
        <label htmlFor="f-measurements">
          Measurements <span className={s.optional}>(optional)</span>
        </label>
        <input className={s.input} type="text" placeholder="For example: 2.4 m × 1.2 m" {...field("measurements")} />
      </div>
      <div className={s.field}>
        <label htmlFor="f-date">
          Preferred inspection date <span className={s.optional}>(optional)</span>
        </label>
        <input className={s.input} type="date" {...field("date")} />
      </div>
      <div className={`${s.field} ${s.full}`}>
        <label className={s.upload}>
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 16v4h16v-4M12 4v12M7 9l5-5 5 5" />
          </svg>
          <span>
            Upload photos <span className={s.optional} aria-live="polite">({photoNote})</span>
          </span>
          <input
            className="visually-hidden"
            type="file"
            multiple
            accept="image/*"
            {...field("photos")}
            onChange={(e) => {
              const n = e.target.files?.length ?? 0;
              setPhotoNote(n ? `${n} photo${n > 1 ? "s" : ""} added` : `optional, up to ${MAX_PHOTOS}`);
            }}
          />
        </label>
        <FieldError name="photos" errors={errors} />
      </div>
      <div className={`${s.field} ${s.full}`}>
        <label className={s.check}>
          <input type="checkbox" value="yes" {...field("consent")} />
          <span>I agree to be contacted about this enquiry.</span>
        </label>
        <FieldError name="consent" errors={errors} />
      </div>

      <button type="submit" className={`${s.submit} ${s.full}`} disabled={status === "sending"}>
        {status === "sending" ? "Sending enquiry…" : "Send enquiry"}
      </button>
      {status === "error" && <SendError />}
      <p className={`${s.note} ${s.full}`}>{footnote}</p>
    </form>
  );
}

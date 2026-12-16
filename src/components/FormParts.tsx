import { business } from "@/content/site";
import s from "./QuoteForm.module.css";

export function FieldError({ name, errors }: { name: string; errors: Record<string, string | undefined> }) {
  return errors[name] ? (
    <span id={`f-${name}-error`} className={s.error}>
      {errors[name]}
    </span>
  ) : null;
}

export function BotField() {
  return (
    <p className="visually-hidden">
      <label>
        Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
      </label>
    </p>
  );
}

export function SendError() {
  return (
    <p className={`${s.error} ${s.full}`} role="alert">
      Your enquiry didn’t send. Check your connection and try again
      {business.phone ? `, or call ${business.phone}` : ""}.
    </p>
  );
}

export function Sent({ onAgain }: { onAgain: () => void }) {
  return (
    <div className={s.done} role="status" tabIndex={-1} ref={(el) => el?.focus()}>
      <h2 className={s.doneTitle}>Thank you for your enquiry.</h2>
      <p>We’ll look over the details and get back to you to discuss the next steps.</p>
      <button type="button" className={s.again} onClick={onAgain}>
        Send another enquiry
      </button>
    </div>
  );
}

export const footnote =
  "An enquiry does not confirm a booking or fixed price. Any inspection fee will be discussed before a visit.";

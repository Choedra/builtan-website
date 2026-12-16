import { business, telHref } from "@/content/site";
import { Lockup } from "./Lockup";
import s from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.row}`}>
        <Lockup tagline={false} />
        <p className={s.script}>{business.tagline}</p>
        <address className={s.contact}>
          {business.phone && telHref && (
            <a href={telHref} className={s.line}>
              {business.phone}
            </a>
          )}
          {business.email && (
            <a href={`mailto:${business.email}`} className={s.line}>
              {business.email}
            </a>
          )}
          <span className={s.line}>{business.website}</span>
          <span className={s.line}>{business.location}</span>
        </address>
      </div>
      <div className={`wrap ${s.fine}`}>© 2026 {business.name}</div>
    </footer>
  );
}

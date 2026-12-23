import { business as site } from "@/content/site";
import { getBusiness, telHref } from "@/lib/content";
import { Lockup } from "./Lockup";
import s from "./Footer.module.css";

export async function Footer() {
  const business = await getBusiness();
  const phoneHref = telHref(business.phone);
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.row}`}>
        <Lockup tagline={false} />
        <p className={s.script}>{site.tagline}</p>
        <address className={s.contact}>
          {business.phone && phoneHref && (
            <a href={phoneHref} className={s.line}>
              {business.phone}
            </a>
          )}
          {business.email && (
            <a href={`mailto:${business.email}`} className={s.line}>
              {business.email}
            </a>
          )}
          <span className={s.line}>{site.website}</span>
          <span className={s.line}>{business.location}</span>
        </address>
      </div>
      <div className={`wrap ${s.fine}`}>© 2026 {site.name}</div>
    </footer>
  );
}

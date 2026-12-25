import { business as site } from "@/content/site";
import { getBusiness, telHref } from "@/lib/content";
import { Lockup } from "./Lockup";
import s from "./Footer.module.css";

export async function Footer() {
  const business = await getBusiness();
  return <FooterView phone={business.phone} email={business.email} location={business.location} />;
}

/** The footer itself, also drawn as a live preview in the dashboard. `stacked` uses the phone layout at any width. */
export function FooterView({ phone, email, location, stacked = false }: { phone: string; email: string; location: string; stacked?: boolean }) {
  const phoneHref = telHref(phone);
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.row} ${stacked ? s.stacked : ""}`}>
        <Lockup tagline={false} />
        <p className={s.script}>{site.tagline}</p>
        <address className={s.contact}>
          {phone && phoneHref && (
            <a href={phoneHref} className={s.line}>
              {phone}
            </a>
          )}
          {email && (
            <a href={`mailto:${email}`} className={s.line}>
              {email}
            </a>
          )}
          <span className={s.line}>{site.website}</span>
          <span className={s.line}>{location}</span>
        </address>
      </div>
      <div className={`wrap ${s.fine}`}>© 2026 {site.name}</div>
    </footer>
  );
}

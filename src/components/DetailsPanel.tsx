import { business as site } from "@/content/site";
import { getBusiness, getService, telHref } from "@/lib/content";
import { SitePhoto } from "./SitePhoto";
import s from "./DetailsPanel.module.css";

// The dark side panel from Cheling's quote and contact pages: details, a photo and The Process.
export async function DetailsPanel({ title }: { title: string }) {
  const [business, roofing] = await Promise.all([getBusiness(), getService("roofing")]);
  const phoneHref = telHref(business.phone);
  return (
    <aside className={s.panel} aria-labelledby="details-title">
      <h2 id="details-title" className={s.title}>
        {title}
      </h2>
      <dl className={s.list}>
        {business.phone && phoneHref && (
          <>
            <dt>Phone</dt>
            <dd>
              <a href={phoneHref}>{business.phone}</a>
            </dd>
          </>
        )}
        {business.email && (
          <>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${business.email}`}>{business.email}</a>
            </dd>
          </>
        )}
        <dt>Area</dt>
        <dd>{business.location}</dd>
        <dt>Website</dt>
        <dd>{site.website}</dd>
      </dl>
      <SitePhoto
        url={roofing?.photo.url ?? "/images/roofing.jpg"}
        alt={roofing?.photo.alt ?? "Residential gutter detail"}
        sizes="(max-width: 860px) 92vw, 420px"
        className={s.photo}
      />
      <h3 className={s.processTitle}>The Process</h3>
      <ol className={s.process}>
        <li>Enquiry</li>
        <li>Inspection</li>
        <li>Quotation</li>
      </ol>
    </aside>
  );
}

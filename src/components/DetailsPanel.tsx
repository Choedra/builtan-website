import Image from "next/image";
import { business, telHref } from "@/content/site";
import roofing from "../../public/images/roofing.jpg";
import s from "./DetailsPanel.module.css";

// The dark side panel from Cheling's quote and contact pages: details, a photo and The Process.
export function DetailsPanel({ title }: { title: string }) {
  return (
    <aside className={s.panel} aria-labelledby="details-title">
      <h2 id="details-title" className={s.title}>
        {title}
      </h2>
      <dl className={s.list}>
        {business.phone && telHref && (
          <>
            <dt>Phone</dt>
            <dd>
              <a href={telHref}>{business.phone}</a>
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
        <dd>{business.website}</dd>
      </dl>
      <Image src={roofing} alt="Residential gutter detail" placeholder="blur" sizes="(max-width: 860px) 92vw, 420px" className={s.photo} />
      <h3 className={s.processTitle}>The Process</h3>
      <ol className={s.process}>
        <li>Enquiry</li>
        <li>Inspection</li>
        <li>Quotation</li>
      </ol>
    </aside>
  );
}

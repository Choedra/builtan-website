import Link from "next/link";
import { getServices } from "@/lib/content";
import { SitePhoto } from "./SitePhoto";
import s from "./Blocks.module.css";

// The six services. The whole card (photo, title and text) is one link to the service's page,
// so it is an easy target on a phone.
export async function ServiceGrid() {
  const services = await getServices();
  return (
    <ul className={s.services}>
      {services.map((sv) => (
        <li key={sv.id} className={s.service}>
          <SitePhoto
            url={sv.photo.url}
            sizes="(max-width: 700px) 92vw, (max-width: 1080px) 46vw, 380px"
            className={s.servicePhoto}
          />
          <h3 className={s.h3}>
            <Link href={`/services/${sv.id}`} className={s.cardLink}>
              {sv.name}
            </Link>
          </h3>
          <p className={s.serviceText}>{sv.text}</p>
          <span className={s.more} aria-hidden="true">
            More about {sv.short}
          </span>
        </li>
      ))}
    </ul>
  );
}

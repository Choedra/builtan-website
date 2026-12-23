import Link from "next/link";
import { ServiceGrid } from "@/components/ServiceGrid";
import { CtaBand } from "@/components/CtaBand";
import { SitePhoto } from "@/components/SitePhoto";
import { getHome } from "@/lib/content";
import s from "./home.module.css";

export const revalidate = 60;

export default async function Home() {
  const home = await getHome();
  return (
    <>
      <section className={s.hero} aria-labelledby="hero-title">
        <SitePhoto url={home.heroPhoto.url} fill priority className={s.heroPhoto} />
        <div className={`wrap ${s.heroInner}`}>
          <p className={s.place}>Perth, Western Australia</p>
          <h1 id="hero-title" className={s.heroTitle}>
            <span className={s.line}>
              <span className={s.board}>Built with Precision.</span>
            </span>
            <span className={`${s.line} ${s.gold}`}>
              <span className={s.board}>Maintained with Care.</span>
            </span>
          </h1>
          <p className={s.heroLede}>{home.heroLede}</p>
          <Link href="/quote" className="btn">
            Request a quote
          </Link>
        </div>
      </section>

      <section id="about" className={s.section} aria-labelledby="about-title">
        <div className={`wrap ${s.split}`}>
          <SitePhoto
            url={home.aboutPhoto.url}
            alt={home.aboutPhoto.alt}
            sizes="(max-width: 760px) 92vw, 540px"
            className={s.aboutPhoto}
          />
          <div className={s.aboutText}>
            <h2 id="about-title" className={s.h2}>
              Your Trusted Home Partner
            </h2>
            <p className={s.body}>{home.aboutText}</p>
            <p className={s.focusLead}>On every job we focus on:</p>
            <ul className={s.values}>
              {home.values.map((v, i) => (
                <li key={`${i}-${v.text}`}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  {v.text}
                </li>
              ))}
            </ul>
            <p className={s.more}>
              <Link href="/about" className={s.textLink}>
                Learn more about us
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section id="services" className={`${s.section} ${s.stone}`} aria-labelledby="services-title">
        <div className="wrap">
          <div className={s.servicesHead}>
            <h2 id="services-title" className={s.h2}>
              Care for every part of your home.
            </h2>
            <Link href="/services" className={s.textLink}>
              All our services
            </Link>
          </div>
          <ServiceGrid />
        </div>
      </section>

      <CtaBand />
    </>
  );
}

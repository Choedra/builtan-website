import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/CtaBand";
import { SitePhoto } from "@/components/SitePhoto";
import { getAbout, getBanner } from "@/lib/content";
import s from "@/components/Blocks.module.css";

export const metadata: Metadata = {
  title: "About Us",
  description: "Builtan Home is a home construction and maintenance partner for Perth homeowners and property managers.",
};

export const revalidate = 60;

export default async function AboutPage() {
  const [about, banner] = await Promise.all([getAbout(), getBanner("about")]);
  return (
    <>
      <PageHero title="About Us" lede={banner.lede} image={banner.photo} />

      <section className={s.section} aria-labelledby="partner-title">
        <div className={`wrap ${s.split}`}>
          <SitePhoto
            url={about.photo.url}
            alt={about.photo.alt}
            sizes="(max-width: 760px) 92vw, 560px"
            className={`${s.photo} ${s.photoTall}`}
          />
          <div>
            <h2 id="partner-title" className={s.h2}>
              Your Trusted Home Partner
            </h2>
            <p className={s.body}>{about.intro}</p>
            <p className={s.body}>{about.focus}</p>
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.green}`} aria-labelledby="values-title">
        <div className="wrap">
          <h2 id="values-title" className={s.h2}>
            Our Values
          </h2>
          <ul className={s.trio}>
            {about.values.map((v, i) => (
              <li key={`${i}-${v.title}`}>
                <h3 className={s.trioTitle}>{v.title}</h3>
                <p className={s.trioText}>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

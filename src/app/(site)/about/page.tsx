import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/CtaBand";
import hero from "../../../../public/images/hero.jpg";
import about from "../../../../public/images/about.jpg";
import s from "@/components/Blocks.module.css";

export const metadata: Metadata = {
  title: "About Us",
  description: "Builtan Home is a home construction and maintenance partner for Perth homeowners and property managers.",
};

const values = [
  { title: "Care", text: "Respect for your home and thoughtful attention to each job." },
  { title: "Clear Communication", text: "Practical advice and clear expectations from enquiry to completion." },
  { title: "Quality Workmanship", text: "Pride in the details and a professional finish." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="About Us" lede="Your home construction and maintenance partner in Perth." image={hero} />

      <section className={s.section} aria-labelledby="partner-title">
        <div className={`wrap ${s.split}`}>
          <Image
            src={about}
            alt="Carpenters building a timber deck beside a house"
            placeholder="blur"
            sizes="(max-width: 760px) 92vw, 560px"
            className={`${s.photo} ${s.photoTall}`}
          />
          <div>
            <h2 id="partner-title" className={s.h2}>
              Your Trusted Home Partner
            </h2>
            <p className={s.body}>
              Builtan Home serves Perth homeowners and property managers with carpentry, renovation and property
              maintenance services.
            </p>
            <p className={s.body}>We focus on practical solutions, clear communication and pride in our workmanship.</p>
          </div>
        </div>
      </section>

      <section className={`${s.section} ${s.green}`} aria-labelledby="values-title">
        <div className="wrap">
          <h2 id="values-title" className={s.h2}>
            Our Values
          </h2>
          <ul className={s.trio}>
            {values.map((v) => (
              <li key={v.title}>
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

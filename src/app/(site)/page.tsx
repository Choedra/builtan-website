import Image from "next/image";
import Link from "next/link";
import { ServiceGrid } from "@/components/ServiceGrid";
import { CtaBand } from "@/components/CtaBand";
import hero from "../../../public/images/home-hero.jpg";
import about from "../../../public/images/about.jpg";
import s from "./home.module.css";

const values = ["Practical solutions", "Clear communication", "Pride in our workmanship"];

export default function Home() {
  return (
    <>
      <section className={s.hero} aria-labelledby="hero-title">
        <Image
          src={hero}
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          placeholder="blur"
          sizes="100vw"
          className={s.heroPhoto}
        />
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
          <p className={s.heroLede}>Carpentry, repairs and reliable property maintenance for homes across Perth.</p>
          <Link href="/quote" className="btn">
            Request a quote
          </Link>
        </div>
      </section>

      <section id="about" className={s.section} aria-labelledby="about-title">
        <div className={`wrap ${s.split}`}>
          <Image
            src={about}
            alt="Carpenters building a timber deck beside a house"
            placeholder="blur"
            sizes="(max-width: 760px) 92vw, 540px"
            className={s.aboutPhoto}
          />
          <div className={s.aboutText}>
            <h2 id="about-title" className={s.h2}>
              Your Trusted Home Partner
            </h2>
            <p className={s.body}>
              Builtan Home serves Perth homeowners and property managers with carpentry, renovation and property
              maintenance services.
            </p>
            <p className={s.focusLead}>On every job we focus on:</p>
            <ul className={s.values}>
              {values.map((v) => (
                <li key={v}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  {v}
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

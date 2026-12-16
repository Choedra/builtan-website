import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import s from "./PageHero.module.css";

// The banner at the top of every inner page: title, one line about the page, and a quote button.
export function PageHero({
  title,
  lede,
  image,
  quoteHref = "/quote",
  showButton = true,
}: {
  title: string;
  lede: string;
  image: StaticImageData;
  quoteHref?: string;
  showButton?: boolean;
}) {
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <Image src={image} alt="" fill loading="eager" placeholder="blur" sizes="100vw" className={s.photo} />
      <div className={`wrap ${s.inner}`}>
        <p className={s.place}>Perth, Western Australia</p>
        <h1 id="page-title" className={s.title}>
          <span className={s.board}>{title}</span>
        </h1>
        <p className={s.lede}>{lede}</p>
        {showButton && (
          <Link href={quoteHref} className={`btn ${s.cta}`}>
            Request a quote
          </Link>
        )}
      </div>
    </section>
  );
}

import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import s from "@/components/Blocks.module.css";

// Lives outside the (site) group, so it brings the site's header and footer itself.
export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <section className={s.section} aria-labelledby="nf-title">
          <div className="wrap">
            <h1 id="nf-title" className={s.h2}>
              Page not found
            </h1>
            <p className={s.body}>That page doesn’t exist. Use the menu above to find your way, or send us your enquiry.</p>
            <p className={s.actions}>
              <Link href="/quote" className="btn">
                Request a quote
              </Link>
              <Link href="/" className={s.textLink}>
                Back to home
              </Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

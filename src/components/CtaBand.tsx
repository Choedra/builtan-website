import Link from "next/link";
import s from "./CtaBand.module.css";

// Cheling's "Let's Start Your Project" band, used at the foot of every page.
export function CtaBand() {
  return (
    <section className={s.cta} aria-labelledby="cta-title">
      <div className={`wrap ${s.row}`}>
        <div>
          <h2 id="cta-title" className={s.title}>
            Let’s Start Your Project
          </h2>
          <p className={s.text}>Tell us what you need. We’ll review your enquiry and discuss the next steps.</p>
        </div>
        <Link href="/quote" className="btn btn-light">
          Request a quote
        </Link>
      </div>
    </section>
  );
}

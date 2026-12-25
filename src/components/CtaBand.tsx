import Link from "next/link";
import { getEnquiryBand } from "@/lib/content";
import s from "./CtaBand.module.css";

// The "Let's Start Your Project" band at the foot of every page; its words are edited in the dashboard.
export async function CtaBand() {
  const band = await getEnquiryBand();
  if (!band.active) return null;
  return <CtaBandView heading={band.heading} text={band.text} />;
}

/** The band itself. Also used, unchanged, for the live preview in the dashboard. */
export function CtaBandView({ heading, text }: { heading: string; text: string }) {
  return (
    <section className={s.cta} aria-labelledby="cta-title">
      <div className={`wrap ${s.row}`}>
        <div>
          <h2 id="cta-title" className={s.title}>
            {heading}
          </h2>
          <p className={s.text}>{text}</p>
        </div>
        <Link href="/quote" className="btn btn-light">
          Request a quote
        </Link>
      </div>
    </section>
  );
}

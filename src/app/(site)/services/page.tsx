import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ServiceGrid } from "@/components/ServiceGrid";
import { CtaBand } from "@/components/CtaBand";
import { getBanner } from "@/lib/content";
import s from "@/components/Blocks.module.css";

export const metadata: Metadata = {
  title: "Our Services",
  description:
    "Carpentry and repairs, roofing and gutters, painting, bathrooms and tiling, paving and fencing, and general maintenance in Perth.",
};

const steps = [
  { title: "Tell Us About Your Project", text: "Share what you need, and we’ll discuss the best next step." },
  { title: "Get a Clear Quote", text: "Review a detailed quote tailored to the agreed scope." },
  { title: "We Get It Done", text: "We complete the agreed work with care and attention." },
];

export const revalidate = 60;

export default async function ServicesPage() {
  const banner = await getBanner("services");
  return (
    <>
      <PageHero title="Our Services" lede={banner.lede} image={banner.photo} />

      <section className={`${s.section} ${s.stone}`} aria-labelledby="services-title">
        <div className="wrap">
          <h2 id="services-title" className={s.h2}>
            Care for every part of your home.
          </h2>
          <ServiceGrid />
        </div>
      </section>

      <section className={`${s.section} ${s.green}`} aria-labelledby="how-title">
        <div className="wrap">
          <h2 id="how-title" className={s.h2}>
            How We Work
          </h2>
          <ol className={s.trio}>
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className={s.stepNum} aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className={s.trioTitle}>{step.title}</h3>
                <p className={s.trioText}>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

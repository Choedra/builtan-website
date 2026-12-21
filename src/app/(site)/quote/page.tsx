import type { Metadata } from "next";
import { services } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { QuoteForm } from "@/components/QuoteForm";
import { DetailsPanel } from "@/components/DetailsPanel";
import hero from "../../../../public/images/hero.jpg";
import s from "./quote.module.css";

export const metadata: Metadata = {
  title: "Request a Quote",
  description: "Tell Builtan Home about your project and we’ll be in touch to discuss your requirements.",
};

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const { service } = await searchParams;
  const picked = services.find((sv) => sv.id === service)?.name ?? "";

  return (
    <>
      <PageHero
        title="Request a Quote"
        lede="Tell us about your project. We’ll be in touch to discuss your requirements."
        image={hero}
        showButton={false}
      />
      <section className={s.page}>
        <div className={`wrap ${s.layout}`}>
          <QuoteForm initialService={picked} />
          <DetailsPanel title="Tell us about your project" />
        </div>
      </section>
    </>
  );
}

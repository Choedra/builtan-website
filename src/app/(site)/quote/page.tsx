import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { QuoteForm } from "@/components/QuoteForm";
import { DetailsPanel } from "@/components/DetailsPanel";
import { getBanner, getServices } from "@/lib/content";
import s from "./quote.module.css";

export const metadata: Metadata = {
  title: "Request a Quote",
  description: "Tell Builtan Home about your project and we’ll be in touch to discuss your requirements.",
};

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const { service } = await searchParams;
  const [services, banner] = await Promise.all([getServices(), getBanner("quote")]);
  const picked = services.find((sv) => sv.id === service)?.name ?? "";

  return (
    <>
      <PageHero title="Request a Quote" lede={banner.lede} image={banner.photo} showButton={false} />
      <section className={s.page}>
        <div className={`wrap ${s.layout}`}>
          <QuoteForm initialService={picked} services={services} />
          <DetailsPanel title="Tell us about your project" />
        </div>
      </section>
    </>
  );
}

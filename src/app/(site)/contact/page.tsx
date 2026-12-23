import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { DetailsPanel } from "@/components/DetailsPanel";
import { getBanner } from "@/lib/content";
import s from "../quote/quote.module.css";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Builtan Home about carpentry, repairs and property maintenance in Perth.",
};

export const revalidate = 60;

export default async function ContactPage() {
  const banner = await getBanner("contact");
  return (
    <>
      <PageHero title="Contact Us" lede={banner.lede} image={banner.photo} />
      <section className={s.page}>
        <div className={`wrap ${s.layout}`}>
          <ContactForm />
          <DetailsPanel title="Our Details" />
        </div>
      </section>
    </>
  );
}

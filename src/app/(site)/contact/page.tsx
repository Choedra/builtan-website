import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { DetailsPanel } from "@/components/DetailsPanel";
import hero from "../../../../public/images/hero.jpg";
import s from "../quote/quote.module.css";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Builtan Home about carpentry, repairs and property maintenance in Perth.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact Us"
        lede="Tell us about your project. We’ll be in touch to discuss your requirements."
        image={hero}
      />
      <section className={s.page}>
        <div className={`wrap ${s.layout}`}>
          <ContactForm />
          <DetailsPanel title="Our Details" />
        </div>
      </section>
    </>
  );
}

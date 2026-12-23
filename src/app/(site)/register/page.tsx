import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { RegisterForm } from "@/features/auth/ui/RegisterForm";
import s from "@/components/Blocks.module.css";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <>
      <PageHero title="Create an Account" lede="Send us your jobs and follow their progress." image={{ url: "/images/about.jpg", alt: "" }} showButton={false} />
      <section className={s.section} aria-labelledby="register-title">
        <div className={`wrap ${s.split}`}>
          <div>
            <h2 id="register-title" className={s.h2}>
              New customer
            </h2>
            <p className={s.body}>Create your account to submit work and track it. You can hide your contact details from staff in your profile.</p>
          </div>
          <RegisterForm />
        </div>
      </section>
    </>
  );
}

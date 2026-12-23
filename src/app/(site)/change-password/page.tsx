import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ChangePasswordForm } from "@/features/auth/ui/ChangePasswordForm";
import s from "@/components/Blocks.module.css";

export const metadata: Metadata = { title: "Change password", robots: { index: false } };

export default function ChangePasswordPage() {
  return (
    <>
      <PageHero title="Choose a New Password" lede="Your password is private to you." image={{ url: "/images/about.jpg", alt: "" }} showButton={false} />
      <section className={s.section} aria-labelledby="pw-title">
        <div className={`wrap ${s.split}`}>
          <div>
            <h2 id="pw-title" className={s.h2}>
              Change your password
            </h2>
            <p className={s.body}>If you were given a temporary password by email, enter it first, then choose your own.</p>
          </div>
          <ChangePasswordForm />
        </div>
      </section>
    </>
  );
}

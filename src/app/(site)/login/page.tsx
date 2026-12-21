import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { SignInForm } from "@/features/auth/ui/SignInForm";
import hero from "../../../../public/images/about.jpg";
import detail from "../../../../public/images/carpentry.jpg";
import s from "@/components/Blocks.module.css";

export const metadata: Metadata = { title: "Login", robots: { index: false } };

// One sign-in for admin, staff and customers; each role then goes to its own portal.
export default function LoginPage() {
  return (
    <>
      <PageHero title="Your Builtan Workspace" lede="Staff and admin workspace." image={hero} showButton={false} />
      <section className={s.section} aria-labelledby="access-title">
        <div className={`wrap ${s.split}`}>
          <Image src={detail} alt="Carpentry detail" placeholder="blur" sizes="(max-width: 760px) 92vw, 560px" className={s.photo} />
          <div>
            <h2 id="access-title" className={s.h2}>
              Sign in
            </h2>
            <p className={s.body}>For Builtan admin, staff and customers.</p>
            {/* SignInForm reads ?callbackURL= from the URL, which needs a Suspense boundary. */}
            <Suspense fallback={<div style={{ minHeight: 420 }} aria-hidden="true" />}>
              <SignInForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}

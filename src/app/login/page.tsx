import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import hero from "../../../public/images/about.jpg";
import detail from "../../../public/images/carpentry.jpg";
import s from "@/components/Blocks.module.css";

export const metadata: Metadata = { title: "Login", robots: { index: false } };

// Cheling's staff and admin page. The portals are a later stage, so there is no sign-in yet.
export default function LoginPage() {
  return (
    <>
      <PageHero title="Your Builtan Workspace" lede="Staff and admin workspace." image={hero} showButton={false} />
      <section className={s.section} aria-labelledby="access-title">
        <div className={`wrap ${s.split}`}>
          <Image src={detail} alt="Carpentry detail" placeholder="blur" sizes="(max-width: 760px) 92vw, 560px" className={s.photo} />
          <div>
            <h2 id="access-title" className={s.h2}>
              Staff & Admin Access
            </h2>
            <p className={s.body}>
              Online accounts for staff and admin are being set up and will open here soon. Until then, please get in
              touch with us directly.
            </p>
            <p className={s.actions}>
              <Link href="/contact" className="btn">
                Contact us
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

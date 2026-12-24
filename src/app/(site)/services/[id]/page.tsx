import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/CtaBand";
import { SitePhoto } from "@/components/SitePhoto";
import { getBanner, getService, getServices } from "@/lib/content";
import s from "@/components/Blocks.module.css";

// One page per active service. Services added later in the dashboard get their page on first visit.
export async function generateStaticParams() {
  return (await getServices()).map((sv) => ({ id: sv.id }));
}

export const dynamicParams = true;
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const sv = await getService(id);
  return sv ? { title: sv.name, description: sv.text } : {};
}

export default async function ServicePage({ params }: Props) {
  const { id } = await params;
  const [sv, banner] = await Promise.all([getService(id), getBanner("services")]);
  if (!sv) notFound();

  return (
    <>
      <PageHero title={sv.name} lede={sv.text} image={banner.photo} quoteHref={`/quote?service=${sv.id}`} />

      <section className={s.section} aria-labelledby="service-title">
        <div className={`wrap ${s.split}`}>
          <SitePhoto url={sv.photo.url} alt={sv.photo.alt} sizes="(max-width: 760px) 92vw, 560px" className={s.photo} />
          <div>
            <h2 id="service-title" className={s.h2}>
              {sv.name}
            </h2>
            <p className={s.body}>{sv.text}</p>
            <p className={s.body}>
              Share photographs, measurements and the work you have in mind. We’ll discuss the scope, access and next
              steps before preparing a quote.
            </p>
            <p className={s.actions}>
              <Link href={`/quote?service=${sv.id}`} className="btn">
                Get a quote for {sv.short}
              </Link>
              <Link href="/services" className={s.textLink}>
                All services
              </Link>
            </p>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

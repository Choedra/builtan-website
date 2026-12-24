import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/CtaBand";
import { ProjectGallery } from "@/components/ProjectGallery";
import { getBanner, getGalleryNote, getProjects, getServices } from "@/lib/content";
import s from "@/components/Blocks.module.css";

export const metadata: Metadata = {
  title: "Our Projects",
  description: "The kinds of repairs and improvements Builtan Home can help with around Perth.",
};

export const revalidate = 60;

export default async function ProjectsPage() {
  const [projects, services, note, banner] = await Promise.all([getProjects(), getServices(), getGalleryNote(), getBanner("projects")]);
  const categories = services.map((sv) => sv.name);
  return (
    <>
      <PageHero title="Our Projects" lede={banner.lede} image={banner.photo} />
      <section className={s.section} aria-labelledby="gallery-title">
        <div className="wrap">
          <h2 id="gallery-title" className={s.h2}>
            Project Gallery
          </h2>
          {note.text && <p className={`${s.body} ${s.intro}`}>{note.text}</p>}
          <ProjectGallery
            projects={projects.map((p) => ({ id: p.id, title: p.title, alt: p.photo.alt, category: p.category, url: p.photo.url }))}
            categories={categories}
          />
        </div>
      </section>
      <CtaBand />
    </>
  );
}

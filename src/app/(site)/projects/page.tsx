import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/CtaBand";
import { ProjectGallery, type Project } from "@/components/ProjectGallery";
import hero from "../../../../public/images/maintenance.jpg";
import p0 from "../../../../public/images/projects/ceiling-repair.jpg";
import p1 from "../../../../public/images/projects/gutter-replacement.jpg";
import p2 from "../../../../public/images/projects/bathroom-regrouting.jpg";
import p3 from "../../../../public/images/projects/exterior-painting.jpg";
import p4 from "../../../../public/images/projects/paving-repair.jpg";
import p5 from "../../../../public/images/projects/fence-repair.jpg";
import s from "@/components/Blocks.module.css";

export const metadata: Metadata = {
  title: "Our Projects",
  description: "The kinds of repairs and improvements Builtan Home can help with around Perth.",
};

// Free stock photos (Unsplash) standing in for Cheling's job photos. Replace them when he has his own.
const projects: Project[] = [
  { title: "Ceiling Repair", alt: "A tradesman on a ladder working at an open ceiling panel", category: "General Maintenance", image: p0 },
  { title: "Gutter Replacement", alt: "A weathered gutter along a tiled roof edge", category: "Roofing & Gutters", image: p1 },
  { title: "Bathroom Regrouting", alt: "White diamond wall tiles with fresh grout lines", category: "Bathrooms & Tiling", image: p2 },
  { title: "Exterior Painting", alt: "A painter on a ladder working on a red house front", category: "Painting & Finishes", image: p3 },
  { title: "Paving Repair", alt: "Red brick paving with weeds growing in the joints", category: "Paving & Fencing", image: p4 },
  { title: "Fence Repair", alt: "A timber paling fence and gate in a backyard", category: "Paving & Fencing", image: p5 },
];

const categories = [
  "General Maintenance",
  "Roofing & Gutters",
  "Bathrooms & Tiling",
  "Painting & Finishes",
  "Paving & Fencing",
];

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        title="Our Projects"
        lede="Explore the kinds of repairs and improvements we can help with."
        image={hero}
      />
      <section className={s.section} aria-labelledby="gallery-title">
        <div className="wrap">
          <h2 id="gallery-title" className={s.h2}>
            Project Gallery
          </h2>
          <p className={`${s.body} ${s.intro}`}>
            Illustrative sample gallery. These concept images are not photographs of completed Builtan jobs. Actual
            project photos will be added.
          </p>
          <ProjectGallery projects={projects} categories={categories} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}

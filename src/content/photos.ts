import type { StaticImageData } from "next/image";
import about from "../../public/images/about.jpg";
import bathroom from "../../public/images/bathroom.jpg";
import carpentry from "../../public/images/carpentry.jpg";
import hero from "../../public/images/hero.jpg";
import homeHero from "../../public/images/home-hero.jpg";
import maintenance from "../../public/images/maintenance.jpg";
import painting from "../../public/images/painting.jpg";
import paving from "../../public/images/paving.jpg";
import roofing from "../../public/images/roofing.jpg";
import bathroomRegrouting from "../../public/images/projects/bathroom-regrouting.jpg";
import ceilingRepair from "../../public/images/projects/ceiling-repair.jpg";
import exteriorPainting from "../../public/images/projects/exterior-painting.jpg";
import fenceRepair from "../../public/images/projects/fence-repair.jpg";
import gutterReplacement from "../../public/images/projects/gutter-replacement.jpg";
import pavingRepair from "../../public/images/projects/paving-repair.jpg";

/*
 * The photos that ship with the website. The backend stores their addresses ("/images/hero.jpg");
 * looking them up here gives Next their size and blur preview, so they load small and smoothly.
 * Photos uploaded in the dashboard aren't listed here and are loaded from the backend instead.
 */
const byPath: Record<string, StaticImageData> = {
  "/images/about.jpg": about,
  "/images/bathroom.jpg": bathroom,
  "/images/carpentry.jpg": carpentry,
  "/images/hero.jpg": hero,
  "/images/home-hero.jpg": homeHero,
  "/images/maintenance.jpg": maintenance,
  "/images/painting.jpg": painting,
  "/images/paving.jpg": paving,
  "/images/roofing.jpg": roofing,
  "/images/projects/bathroom-regrouting.jpg": bathroomRegrouting,
  "/images/projects/ceiling-repair.jpg": ceilingRepair,
  "/images/projects/exterior-painting.jpg": exteriorPainting,
  "/images/projects/fence-repair.jpg": fenceRepair,
  "/images/projects/gutter-replacement.jpg": gutterReplacement,
  "/images/projects/paving-repair.jpg": pavingRepair,
};

// The design preview's mock data uses the built file addresses (img.src), so accept those too.
const bySrc = Object.fromEntries(Object.values(byPath).map((img) => [img.src, img]));

export function localPhoto(url: string): StaticImageData | undefined {
  return byPath[url] ?? bySrc[url];
}

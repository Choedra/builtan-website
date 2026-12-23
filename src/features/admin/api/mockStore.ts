/*
 * Mock data for the design preview, seeded from what the live website shows today.
 * Kept in memory: changes last until the page reloads. Not used once NEXT_PUBLIC_BACKEND_URL is set.
 */
import { business, services } from "@/content/site";
import hero from "../../../../public/images/home-hero.jpg";
import about from "../../../../public/images/about.jpg";
import banner from "../../../../public/images/hero.jpg";
import carpentry from "../../../../public/images/carpentry.jpg";
import maintenance from "../../../../public/images/maintenance.jpg";
import p0 from "../../../../public/images/projects/ceiling-repair.jpg";
import p1 from "../../../../public/images/projects/gutter-replacement.jpg";
import p2 from "../../../../public/images/projects/bathroom-regrouting.jpg";
import p3 from "../../../../public/images/projects/exterior-painting.jpg";
import p4 from "../../../../public/images/projects/paving-repair.jpg";
import p5 from "../../../../public/images/projects/fence-repair.jpg";
import type {
  AboutContent,
  BusinessDetails,
  EnquiryBand,
  GalleryNote,
  HomeContent,
  PageBanner,
  Project,
  ServiceContent,
} from "../types/content";

const seededAt = "2026-12-16T12:00:00.000Z";

export const store: {
  home: HomeContent;
  services: ServiceContent[];
  projects: Project[];
  business: BusinessDetails;
  about: AboutContent;
  banners: PageBanner[];
  galleryNote: GalleryNote;
  enquiryBand: EnquiryBand;
} = {
  home: {
    heroPhoto: { url: hero.src, alt: "" },
    heroLede: "Carpentry, repairs and reliable property maintenance for homes across Perth.",
    aboutPhoto: { url: about.src, alt: "Carpenters building a timber deck beside a house" },
    aboutText:
      "Builtan Home serves Perth homeowners and property managers with carpentry, renovation and property maintenance services.",
    values: ["Practical solutions", "Clear communication", "Pride in our workmanship"].map((text) => ({ text, active: true })),
    updatedAt: seededAt,
  },
  services: services.map((s) => ({
    id: s.id,
    name: s.name,
    short: s.short,
    text: s.text,
    photo: { url: s.image.src, alt: s.alt },
    active: true,
    updatedAt: seededAt,
  })),
  projects: [
    ["Ceiling Repair", "General Maintenance", p0, "A tradesman on a ladder working at an open ceiling panel"],
    ["Gutter Replacement", "Roofing & Gutters", p1, "A weathered gutter along a tiled roof edge"],
    ["Bathroom Regrouting", "Bathrooms & Tiling", p2, "White diamond wall tiles with fresh grout lines"],
    ["Exterior Painting", "Painting & Finishes", p3, "A painter on a ladder working on a red house front"],
    ["Paving Repair", "Paving & Fencing", p4, "Red brick paving with weeds growing in the joints"],
    ["Fence Repair", "Paving & Fencing", p5, "A timber paling fence and gate in a backyard"],
  ].map(([title, category, image, alt], i) => ({
    id: `p_${i + 1}`,
    title: title as string,
    category: category as string,
    photo: { url: (image as { src: string }).src, alt: alt as string },
    active: true,
    createdAt: seededAt,
    updatedAt: seededAt,
  })),
  business: {
    phone: business.phone,
    email: business.email,
    location: business.location,
    updatedAt: seededAt,
  },
  about: {
    photo: { url: about.src, alt: "Carpenters building a timber deck beside a house" },
    intro:
      "Builtan Home serves Perth homeowners and property managers with carpentry, renovation and property maintenance services.",
    focus: "We focus on practical solutions, clear communication and pride in our workmanship.",
    values: [
      { title: "Care", text: "Respect for your home and thoughtful attention to each job.", active: true },
      { title: "Clear Communication", text: "Practical advice and clear expectations from enquiry to completion.", active: true },
      { title: "Quality Workmanship", text: "Pride in the details and a professional finish.", active: true },
    ],
    updatedAt: seededAt,
  },
  banners: (
    [
      ["about", "About Us", banner.src, "Your home construction and maintenance partner in Perth."],
      ["services", "Our Services", carpentry.src, "Practical solutions. Quality workmanship."],
      ["projects", "Our Projects", maintenance.src, "Explore the kinds of repairs and improvements we can help with."],
      ["contact", "Contact Us", banner.src, "Tell us about your project. We’ll be in touch to discuss your requirements."],
      ["quote", "Request a Quote", banner.src, "Tell us about your project. We’ll be in touch to discuss your requirements."],
    ] as const
  ).map(([page, pageName, url, lede]) => ({ page, pageName, photo: { url, alt: "" }, lede, updatedAt: seededAt })),
  galleryNote: {
    text: "Illustrative sample gallery. These concept images are not photographs of completed Builtan jobs. Actual project photos will be added.",
    updatedAt: seededAt,
  },
  enquiryBand: {
    heading: "Let’s Start Your Project",
    text: "Tell us what you need. We’ll review your enquiry and discuss the next steps.",
    active: true,
    updatedAt: seededAt,
  },
};

export const now = () => new Date().toISOString();

/** Copies, so the cache never holds a reference the mock later changes. */
export const clone = <T>(value: T): T => structuredClone(value);

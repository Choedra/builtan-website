import type { StaticImageData } from "next/image";
import carpentry from "../../public/images/carpentry.jpg";
import roofing from "../../public/images/roofing.jpg";
import painting from "../../public/images/painting.jpg";
import bathroom from "../../public/images/bathroom.jpg";
import paving from "../../public/images/paving.jpg";
import maintenance from "../../public/images/maintenance.jpg";

// Business details. Fill these in when Cheling sends them; empty values are hidden on the site.
export const business = {
  name: "Builtan Home Construction and Maintenance",
  shortName: "Builtan Home",
  tagline: "Your one stop home solution",
  phone: "", // e.g. "0412 345 678"
  email: "", // e.g. "hello@builtan.com.au"
  website: "www.builtan.com.au",
  location: "Perth, Western Australia",
};

export const telHref = business.phone ? `tel:${business.phone.replace(/[^\d+]/g, "")}` : null;

export type Service = {
  id: string;
  short: string; // used in "Get a quote for …"
  name: string;
  text: string;
  image: StaticImageData;
  alt: string;
};

// Cheling's six services, in his order and wording.
export const services: Service[] = [
  {
    id: "carpentry",
    short: "carpentry",
    name: "Carpentry & Repairs",
    text: "General carpentry, doors, trims, cabinetry adjustments and property repairs.",
    image: carpentry,
    alt: "Measuring a pine board with a steel rule",
  },
  {
    id: "roofing",
    short: "roofing or gutters",
    name: "Roofing & Gutters",
    text: "Roof repairs, repointing, gutter cleaning, replacement and maintenance.",
    image: roofing,
    alt: "Roof fascia, gutter and downpipe",
  },
  {
    id: "painting",
    short: "painting",
    name: "Painting & Finishes",
    text: "Interior and exterior painting, ceilings, eaves and alfresco finishes.",
    image: painting,
    alt: "Rolling fresh white paint onto a wall",
  },
  {
    id: "bathroom",
    short: "bathrooms or tiling",
    name: "Bathrooms & Tiling",
    text: "Tile regrouting, sealing and targeted bathroom maintenance.",
    image: bathroom,
    alt: "Bright tiled bathroom with a freestanding bath",
  },
  {
    id: "paving",
    short: "paving or fencing",
    name: "Paving & Fencing",
    text: "Paving repairs, repaving and fence maintenance solutions.",
    image: paving,
    alt: "Close-up of timber fence posts",
  },
  {
    id: "maintenance",
    short: "maintenance",
    name: "General Maintenance",
    text: "Ceiling patching, cabinet hinges, minor repairs and property upkeep.",
    image: maintenance,
    alt: "Hand tools arranged on a workshop wall",
  },
];

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Our Services" },
  { href: "/projects", label: "Our Projects" },
  { href: "/contact", label: "Contact Us" },
  { href: "/login", label: "Login" },
];

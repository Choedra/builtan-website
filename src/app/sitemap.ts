import type { MetadataRoute } from "next";
import { services } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.builtan.com.au";
  const pages = ["", "/about", "/services", ...services.map((sv) => `/services/${sv.id}`), "/projects", "/contact", "/quote"];
  return pages.map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly" }));
}

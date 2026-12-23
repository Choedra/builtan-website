import type { MetadataRoute } from "next";
import { getServices } from "@/lib/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://www.builtan.com.au";
  const services = await getServices();
  const pages = ["", "/about", "/services", ...services.map((sv) => `/services/${sv.id}`), "/projects", "/contact", "/quote"];
  return pages.map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly" }));
}

import { business as staticBusiness } from "@/content/site";
import { store } from "@/features/admin/api/mockStore";
import type {
  AboutContent,
  BannerPage,
  BusinessDetails,
  EnquiryBand,
  GalleryNote,
  HomeContent,
  PageBanner,
  Project,
  ServiceContent,
} from "@/features/admin/types/content";

/*
 * What the public website shows, read on the server from the backend (GET /content/...).
 * Pages are re-read at most once a minute. If the backend isn't set up or can't be reached, the
 * built-in defaults below are used, so the website never shows an error because of the dashboard.
 */
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "");

async function load<T>(path: string, fallback: () => T): Promise<T> {
  if (!BACKEND_URL) return fallback();
  try {
    const res = await fetch(`${BACKEND_URL}/content${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return fallback();
    const body = (await res.json()) as { data?: T };
    return body.data ?? fallback();
  } catch {
    return fallback();
  }
}

// The backend already leaves hidden items out of the public GETs. These helpers also tolerate an older
// backend that still sends plain strings, and never show an item that is marked inactive.
const isShown = (item: { active?: boolean }) => item.active !== false;

export async function getHome(): Promise<HomeContent> {
  const home = await load<HomeContent>("/home", () => structuredClone(store.home));
  const values = (home.values as Array<HomeContent["values"][number] | string>).map((v) =>
    typeof v === "string" ? { text: v, active: true } : v,
  );
  return { ...home, values: values.filter(isShown) };
}

export async function getAbout(): Promise<AboutContent> {
  const about = await load<AboutContent>("/about", () => structuredClone(store.about));
  return { ...about, values: (about.values ?? []).map((v) => ({ ...v, active: v.active !== false })).filter(isShown) };
}

export async function getServices(): Promise<ServiceContent[]> {
  const services = await load<ServiceContent[]>("/services", () => structuredClone(store.services));
  return services.map((sv) => ({ ...sv, active: sv.active !== false })).filter(isShown);
}

export async function getProjects(): Promise<Project[]> {
  const projects = await load<Project[]>("/projects", () => structuredClone(store.projects));
  return projects.map((p) => ({ ...p, active: p.active !== false })).filter(isShown);
}
export const getGalleryNote = () => load<GalleryNote>("/gallery-note", () => structuredClone(store.galleryNote));
export const getBanners = () => load<PageBanner[]>("/banners", () => structuredClone(store.banners));
export async function getEnquiryBand(): Promise<EnquiryBand> {
  const band = await load<EnquiryBand>("/enquiry-band", () => structuredClone(store.enquiryBand));
  return { ...band, active: band.active !== false };
}
export const getBusiness = () =>
  load<BusinessDetails>("/business", () => ({
    phone: staticBusiness.phone,
    email: staticBusiness.email,
    location: staticBusiness.location,
    updatedAt: "",
  }));

export async function getService(id: string): Promise<ServiceContent | undefined> {
  return (await getServices()).find((s) => s.id === id);
}

export async function getBanner(page: BannerPage): Promise<PageBanner> {
  const banners = await getBanners();
  return banners.find((b) => b.page === page) ?? structuredClone(store.banners.find((b) => b.page === page)!);
}

export const telHref = (phone: string) => (phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null);

/** A photo already stored by the backend. `alt` describes it for screen readers; "" means decorative. */
export interface Photo {
  url: string;
  alt: string;
}

export interface Item<T> {
  data: T;
}

export interface List<T> {
  data: T[];
}

// ---- Home page ---------------------------------------------------------------

export interface HomeValue {
  text: string;
  /** Shown on the website. */
  active: boolean;
}

export interface HomeContent {
  /** Large photo behind "Built with Precision. Maintained with Care." */
  heroPhoto: Photo;
  /** The line under the headline. */
  heroLede: string;
  aboutPhoto: Photo;
  /** The paragraph beside the About photo. */
  aboutText: string;
  /** "On every job we focus on:" list. Any length; inactive items are kept but not shown on the website. */
  values: HomeValue[];
  updatedAt: string;
}

export type UpdateHomeContentInput = Partial<Omit<HomeContent, "updatedAt">>;

// ---- Services -----------------------

export interface ServiceContent {
  /** URL slug, made by the backend from the name when the service is added (e.g. "carpentry"). */
  id: string;
  name: string;
  /** Used in "Get a quote for …", e.g. "roofing or gutters". */
  short: string;
  text: string;
  photo: Photo;
  /** Shown on the website. */
  active: boolean;
  updatedAt: string;
}

export type CreateServiceInput = Pick<ServiceContent, "name" | "short" | "text" | "photo"> & { active?: boolean };
export type UpdateServiceInput = Partial<Pick<ServiceContent, "name" | "short" | "text" | "photo" | "active">>;

// ---- Project gallery ---------------------------------------------------------

export interface Project {
  id: string;
  title: string;
  /** One of the service names, used by the gallery filter. */
  category: string;
  photo: Photo;
  /** Shown in the website gallery. */
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  title: string;
  category: string;
  photo: Photo;
  active?: boolean;
}

export type UpdateProjectInput = Partial<CreateProjectInput>;

// ---- Business details --------------------------------------------------------

export interface BusinessDetails {
  phone: string;
  email: string;
  location: string;
  updatedAt: string;
}

export type UpdateBusinessDetailsInput = Partial<Omit<BusinessDetails, "updatedAt">>;

// ---- About page --------------------------------------------------------------

export interface AboutValue {
  title: string;
  text: string;
  /** Shown on the website. */
  active: boolean;
}

export interface AboutContent {
  /** Photo beside "Your Trusted Home Partner". */
  photo: Photo;
  /** First paragraph. */
  intro: string;
  /** Second paragraph. */
  focus: string;
  /** "Our Values": any length. */
  values: AboutValue[];
  updatedAt: string;
}

export type UpdateAboutContentInput = Partial<Omit<AboutContent, "updatedAt">>;

// ---- Page banners ------------------------------------------------------------

/** Pages with a photo banner at the top. The page title itself is fixed. */
export type BannerPage = "about" | "services" | "projects" | "contact" | "quote";

export interface PageBanner {
  page: BannerPage;
  /** Shown in the dashboard, e.g. "About Us". Read-only. */
  pageName: string;
  /** Decorative: alt is always "". */
  photo: Photo;
  /** The line under the page title. */
  lede: string;
  updatedAt: string;
}

export type UpdatePageBannerInput = Partial<Pick<PageBanner, "photo" | "lede">>;

// ---- Project gallery note ----------------------------------------------------

export interface GalleryNote {
  /** Text above the gallery. "" hides it. */
  text: string;
  updatedAt: string;
}

// ---- "Let's Start Your Project" band -----------------------------------------

export interface EnquiryBand {
  heading: string;
  text: string;
  /** Show the band on the website. */
  active: boolean;
  updatedAt: string;
}

export type UpdateEnquiryBandInput = Partial<Omit<EnquiryBand, "updatedAt">>;

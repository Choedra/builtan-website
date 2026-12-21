/** Query keys for the dashboard's data, so reads and saves always agree. */
export const contentKeys = {
  home: ["content", "home"] as const,
  services: ["content", "services"] as const,
  projects: ["content", "projects"] as const,
  business: ["content", "business"] as const,
  about: ["content", "about"] as const,
  banners: ["content", "banners"] as const,
  galleryNote: ["content", "gallery-note"] as const,
  enquiryBand: ["content", "enquiry-band"] as const,
};

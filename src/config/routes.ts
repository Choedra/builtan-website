/** Every admin route in one place, so links and redirects never drift apart. */
export const routes = {
  home: "/",
  signIn: "/login",
  register: "/register",
  changePassword: "/change-password",
  dashboard: {
    overview: "/dashboard",
    settings: "/dashboard/settings",
    users: "/dashboard/users",
    clients: "/dashboard/clients",
    audit: "/dashboard/audit",
    profile: "/dashboard/profile",
    website: {
      homePage: "/dashboard/settings/website/home-page",
      about: "/dashboard/settings/website/about",
      services: "/dashboard/settings/website/services",
      projects: "/dashboard/settings/website/projects",
      banners: "/dashboard/settings/website/banners",
      enquiryBand: "/dashboard/settings/website/enquiry-band",
      details: "/dashboard/settings/website/details",
    },
  },
} as const;

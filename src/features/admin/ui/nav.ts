import { routes } from "@/config/routes";
import type { IconName } from "./icons";

export type Role = "admin" | "staff" | "client";
export type NavItem = { href: string; label: string; icon: IconName; roles: Role[]; keywords?: string };
export type NavGroup = { label: string; items: NavItem[] };

const website = routes.dashboard.website;

// Each role sees (and may open) only its own sections. The backend enforces the same rules.
export const navGroups: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { href: routes.dashboard.overview, label: "Overview", icon: "overview", roles: ["admin", "staff", "client"], keywords: "home dashboard" },
      { href: routes.dashboard.users, label: "Users", icon: "users", roles: ["admin"], keywords: "staff clients people team" },
      { href: routes.dashboard.clients, label: "Clients", icon: "clients", roles: ["staff"], keywords: "customers people" },
      { href: routes.dashboard.audit, label: "Audit log", icon: "audit", roles: ["admin"], keywords: "activity history security" },
    ],
  },
  {
    label: "Website",
    items: [
      { href: website.homePage, label: "Home page", icon: "home", roles: ["admin"], keywords: "hero headline" },
      { href: website.about, label: "About page", icon: "about", roles: ["admin"], keywords: "story values" },
      { href: website.services, label: "Services", icon: "services", roles: ["admin"], keywords: "carpentry roofing painting" },
      { href: website.projects, label: "Projects", icon: "projects", roles: ["admin"], keywords: "gallery photos jobs" },
      { href: website.banners, label: "Page banners", icon: "banners", roles: ["admin"], keywords: "header photos" },
      { href: website.enquiryBand, label: "Enquiry band", icon: "enquiry", roles: ["admin"], keywords: "lets start your project call to action" },
      { href: website.details, label: "Contact details", icon: "phone", roles: ["admin"], keywords: "phone email location" },
    ],
  },
  {
    label: "Account",
    items: [
      { href: routes.dashboard.profile, label: "My profile", icon: "profile", roles: ["admin", "staff", "client"], keywords: "password photo account" },
      { href: routes.dashboard.settings, label: "Settings", icon: "settings", roles: ["admin"], keywords: "website all pages" },
    ],
  },
];

export const allNavItems = navGroups.flatMap((g) => g.items);

/** Whether a role may open the page at this path (the overview is open to everyone). */
export function mayOpen(role: Role, pathname: string) {
  const match = allNavItems
    .filter((n) => n.href !== routes.dashboard.overview && pathname.startsWith(n.href))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return match ? match.roles.includes(role) : true;
}

/** "page" for the exact page, "true" for a section you're inside, else undefined. */
export function currentState(href: string, pathname: string): "page" | "true" | undefined {
  if (pathname === href) return "page";
  if (href !== routes.dashboard.overview && href !== routes.dashboard.settings && pathname.startsWith(href)) return "true";
  return undefined;
}

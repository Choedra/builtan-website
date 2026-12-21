"use client";

import { routes } from "@/config/routes";
import { useProjects } from "../hooks/useProjects";
import { useBusinessDetails } from "../hooks/useBusinessDetails";
import { LinkList } from "./LinkList";
import { PageHeader } from "./parts";
import s from "./admin.module.css";

export function SettingsPage() {
  const { projects, isPending: projectsPending } = useProjects();
  const { business } = useBusinessDetails();

  return (
    <>
      <PageHeader title="Settings" />
      <section aria-labelledby="website-settings">
        <h2 id="website-settings" className={s.groupTitle}>
          Website
        </h2>
        <p className={s.groupLede}>What people see on builtan.com.au.</p>
        <LinkList
          items={[
            {
              href: routes.dashboard.website.homePage,
              title: "Home page",
              text: "The main photo, the line under the headline, and the About section.",
            },
            {
              href: routes.dashboard.website.about,
              title: "About page",
              text: "The About photo and story, and your three values.",
            },
            {
              href: routes.dashboard.website.services,
              title: "Services",
              text: "Names, descriptions and photos for your six services.",
            },
            {
              href: routes.dashboard.website.projects,
              title: "Projects",
              text: projectsPending
                ? "Photos of your work in the project gallery."
                : `${projects.length} ${projects.length === 1 ? "photo" : "photos"} in your project gallery. Add new jobs here.`,
            },
            {
              href: routes.dashboard.website.banners,
              title: "Page banners",
              text: "The photo and line at the top of About, Services, Projects, Contact and Quote.",
            },
            {
              href: routes.dashboard.website.enquiryBand,
              title: "Enquiry band",
              text: "The “Let’s Start Your Project” band near the bottom of most pages.",
            },
            {
              href: routes.dashboard.website.details,
              title: "Contact details",
              text: business
                ? `${business.phone} and ${business.email}`
                : "Phone, email and location shown across the website.",
            },
          ]}
        />
      </section>
    </>
  );
}

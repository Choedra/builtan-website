"use client";

import { routes } from "@/config/routes";
import { useBusinessDetails } from "../hooks/useBusinessDetails";
import { useProjects } from "../hooks/useProjects";
import { Cards, LinkRows, SettingsSection } from "./kit";
import { PageHeader } from "./parts";

export function SettingsPage() {
  const { projects, isPending: projectsPending } = useProjects();
  const { business } = useBusinessDetails();

  return (
    <>
      <PageHeader title="Settings" lede="The parts of the website you can change, and your own account." />
      <Cards>
        <SettingsSection title="Website" help="What people see on builtan.com.au.">
          <LinkRows
            items={[
              {
                href: routes.dashboard.website.homePage,
                title: "Home page",
                text: "The main photo, the line under the headline, and the About section.",
              },
              {
                href: routes.dashboard.website.about,
                title: "About page",
                text: "The About photo and story, and your values.",
              },
              {
                href: routes.dashboard.website.services,
                title: "Services",
                text: "Names, descriptions and photos for your services.",
              },
              {
                href: routes.dashboard.website.projects,
                title: "Projects",
                text: projectsPending
                  ? "Photos of your work in the project gallery."
                  : `${projects.length} ${projects.length === 1 ? "photo" : "photos"} in your project gallery.`,
              },
              {
                href: routes.dashboard.website.banners,
                title: "Page banners",
                text: "The photo and line at the top of each inner page.",
              },
              {
                href: routes.dashboard.website.enquiryBand,
                title: "Enquiry band",
                text: "The “Let’s Start Your Project” band near the bottom of most pages.",
              },
              {
                href: routes.dashboard.website.details,
                title: "Contact details",
                text: business ? `${business.phone} and ${business.email}` : "Phone, email and location shown across the website.",
              },
            ]}
          />
        </SettingsSection>
        <SettingsSection title="Account" help="Your own photo, details and password.">
          <LinkRows items={[{ href: routes.dashboard.profile, title: "My profile", text: "Your photo, contact details and password." }]} />
        </SettingsSection>
      </Cards>
    </>
  );
}

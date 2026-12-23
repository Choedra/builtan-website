"use client";

import { routes } from "@/config/routes";
import { useSession } from "@/features/auth/hooks/useSession";
import { LinkList, type LinkItem } from "./LinkList";
import { PageHeader } from "./parts";

const profile: LinkItem = {
  href: routes.dashboard.profile,
  title: "My profile",
  text: "Your photo, contact details and password.",
};

export function OverviewPage() {
  const { user } = useSession();

  const byRole: Record<string, { lede: string; items: LinkItem[] }> = {
    admin: {
      lede: "Welcome to your Builtan admin workspace.",
      items: [
        { href: routes.dashboard.users, title: "Users", text: "Add staff, and see the clients who have registered." },
        { href: routes.dashboard.audit, title: "Audit log", text: "Who did what, when, from which IP address and where." },
        {
          href: routes.dashboard.settings,
          title: "Settings",
          text: "Your website’s photos, page text, services, projects and contact details.",
        },
        profile,
      ],
    },
    staff: {
      lede: "Welcome to the Builtan team workspace.",
      items: [{ href: routes.dashboard.clients, title: "Clients", text: "The people who send you work." }, profile],
    },
    client: {
      lede: "Welcome to your Builtan account. Your jobs will appear here.",
      items: [profile],
    },
  };
  const view = byRole[user?.role ?? "client"];

  return (
    <>
      <PageHeader title={`Hello, ${user?.name ?? "there"}`} lede={view.lede} />
      <LinkList items={view.items} />
    </>
  );
}

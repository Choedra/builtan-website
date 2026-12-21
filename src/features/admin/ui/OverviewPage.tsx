"use client";

import { routes } from "@/config/routes";
import { useSession } from "@/features/auth/hooks/useSession";
import { LinkList } from "./LinkList";
import { PageHeader } from "./parts";

export function OverviewPage() {
  const { user } = useSession();

  return (
    <>
      <PageHeader title={`Hello, ${user?.name ?? "there"}`} lede="Welcome to your Builtan admin workspace." />
      <LinkList
        items={[
          {
            href: routes.dashboard.settings,
            title: "Settings",
            text: "Your website’s photos, page text, services, projects and contact details.",
          },
        ]}
      />
    </>
  );
}

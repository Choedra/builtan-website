import type { Metadata } from "next";
import { OverviewPage } from "@/features/admin/ui/OverviewPage";

export const metadata: Metadata = { title: { absolute: "Dashboard | Builtan Home" } };

export default function Page() {
  return <OverviewPage />;
}

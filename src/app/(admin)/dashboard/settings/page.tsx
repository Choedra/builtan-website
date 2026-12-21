import type { Metadata } from "next";
import { SettingsPage } from "@/features/admin/ui/SettingsPage";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <SettingsPage />;
}

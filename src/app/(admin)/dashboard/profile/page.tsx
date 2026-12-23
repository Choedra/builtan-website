import type { Metadata } from "next";
import { ProfilePage } from "@/features/admin/ui/ProfilePage";

export const metadata: Metadata = { title: "My profile" };

export default function Page() {
  return <ProfilePage />;
}

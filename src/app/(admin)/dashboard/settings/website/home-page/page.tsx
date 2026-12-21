import type { Metadata } from "next";
import { HomeContentPage } from "@/features/admin/ui/HomeContentPage";

export const metadata: Metadata = { title: "Home page" };

export default function Page() {
  return <HomeContentPage />;
}

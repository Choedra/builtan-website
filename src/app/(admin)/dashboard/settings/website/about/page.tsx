import type { Metadata } from "next";
import { AboutPage } from "@/features/admin/ui/AboutPage";

export const metadata: Metadata = { title: "About page" };

export default function Page() {
  return <AboutPage />;
}

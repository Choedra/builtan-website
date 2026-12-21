import type { Metadata } from "next";
import { BannersPage } from "@/features/admin/ui/BannersPage";

export const metadata: Metadata = { title: "Page banners" };

export default function Page() {
  return <BannersPage />;
}

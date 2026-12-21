import type { Metadata } from "next";
import { BusinessDetailsPage } from "@/features/admin/ui/BusinessDetailsPage";

export const metadata: Metadata = { title: "Contact details" };

export default function Page() {
  return <BusinessDetailsPage />;
}

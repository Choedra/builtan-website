import type { Metadata } from "next";
import { EnquiryBandPage } from "@/features/admin/ui/EnquiryBandPage";

export const metadata: Metadata = { title: "Enquiry band" };

export default function Page() {
  return <EnquiryBandPage />;
}

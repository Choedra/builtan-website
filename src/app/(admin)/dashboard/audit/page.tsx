import type { Metadata } from "next";
import { AuditPage } from "@/features/admin/ui/AuditPage";

export const metadata: Metadata = { title: "Audit log" };

export default function Page() {
  return <AuditPage />;
}

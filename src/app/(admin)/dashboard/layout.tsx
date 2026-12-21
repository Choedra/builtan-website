import type { Metadata } from "next";
import { AdminShell } from "@/features/admin/ui/AdminShell";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Builtan Home dashboard" },
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}

import type { Metadata } from "next";
import { UsersPage } from "@/features/admin/ui/UsersPage";

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return <UsersPage />;
}

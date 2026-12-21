import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

// The public website: Cheling's header and footer around every page.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}

import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Zilla_Slab } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

// Headings: a sturdy slab serif, at home with timber and building work.
const slab = Zilla_Slab({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-slab",
  display: "swap",
});

// Body text: a warm, plain sans for easy reading.
const sans = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.builtan.com.au"),
  title: {
    default: "Builtan Home | Carpentry, repairs and property maintenance in Perth",
    template: "%s | Builtan Home",
  },
  description: "Carpentry, repairs and reliable property maintenance for homes across Perth, Western Australia.",
  openGraph: {
    title: "Builtan Home",
    description: "Built with Precision. Maintained with Care. Carpentry, repairs and property maintenance in Perth.",
    images: ["/images/hero.jpg"],
    locale: "en_AU",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#313b35",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU" className={`${sans.variable} ${slab.variable}`}>
      {/* Browser extensions (e.g. ColorZilla) add attributes to <body>; don't warn about those. */}
      <body suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

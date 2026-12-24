import type { NextConfig } from "next";
import { backendPhotoUrl } from "./src/lib/photoHost";

// Photos uploaded in the dashboard are served by the backend at /files/...; let Next resize those too.
const backend = backendPhotoUrl(process.env.NEXT_PUBLIC_BACKEND_URL);

// Links to pages of Cheling's previous site (about.html, services.html, ...) keep working.
const oldPages: Record<string, string> = {
  thanks: "/quote",
  "service-carpentry": "/services/carpentry",
  "service-roofing": "/services/roofing",
  "service-painting": "/services/painting",
  "service-bathroom": "/services/bathroom",
  "service-paving": "/services/paving",
  "service-maintenance": "/services/maintenance",
};

const htmlOnly = ["about", "services", "contact"];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: backend
      ? [
          {
            protocol: backend.protocol === "http:" ? "http" : "https",
            hostname: backend.hostname,
            port: backend.port,
            pathname: "/files/**",
          },
        ]
      : [],
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/quote.html", destination: "/quote", permanent: true },
      { source: "/projects.html", destination: "/projects", permanent: true },
      { source: "/login.html", destination: "/login", permanent: true },
      ...htmlOnly.map((page) => ({ source: `/${page}.html`, destination: `/${page}`, permanent: true })),
      ...Object.entries(oldPages).flatMap(([page, destination]) => [
        { source: `/${page}`, destination, permanent: true },
        { source: `/${page}.html`, destination, permanent: true },
      ]),
    ];
  },
};

export default nextConfig;

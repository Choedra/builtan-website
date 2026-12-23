"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Lockup } from "@/components/Lockup";
import { routes } from "@/config/routes";
import { USE_MOCK } from "@/lib/api";
import { useSession } from "@/features/auth/hooks/useSession";
import { useSignOut } from "@/features/auth/hooks/useSignOut";
import s from "./AdminShell.module.css";

type Role = "admin" | "staff" | "client";
type NavItem = { href: string; label: string; roles: Role[] };

// Each role sees (and may open) only its own sections. The backend enforces the same rules.
const nav: NavItem[] = [
  { href: routes.dashboard.overview, label: "Overview", roles: ["admin", "staff", "client"] },
  { href: routes.dashboard.users, label: "Users", roles: ["admin"] },
  { href: routes.dashboard.clients, label: "Clients", roles: ["staff"] },
  { href: routes.dashboard.audit, label: "Audit log", roles: ["admin"] },
  { href: routes.dashboard.profile, label: "My profile", roles: ["admin", "staff", "client"] },
  { href: routes.dashboard.settings, label: "Settings", roles: ["admin"] },
];

const mayOpen = (role: Role, pathname: string) => {
  const section = nav.filter((n) => n.href !== routes.dashboard.overview).find((n) => pathname.startsWith(n.href));
  return section ? section.roles.includes(role) : true;
};

// Shown under Settings while you're in it.
const websiteNav = [
  { href: routes.dashboard.website.homePage, label: "Home page" },
  { href: routes.dashboard.website.about, label: "About page" },
  { href: routes.dashboard.website.services, label: "Services" },
  { href: routes.dashboard.website.projects, label: "Projects" },
  { href: routes.dashboard.website.banners, label: "Page banners" },
  { href: routes.dashboard.website.enquiryBand, label: "Enquiry band" },
  { href: routes.dashboard.website.details, label: "Contact details" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, user, isPending } = useSession();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);

  // Signed out: back to the sign-in page, returning here afterwards.
  useEffect(() => {
    if (!isPending && !user) {
      router.replace(`${routes.signIn}?callbackURL=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, user, pathname, router]);

  // New staff must replace their temporary password before using anything else.
  useEffect(() => {
    if (session?.mustChangePassword) router.replace(routes.changePassword);
  }, [session, router]);

  if (!user || session?.mustChangePassword) {
    return (
      <div className={s.gate} role="status">
        {isPending ? "Checking your sign-in…" : "Taking you to sign in…"}
      </div>
    );
  }

  const isCurrent = (href: string) =>
    href === routes.dashboard.overview ? pathname === href : pathname.startsWith(href);

  return (
    <div className={s.shell}>
      <a href="#admin-main" className={s.skip}>
        Skip to content
      </a>
      <aside className={s.side}>
        <div className={s.brandRow}>
          <Link href={routes.dashboard.overview} className={s.brand} aria-label="Builtan Home dashboard">
            <Lockup tagline={false} compact />
          </Link>
          <button
            type="button"
            className={s.menu}
            aria-expanded={open}
            aria-controls="admin-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>

        <nav id="admin-nav" aria-label="Dashboard" className={s.nav} data-open={open}>
          {nav.filter((item) => item.roles.includes(user.role)).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={s.link}
              aria-current={pathname === item.href ? "page" : isCurrent(item.href) ? "true" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {user.role === "admin" && pathname.startsWith(routes.dashboard.settings) && (
            <div className={s.subnav} role="group" aria-labelledby="website-nav-label">
              <p id="website-nav-label" className={s.subLabel}>
                Website
              </p>
              {websiteNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={s.subLink}
                  aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          )}

          <div className={s.account}>
            <p className={s.who}>
              <span className={s.name}>{user.name}</span>
              <span className={s.email}>{user.email}</span>
              <span className={s.email}>{user.role === "admin" ? "Administrator" : user.role === "staff" ? "Staff" : "Client"}</span>
            </p>
            <a href={routes.home} target="_blank" rel="noreferrer" className={s.site}>
              View website <span className="visually-hidden">(opens in a new tab)</span>
            </a>
            <button
              type="button"
              className={s.signOut}
              disabled={signOut.isPending}
              onClick={() => signOut.mutate(undefined, { onSuccess: () => router.replace(routes.signIn) })}
            >
              {signOut.isPending ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </nav>
      </aside>

      <main id="admin-main" className={s.main}>
        {USE_MOCK && (
          <p className={s.preview}>
            <strong>Design preview.</strong> Changes stay in this browser until you reload and don’t change the live
            website yet.
          </p>
        )}
        {mayOpen(user.role, pathname) ? (
          children
        ) : (
          <p role="alert">You don’t have access to this page. Choose something from the menu.</p>
        )}
      </main>
    </div>
  );
}

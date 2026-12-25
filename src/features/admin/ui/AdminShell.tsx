"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Lockup } from "@/components/Lockup";
import { routes } from "@/config/routes";
import { USE_MOCK } from "@/lib/api";
import { useSession } from "@/features/auth/hooks/useSession";
import { useSignOut } from "@/features/auth/hooks/useSignOut";
import logo from "../../../../public/bh-logo.png";
import { useDashboardPref } from "../hooks/useDashboardPref";
import { DashboardSearch } from "./DashboardSearch";
import { Icon, type IconName } from "./icons";
import { currentState, mayOpen, navGroups } from "./nav";
import { TopBarContext, type TopBarSlots } from "./topbar";
import s from "./AdminShell.module.css";

const THEMES = ["system", "light", "dark"] as const;
type Theme = (typeof THEMES)[number];
const themeIcon: Record<Theme, IconName> = { system: "monitor", light: "sun", dark: "moon" };
const themeLabel: Record<Theme, string> = { system: "Theme: match device", light: "Theme: light", dark: "Theme: dark" };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

const roleName = { admin: "Administrator", staff: "Staff", client: "Client" } as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, user, isPending } = useSession();
  const signOut = useSignOut();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useDashboardPref("builtan-dash-sidebar", "open", ["open", "collapsed"] as const);
  const [theme, setTheme] = useDashboardPref<Theme>("builtan-dash-theme", "system", THEMES);
  const [titleSlot, setTitleSlot] = useState<HTMLElement | null>(null);
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);
  const slots = useMemo<TopBarSlots>(() => ({ title: titleSlot, actions: actionsSlot }), [titleSlot, actionsSlot]);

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

  // The phone menu closes with Escape.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  if (!user || session?.mustChangePassword) {
    return (
      <div className={s.gate} data-admin="" data-theme={theme} role="status">
        {isPending ? "Checking your sign-in…" : "Taking you to sign in…"}
      </div>
    );
  }

  const isCollapsed = collapsed === "collapsed";
  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  const groups = navGroups
    .map((g) => ({ ...g, items: g.items.filter((item) => item.roles.includes(user.role)) }))
    .filter((g) => g.items.length > 0);

  return (
    <TopBarContext.Provider value={slots}>
      <div className={s.shell} data-admin="" data-theme={theme} data-collapsed={isCollapsed || undefined}>
        <a href="#admin-main" className={s.skip}>
          Skip to content
        </a>

        <div className={s.scrim} data-open={drawerOpen || undefined} onClick={() => setDrawerOpen(false)} aria-hidden="true" />

        <aside className={s.side} data-open={drawerOpen || undefined} aria-label="Dashboard menu">
          <div className={s.brandRow}>
            <Link href={routes.dashboard.overview} className={s.brand} aria-label="Builtan Home dashboard" onClick={() => setDrawerOpen(false)}>
              <span className={s.brandFull}>
                <Lockup tagline={false} compact />
              </span>
              <Image src={logo} alt="" className={s.mark} sizes="32px" />
            </Link>
          </div>

          <nav aria-label="Dashboard" className={s.nav}>
            {groups.map((group) => (
              <div key={group.label} className={s.group} role="group" aria-labelledby={`nav-${group.label}`}>
                <p id={`nav-${group.label}`} className={s.groupLabel}>
                  {group.label}
                </p>
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={s.link}
                    aria-current={currentState(item.href, pathname)}
                    title={isCollapsed ? item.label : undefined}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <Icon name={item.icon} className={s.linkIcon} />
                    <span className={s.linkText}>{item.label}</span>
                  </Link>
                ))}
              </div>
            ))}
          </nav>

          <div className={s.account}>
            <div className={s.who} title={isCollapsed ? `${user.name}, ${roleName[user.role]}` : undefined}>
              <span className={s.initials} aria-hidden="true">
                {initials(user.name)}
              </span>
              <span className={s.whoText}>
                <span className={s.name}>{user.name}</span>
                {roleName[user.role] !== user.name.trim() && <span className={s.role}>{roleName[user.role]}</span>}
              </span>
            </div>
            <a href={routes.home} target="_blank" rel="noreferrer" className={s.link} title={isCollapsed ? "View website" : undefined}>
              <Icon name="external" className={s.linkIcon} />
              <span className={s.linkText}>
                View website <span className="visually-hidden">(opens in a new tab)</span>
              </span>
            </a>
            <button
              type="button"
              className={s.link}
              title={isCollapsed ? "Sign out" : undefined}
              disabled={signOut.isPending}
              onClick={() => signOut.mutate(undefined, { onSuccess: () => router.replace(routes.signIn) })}
            >
              <Icon name="signOut" className={s.linkIcon} />
              <span className={s.linkText}>{signOut.isPending ? "Signing out…" : "Sign out"}</span>
            </button>
          </div>
        </aside>

        <div className={s.body}>
          <header className={s.topbar}>
            <button
              type="button"
              className={`${s.iconButton} ${s.menuButton}`}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <Icon name="sidebar" />
            </button>
            <button
              type="button"
              className={`${s.iconButton} ${s.collapseButton}`}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-pressed={isCollapsed}
              onClick={() => setCollapsed(isCollapsed ? "open" : "collapsed")}
            >
              <Icon name="sidebar" />
            </button>
            <div ref={setTitleSlot} className={s.titleSlot} />
            <div className={s.topbarEnd}>
              <DashboardSearch role={user.role} />
              <button
                type="button"
                className={s.iconButton}
                aria-label={`${themeLabel[theme]}. Switch to ${themeLabel[nextTheme].replace("Theme: ", "")}`}
                title={themeLabel[theme]}
                onClick={() => setTheme(nextTheme)}
              >
                <Icon name={themeIcon[theme]} />
              </button>
              <div ref={setActionsSlot} className={s.actionsSlot} />
            </div>
          </header>

          <main id="admin-main" className={s.main} tabIndex={-1}>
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
      </div>
    </TopBarContext.Provider>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { business, nav, telHref } from "@/content/site";
import { Lockup } from "./Lockup";
import s from "./Header.module.css";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the phone menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={s.header}>
      <div className={`wrap ${s.bar}`}>
        <Link href="/" aria-label="Builtan Home, homepage" className={s.brand} onClick={() => setOpen(false)}>
          <Lockup />
        </Link>
        <button
          type="button"
          className={s.menu}
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        <nav id="site-nav" aria-label="Main" className={s.nav} data-open={open}>
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={s.link}
              aria-current={item.href === pathname || (item.href !== "/" && pathname.startsWith(`${item.href}/`)) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {business.phone && telHref && (
            <a href={telHref} className={`${s.link} ${s.call}`}>
              Call {business.phone}
            </a>
          )}
          <Link href="/quote" className={s.quote} aria-current={pathname === "/quote" ? "page" : undefined} onClick={() => setOpen(false)}>
            Request a quote
          </Link>
        </nav>
      </div>
    </header>
  );
}

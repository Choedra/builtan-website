"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "./icons";
import { navGroups, type Role } from "./nav";
import s from "./AdminShell.module.css";

/** Jump to any dashboard page you're allowed to open. Press "/" to focus it. */
export function DashboardSearch({ role }: { role: Role }) {
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return navGroups.flatMap((g) =>
      g.items
        .filter((item) => item.roles.includes(role))
        .filter((item) => !term || `${item.label} ${g.label} ${item.keywords ?? ""}`.toLowerCase().includes(term))
        .map((item) => ({ ...item, group: g.label })),
    );
  }, [q, role]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const typing = target?.closest("input, textarea, select, [contenteditable=true]");
      if (e.key === "/" && !typing) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function go(href: string) {
    setOpen(false);
    setQ("");
    input.current?.blur();
    router.push(href);
  }

  const showList = open && results.length > 0;
  const activeIndex = Math.min(active, results.length - 1);

  return (
    <div className={s.search}>
      <Icon name="search" size={16} className={s.searchIcon} />
      <input
        ref={input}
        type="search"
        role="combobox"
        aria-label="Search dashboard pages"
        aria-expanded={showList}
        aria-controls={`${id}-list`}
        aria-activedescendant={showList ? `${id}-${activeIndex}` : undefined}
        aria-autocomplete="list"
        placeholder="Search pages"
        className={s.searchInput}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((i) => (i + 1) % Math.max(results.length, 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => (i - 1 + results.length) % Math.max(results.length, 1));
          } else if (e.key === "Enter" && showList) {
            e.preventDefault();
            go(results[activeIndex].href);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      <kbd className={s.searchKey} aria-hidden="true">
        /
      </kbd>
      {showList && (
        <ul id={`${id}-list`} role="listbox" className={s.searchList} aria-label="Pages">
          {results.map((r, i) => (
            <li
              key={r.href}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              className={s.searchOption}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(r.href)}
            >
              <Icon name={r.icon} size={16} />
              <span>{r.label}</span>
              <span className={s.searchGroup}>{r.group}</span>
            </li>
          ))}
        </ul>
      )}
      {open && q && results.length === 0 && (
        <p className={s.searchEmpty} role="status">
          No page matches “{q}”.
        </p>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { SitePhoto } from "./SitePhoto";
import s from "./ProjectGallery.module.css";

export type Project = { id: string; title: string; alt: string; category: string; url: string };

// Cheling's project gallery with its category filter.
export function ProjectGallery({ projects, categories }: { projects: Project[]; categories: string[] }) {
  const [filter, setFilter] = useState("All Projects");
  // Only offer a filter that has projects in it (a service may have none yet).
  const offered = categories.filter((c) => projects.some((p) => p.category === c));
  const [changed, setChanged] = useState(false);
  const shown = filter === "All Projects" ? projects : projects.filter((p) => p.category === filter);

  return (
    <>
      <div className={s.filters} role="group" aria-label="Show projects by service">
        {["All Projects", ...offered].map((c) => (
          <button key={c} type="button" className={s.filter} aria-pressed={filter === c} onClick={() => {
              setFilter(c);
              setChanged(true);
            }}>
            {c}
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">
        {changed ? `Showing ${shown.length} ${filter === "All Projects" ? "" : `${filter} `}project${shown.length === 1 ? "" : "s"}` : ""}
      </p>
      {/* A new key per filter re-lays the list, so the change is visible. */}
      <ul key={filter} className={s.grid} data-changed={changed || undefined}>
        {shown.map((p, i) => (
          <li key={p.id} className={s.item} style={{ "--i": Math.min(i, 5) } as React.CSSProperties}>
            <SitePhoto
              url={p.url}
              alt={p.alt}
              sizes="(max-width: 700px) 92vw, (max-width: 1080px) 46vw, 380px"
              className={s.photo}
            />
            <h3 className={s.title}>{p.title}</h3>
            <p className={s.category}>{p.category}</p>
          </li>
        ))}
      </ul>
      {projects.length === 0 && <p className={s.empty}>Project photos will be added here soon.</p>}
    </>
  );
}

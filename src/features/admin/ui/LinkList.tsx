import Link from "next/link";
import s from "./admin.module.css";

export type LinkItem = { href: string; title: string; text: string };

/** A plain list of big links, used on the Overview and Settings pages. */
export function LinkList({ items }: { items: LinkItem[] }) {
  return (
    <ul className={s.sections}>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className={s.sectionLink}>
            <span className={s.sectionTitle}>{item.title}</span>
            <span className={s.sectionText}>{item.text}</span>
            <svg className={s.chevron} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}

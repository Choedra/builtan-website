"use client";

/*
 * Shared dashboard building blocks. See DASHBOARD_DESIGN.md: pages are made from these and never add their
 * own layout CSS.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button, TextField } from "@/features/shared/components/Fields";
import f from "@/features/shared/components/Fields.module.css";
import { Dialog } from "./parts";
import { TopBarPortal } from "./topbar";
import k from "./kit.module.css";

/* ---------- Save controls ---------- */

const sameYear = (d: Date) => d.getFullYear() === new Date().getFullYear();

/** "24 Dec, 7:41 pm", with the year only when it isn't this year. */
export function formatSaved(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-AU", { day: "numeric", month: "short", ...(sameYear(d) ? {} : { year: "numeric" }) });
  const time = d.toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
  return `${date}, ${time}`;
}

/**
 * The page's save button, status, "View page" link and Discard: in the top bar on desktop, in a bar along the
 * bottom on mobile. Also warns before leaving while there are unsaved changes.
 */
export function SaveControls({
  formId,
  dirty,
  pending,
  failed,
  savedAt,
  viewHref,
  onDiscard,
}: {
  /** The id of the form this saves. */
  formId: string;
  dirty: boolean;
  pending: boolean;
  /** The last save attempt failed, on the server or on fields that need fixing. */
  failed: boolean;
  savedAt?: string;
  /** The public page this edits, opened in a new tab. */
  viewHref?: string;
  onDiscard: () => void;
}) {
  const leaveDialog = useLeaveWarning(dirty && !pending);
  const status = pending ? "Saving…" : failed ? "Couldn’t save" : dirty ? "Unsaved changes" : savedAt ? `Saved ${formatSaved(savedAt)}` : "";

  const controls = (where: "top" | "bottom") => (
    <>
      <span className={`${k.status} ${failed && !pending ? k.statusBad : ""}`} role={where === "top" ? "status" : undefined} aria-live={where === "top" ? "polite" : undefined}>
        {status}
      </span>
      {viewHref && where === "top" && <ViewPageLink href={viewHref} />}
      {dirty && !pending && (
        <Button variant="quiet" onClick={onDiscard}>
          Discard
        </Button>
      )}
      <SaveButton form={formId} dirty={dirty} pending={pending} />
    </>
  );

  return (
    <>
      <TopBarPortal slot="actions">
        <span className={k.topControls} data-save-controls>
          {controls("top")}
        </span>
      </TopBarPortal>
      <div className={k.bottomBar} data-mobile-save>
        {controls("bottom")}
      </div>
      {leaveDialog}
    </>
  );
}

/** Asks before leaving the page while there are unsaved changes. Render what it returns. */
export function useLeaveWarning(active: boolean) {
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    // Reloading or closing the tab: the browser shows its own warning.
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    // Links inside the dashboard: ask in the page first.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      setPendingHref(url.pathname + url.search + url.hash);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [active]);

  return (
    <Dialog open={pendingHref !== null} onClose={() => setPendingHref(null)} title="Leave without saving?">
      <div className={k.dialogBody}>
        <p>You have changes that aren’t saved. If you leave now, they’ll be lost.</p>
        <div className={k.dialogActions}>
          <Button variant="quiet" onClick={() => setPendingHref(null)} autoFocus>
            Stay on this page
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              const href = pendingHref;
              setPendingHref(null);
              if (href) router.push(href);
            }}
          >
            Leave without saving
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

/* ---------- Cards and editor layout ---------- */

/** A card with the standard section heading. `action` sits at the right of the heading. */
export function Card({ title, lede, action, children }: { title: string; lede?: string; action?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section className={k.card} aria-labelledby={id}>
      <div className={k.cardHead}>
        <div>
          <h2 id={id} className={k.cardTitle}>
            {title}
          </h2>
          {lede && <p className={k.cardLede}>{lede}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Editor card: fields on the left (60%), photo or preview on the right (40%), which stays in view. */
export function EditorCard({
  title,
  lede,
  action,
  aside,
  children,
}: {
  title: string;
  lede?: string;
  action?: ReactNode;
  aside: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card title={title} lede={lede} action={action}>
      <EditorColumns aside={aside}>{children}</EditorColumns>
    </Card>
  );
}

/** Fields on the left (60%), photo or preview on the right (40%). Also used inside an open list row. */
export function EditorColumns({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className={k.editor}>
      <div className={k.fields}>{children}</div>
      <div className={k.aside}>{aside}</div>
    </div>
  );
}

/** "View page": opens the public page this edits in a new tab. */
export function ViewPageLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={`${f.button} ${f.quiet} ${k.viewLink}`}>
      View page<span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

/**
 * A live preview of how something looks on the website. The website's own component is drawn at
 * `siteWidth` (a desktop screen) and scaled down to fit. Dimmed and labelled when it's hidden.
 */
export function PreviewPanel({ hidden = false, siteWidth = 1280, children }: { hidden?: boolean; siteWidth?: number; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 0, height: 0 });

  useEffect(() => {
    const measure = () => {
      if (!outer.current || !inner.current) return;
      const scale = outer.current.clientWidth / siteWidth;
      setFit({ scale, height: inner.current.offsetHeight * scale });
    };
    const ro = new ResizeObserver(measure);
    if (outer.current) ro.observe(outer.current);
    if (inner.current) ro.observe(inner.current);
    measure();
    return () => ro.disconnect();
  }, [siteWidth]);

  return (
    <figure className={k.preview}>
      <figcaption className={k.previewHead}>
        <span>Preview</span>
        {hidden && <span className={k.hiddenBadge}>Hidden on website</span>}
      </figcaption>
      <div ref={outer} className={`${k.previewBody} ${hidden ? k.previewDim : ""}`} style={{ height: fit.height || undefined }}>
        {/* A picture of the page, not part of this one: nothing in it can be clicked or focused. */}
        <div
          ref={inner}
          className={k.previewSite}
          data-site
          inert
          aria-hidden="true"
          style={{ width: siteWidth, transform: `scale(${fit.scale})`, visibility: fit.scale ? undefined : "hidden" }}
        >
          {children}
        </div>
      </div>
    </figure>
  );
}

/* ---------- Switch ---------- */

/** The one on/off switch. Give it a label, or the id of the text that labels it. */
export function Switch({
  checked,
  onChange,
  label,
  labelledBy,
  disabled,
}: {
  checked: boolean;
  onChange: (on: boolean) => void;
  label?: string;
  labelledBy?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={labelledBy}
      disabled={disabled}
      className={k.switch}
      onClick={() => onChange(!checked)}
    >
      <span className={k.switchKnob} />
    </button>
  );
}

/** A setting with a label and help text on the left and a switch on the right. */
export function SwitchField({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void }) {
  const id = useId();
  return (
    <div className={k.switchField}>
      <div>
        <p id={id} className={k.switchLabel}>
          {label}
        </p>
        {hint && <p className={k.switchHint}>{hint}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} labelledBy={id} />
    </div>
  );
}

/* ---------- Lists ---------- */

export function RowList({ children }: { children: ReactNode }) {
  return <ul className={k.rows}>{children}</ul>;
}

/** A list inside a form, with its label and an "Add" button above it. */
export function FieldList({ label, action, children }: { label: string; action?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <div className={k.fieldList} role="group" aria-labelledby={id}>
      <div className={k.fieldListHead}>
        <p id={id} className={k.fieldListLabel}>
          {label}
        </p>
        {action}
      </div>
      {children}
    </div>
  );
}

/**
 * The buttons at the foot of a row that's open for editing: Done (or the buttons given) on the left,
 * Delete on the right.
 */
export function RowEditorActions({
  onDone,
  onDelete,
  deleteLabel = "Delete",
  note,
  children,
}: {
  onDone?: () => void;
  onDelete?: () => void;
  deleteLabel?: string;
  /** Small text beside the buttons, e.g. when it was last saved. */
  note?: string;
  children?: ReactNode;
}) {
  return (
    <div className={k.rowFormActions}>
      {children ?? (
        <Button variant="quiet" size="sm" onClick={onDone}>
          Done
        </Button>
      )}
      {note && <span className={k.rowNote}>{note}</span>}
      <span className={k.spacer} />
      {onDelete && (
        <Button variant="quiet" size="sm" className={k.danger} onClick={onDelete}>
          {deleteLabel}
        </Button>
      )}
    </div>
  );
}

/**
 * One compact row: optional thumbnail, title with badges, one line of text, then the row's actions.
 * When `open`, its editor shows below, in place.
 */
export function ListRow({
  thumb,
  lead,
  title,
  badges,
  text,
  muted = false,
  actions,
  open = false,
  editorId,
  children,
}: {
  thumb?: string;
  /** Something other than a photo in the thumbnail spot, such as a person's avatar. */
  lead?: ReactNode;
  title: string;
  badges?: ReactNode;
  text?: string;
  /** Hidden from the website: shown greyed out. */
  muted?: boolean;
  actions: ReactNode;
  open?: boolean;
  editorId?: string;
  children?: ReactNode;
}) {
  return (
    <li className={`${k.row} ${muted ? k.rowMuted : ""} ${open ? k.rowOpen : ""}`}>
      <div className={`${k.rowMain} ${thumb || lead ? k.withThumb : ""}`}>
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb} alt="" className={k.thumb} />
        )}
        {!thumb && lead && <span className={k.lead}>{lead}</span>}
        <span className={k.rowName}>
          <span className={k.rowTitle}>{title}</span>
          {badges}
        </span>
        {text !== undefined && <span className={k.rowText}>{text}</span>}
        <span className={k.rowActions}>{actions}</span>
      </div>
      {open && (
        <div id={editorId} className={k.rowEditor}>
          {children}
        </div>
      )}
    </li>
  );
}

/** "Hidden", "Needs fixing" and similar labels on a row. */
export function RowBadge({ tone = "neutral", children }: { tone?: "neutral" | "bad" | "warn" | "ok"; children: ReactNode }) {
  const toneClass = { neutral: "", bad: k.badgeBad, warn: k.badgeWarn, ok: k.badgeOk }[tone];
  return <span className={`${k.badge} ${toneClass}`}>{children}</span>;
}

/* ---------- Page body and errors ---------- */

/** The page's cards, 24px apart. */
export function Cards({ children }: { children: ReactNode }) {
  return <div className={k.cards}>{children}</div>;
}

/** The message after a save the server refused. */
export function SaveError({ message }: { message: string }) {
  return (
    <p className={k.saveError} role="alert">
      Couldn’t save. {message}
    </p>
  );
}

/**
 * After a save stops on errors: scroll to the first field marked invalid (or anything marked data-error),
 * once the page has shown the messages, and move the cursor there.
 */
export function useScrollToError() {
  const formRef = useRef<HTMLFormElement>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!tick) return;
    const target =
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? formRef.current?.querySelector<HTMLElement>("[data-error]");
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    target.focus({ preventScroll: true });
  }, [tick]);
  return { formRef, scrollToError: () => setTick((t) => t + 1) };
}

/** The save button: grey while there's nothing to save, gold with charcoal text when there is. */
export function SaveButton({ form, dirty, pending, label = "Save changes" }: { form?: string; dirty: boolean; pending: boolean; label?: string }) {
  return (
    <Button type="submit" form={form} variant="gold" disabled={!dirty || pending} className={k.save}>
      {pending ? "Saving…" : label}
    </Button>
  );
}

/** An error message for something that isn't a text field, such as a photo. */
export function FieldError({ children }: { children: ReactNode }) {
  return (
    <p className={k.fieldError} role="alert" data-error tabIndex={-1}>
      {children}
    </p>
  );
}

/** Two short fields side by side, the second twice as wide. Stacks on phones. */
export function FieldPair({ children }: { children: ReactNode }) {
  return <div className={k.fieldPair}>{children}</div>;
}

/** A short note in a card, such as "No values yet". */
export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className={k.emptyNote}>{children}</p>;
}

/** Fields and buttons stacked with the standard gap, for a small form inside a card. */
export function Stack({ children }: { children: ReactNode }) {
  return <div className={k.stack}>{children}</div>;
}

/* ---------- List page tools ---------- */

/** Filters above a list: tabs on the left, search on the right. */
export function ListToolbar({ children }: { children: ReactNode }) {
  return <div className={k.toolbar}>{children}</div>;
}

/** Search box for a list, sized for the toolbar. */
export function ListSearch({ value, onChange, placeholder = "Name or email" }: { value: string; onChange: (q: string) => void; placeholder?: string }) {
  return (
    <div className={k.toolbarSearch}>
      <TextField label="Search" type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/** A small set of buttons where one is chosen, such as Staff / Clients. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className={k.segmented} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" className={k.segment} aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Fields in two equal columns; stacks on phones. */
export function FieldGrid({ children }: { children: ReactNode }) {
  return <div className={k.fieldGrid}>{children}</div>;
}

/** A table in the same frame as a row list. Rows match the list row height. */
export function DataTable({ children }: { children: ReactNode }) {
  return (
    <div className={k.tableWrap}>
      <table className={k.table}>{children}</table>
    </div>
  );
}

/** Small grey text under a table cell's main text. */
export function CellNote({ children }: { children: ReactNode }) {
  return <div className={k.cellNote}>{children}</div>;
}

/** Newer / Older paging under a list. */
export function Pager({
  label,
  onNewer,
  onOlder,
}: {
  label: string;
  onNewer?: () => void;
  onOlder?: () => void;
}) {
  return (
    <div className={k.pager}>
      <Button variant="quiet" disabled={!onNewer} onClick={onNewer}>
        Newer
      </Button>
      <span>{label}</span>
      <Button variant="quiet" disabled={!onOlder} onClick={onOlder}>
        Older
      </Button>
    </div>
  );
}

/* ---------- Settings pages ---------- */

/** One settings section: its name and help text on the left, the fields on the right. */
export function SettingsSection({ title, help, children }: { title: string; help?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className={k.settings} aria-labelledby={id}>
      <div className={k.settingsHead}>
        <h2 id={id} className={k.cardTitle}>
          {title}
        </h2>
        {help && <p className={k.cardLede}>{help}</p>}
      </div>
      <div className={k.settingsBody}>{children}</div>
    </section>
  );
}

/** Rows that each go to another dashboard page. */
export function LinkRows({ items }: { items: { href: string; title: string; text: string }[] }) {
  return (
    <ul className={k.rows}>
      {items.map((item) => (
        <li key={item.href} className={k.row}>
          <Link href={item.href} className={`${k.rowMain} ${k.linkRow}`}>
            <span className={k.rowName}>
              <span className={k.rowTitle}>{item.title}</span>
            </span>
            <span className={k.rowText}>{item.text}</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** A link that looks like a quiet button, e.g. "Change my password". */
export function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${f.button} ${f.quiet} ${k.linkButton}`}>
      {children}
    </Link>
  );
}

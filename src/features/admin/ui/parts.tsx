"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { routes } from "@/config/routes";
import { Button, TextField } from "@/features/shared/components/Fields";
import { checkPhoto, type PhotoPurpose } from "../api/photos";
import { usePhotoUpload } from "../hooks/usePhotoUpload";
import type { Photo } from "../types/content";
import s from "./admin.module.css";

export function PageHeader({
  title,
  lede,
  actions,
  inWebsiteSettings = false,
}: {
  title: string;
  lede?: string;
  actions?: ReactNode;
  /** Shows "Settings / Website" above the title. */
  inWebsiteSettings?: boolean;
}) {
  return (
    <header className={s.pageHeader}>
      <div>
        {inWebsiteSettings && (
          <nav aria-label="Breadcrumb" className={s.crumbs}>
            <Link href={routes.dashboard.settings}>Settings</Link>
            <span aria-hidden="true">/</span>
            <span>Website</span>
          </nav>
        )}
        <h1 className={s.title}>{title}</h1>
        {lede && <p className={s.lede}>{lede}</p>}
      </div>
      {actions && <div className={s.headerActions}>{actions}</div>}
    </header>
  );
}

export function Panel({ title, lede, children }: { title: string; lede?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className={s.panel} aria-labelledby={id}>
      <h2 id={id} className={s.panelTitle}>
        {title}
      </h2>
      {lede && <p className={s.panelLede}>{lede}</p>}
      <div className={s.panelBody}>{children}</div>
    </section>
  );
}

export type NoticeState = { text: string; kind: "ok" | "error" } | null;

/** A message for list actions (added, deleted, switched off…). Clears itself after a few seconds. */
export function useNotice() {
  const [notice, setNotice] = useState<NoticeState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = useCallback((text: string, kind: "ok" | "error" = "ok") => {
    clearTimeout(timer.current);
    setNotice({ text, kind });
    timer.current = setTimeout(() => setNotice(null), kind === "error" ? 10000 : 6000);
  }, []);
  const clear = useCallback(() => setNotice(null), []);

  return { notice, show, clear };
}

export function Notice({ notice, onDismiss }: { notice: NoticeState; onDismiss: () => void }) {
  if (!notice) return <div role="status" aria-live="polite" />;
  return (
    <div role={notice.kind === "error" ? "alert" : "status"} aria-live="polite" className={`${s.notice} ${notice.kind === "error" ? s.noticeError : s.noticeOk}`}>
      <span>{notice.kind === "ok" ? "✓ " : ""}{notice.text}</span>
      <button type="button" className={s.noticeClose} onClick={onDismiss} aria-label="Dismiss message">
        ×
      </button>
    </div>
  );
}

/** "Shown on the website" / "Hidden" label for items that can be switched off. */
export function ActiveBadge({ active }: { active: boolean }) {
  return <span className={`${s.badge} ${active ? s.badgeOn : s.badgeOff}`}>{active ? "Shown on website" : "Hidden"}</span>;
}

/** Loading and error states for a page's data. Renders children once data is there. */
export function LoadState({
  isPending,
  error,
  onRetry,
  children,
}: {
  isPending: boolean;
  error: Error | null;
  onRetry: () => void;
  children: ReactNode;
}) {
  if (error) {
    return (
      <div className={s.problem} role="alert">
        <p>This couldn’t load. {error.message}</p>
        <Button variant="quiet" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  if (isPending) {
    return (
      <div className={s.skeleton} role="status" aria-label="Loading">
        <span />
        <span />
        <span />
      </div>
    );
  }
  return <>{children}</>;
}

/** Save button plus a polite status line, for forms that edit one thing. */
export function SaveRow({
  dirty,
  pending,
  error,
  savedAt,
  saved = false,
  onDiscard,
}: {
  dirty: boolean;
  pending: boolean;
  error: Error | null;
  savedAt?: string;
  /** The last save worked (pass the mutation's isSuccess). Shows a clear confirmation while nothing is unsaved. */
  saved?: boolean;
  onDiscard?: () => void;
}) {
  const confirmed = saved && !dirty && !pending && !error;
  return (
    <div className={s.saveRow}>
      <Button type="submit" disabled={!dirty || pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
      {dirty && onDiscard && !pending && (
        <Button variant="quiet" onClick={onDiscard}>
          Discard
        </Button>
      )}
      <p className={error ? s.saveError : confirmed ? s.saveOk : s.saveNote} role="status" aria-live="polite">
        {error
          ? `Not saved. ${error.message}`
          : dirty
            ? "You have changes that aren’t saved."
            : confirmed
              ? `✓ Saved. Your changes are on the website now.${savedAt ? ` (${formatWhen(savedAt)})` : ""}`
              : savedAt
                ? `Last saved ${formatWhen(savedAt)}.`
                : ""}
      </p>
    </div>
  );
}

export function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** Shows a photo with a button to replace it. Uploads straight away; the form saves the new URL. */
export function PhotoField({
  label,
  photo,
  onChange,
  purpose,
  shape = "standard",
  describe = true,
  hint,
}: {
  label: string;
  photo: Photo | null;
  onChange: (photo: Photo) => void;
  purpose: PhotoPurpose;
  shape?: "wide" | "standard";
  /** Ask for a description (alt text). Off for decorative photos like the hero. */
  describe?: boolean;
  hint?: string;
}) {
  const inputId = useId();
  const upload = usePhotoUpload(purpose);
  const [problem, setProblem] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    const issue = checkPhoto(file);
    setProblem(issue ?? "");
    if (issue) return;
    upload.mutate(file, {
      onSuccess: (url) => onChange({ url, alt: photo?.alt ?? "" }),
      onError: (e) => setProblem(e.message),
    });
  }

  return (
    <div className={s.photoField}>
      <p className={s.photoLabel} id={`${inputId}-label`}>
        {label}
      </p>
      <div className={`${s.photoFrame} ${shape === "wide" ? s.wide : ""}`}>
        {photo?.url ? (
          // A plain img: uploaded photos are blob: or backend URLs that next/image can't know ahead of time.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.url} alt="" className={s.photoImg} />
        ) : (
          <span className={s.photoEmpty}>No photo yet</span>
        )}
        {upload.isPending && (
          <div className={s.progress} role="progressbar" aria-label="Uploading photo" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(upload.progress * 100)}>
            <span style={{ transform: `scaleX(${upload.progress})` }} />
          </div>
        )}
      </div>
      <div className={s.photoActions}>
        <label htmlFor={inputId} className={s.pick} data-busy={upload.isPending || undefined}>
          {upload.isPending ? "Uploading…" : photo?.url ? "Replace photo" : "Choose photo"}
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="visually-hidden"
          aria-describedby={`${inputId}-label`}
          disabled={upload.isPending}
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <span className={s.photoHint}>{hint ?? "JPG, PNG or WebP, up to 8 MB."}</span>
      </div>
      {problem && (
        <p className={s.saveError} role="alert">
          {problem}
        </p>
      )}
      {describe && photo && (
        <TextField
          label="Describe the photo"
          hint="A short description for people using screen readers, e.g. “New timber deck at the back of a house”."
          value={photo.alt}
          onChange={(e) => onChange({ ...photo, alt: e.target.value })}
        />
      )}
    </div>
  );
}

/** A native modal dialog: traps focus, closes on Escape, returns focus when it closes. */
export function Dialog({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className={s.dialog} aria-labelledby={titleId} onClose={onClose}>
      <div className={s.dialogHead}>
        <h2 id={titleId} className={s.dialogTitle}>
          {title}
        </h2>
        <button type="button" className={s.close} onClick={onClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      {open && children}
    </dialog>
  );
}

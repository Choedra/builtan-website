"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { routes } from "@/config/routes";
import { Button, TextArea, TextField } from "@/features/shared/components/Fields";
import { checkPhoto, type PhotoPurpose } from "../api/photos";
import { usePhotoUpload } from "../hooks/usePhotoUpload";
import type { Photo } from "../types/content";
import { TopBarPortal } from "./topbar";
import s from "./admin.module.css";

export function PageHeader({
  title,
  lede,
  actions,
  inWebsiteSettings = false,
}: {
  title: string;
  /** One line at most. */
  lede?: string;
  /** The page's one primary action, at the end of the top bar. */
  actions?: ReactNode;
  /** Shows "Website" before the title, linking to the list of website pages. */
  inWebsiteSettings?: boolean;
}) {
  return (
    <>
      {/* The breadcrumb in the top bar is the page's only title. */}
      <TopBarPortal slot="title">
        {inWebsiteSettings && (
          <nav aria-label="Breadcrumb" className={s.crumbs}>
            <Link href={routes.dashboard.settings}>Website</Link>
            <span aria-hidden="true">/</span>
          </nav>
        )}
        <h1 className={s.title}>{title}</h1>
      </TopBarPortal>
      {actions && <TopBarPortal slot="actions">{actions}</TopBarPortal>}
      {lede && <p className={s.lede}>{lede}</p>}
    </>
  );
}

/** A friendly empty state: what's missing and what to do next. */
export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className={s.empty}>
      <p className={s.emptyTitle}>{title}</p>
      {text && <p className={s.emptyText}>{text}</p>}
      {action}
    </div>
  );
}

export function Panel({
  title,
  lede,
  action,
  children,
}: {
  title: string;
  lede?: string;
  /** A button for the whole section, shown at the right of its header. */
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section className={s.panel} aria-labelledby={id}>
      <div className={s.panelHead}>
        <div>
          <h2 id={id} className={s.panelTitle}>
            {title}
          </h2>
          {lede && <p className={s.panelLede}>{lede}</p>}
        </div>
        {action}
      </div>
      <div className={s.panelBody}>{children}</div>
    </section>
  );
}

/** A text box that starts at three rows and grows with its text, with no resize handle. */
export function AutoTextArea(props: ComponentProps<typeof TextArea>) {
  const wrap = useRef<HTMLDivElement>(null);
  const fit = useCallback(() => {
    const el = wrap.current?.querySelector("textarea");
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  }, []);
  useLayoutEffect(fit, [fit, props.value]);
  useEffect(() => {
    // Narrower boxes wrap more lines, so refit when the width changes.
    const ro = new ResizeObserver(fit);
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, [fit]);
  return (
    <div ref={wrap} className={s.autoGrow}>
      <TextArea rows={3} {...props} />
    </div>
  );
}

/** An on/off switch. The label is for screen readers; the row around it shows what it controls. */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={s.switch} onClick={() => onChange(!checked)}>
      <span className={s.switchKnob} />
    </button>
  );
}

/** "Save changes" in the top bar, for a form anywhere on the page (linked by its id). */
export function TopBarSave({
  formId,
  dirty,
  pending,
  error,
  invalid = false,
  saved = false,
  savedAt,
  onDiscard,
}: {
  formId: string;
  dirty: boolean;
  pending: boolean;
  error: Error | null;
  /** The last save attempt stopped on fields that need fixing. */
  invalid?: boolean;
  saved?: boolean;
  savedAt?: string;
  onDiscard?: () => void;
}) {
  const confirmed = saved && !dirty && !pending && !error;
  const status = invalid
    ? "Check the highlighted fields"
    : error
      ? "Not saved"
      : pending
        ? ""
        : dirty
          ? "Unsaved changes"
          : confirmed
            ? "✓ Saved"
            : savedAt
              ? `Saved ${formatWhen(savedAt)}`
              : "";
  return (
    <TopBarPortal slot="actions">
      <span className={`${s.topSaveStatus} ${invalid || error ? s.topSaveBad : ""}`} role="status" aria-live="polite">
        {status}
      </span>
      {dirty && onDiscard && !pending && (
        <Button variant="quiet" onClick={onDiscard}>
          Discard
        </Button>
      )}
      <Button type="submit" form={formId} disabled={!dirty || pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </TopBarPortal>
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
  describeHint,
  hint,
}: {
  label: string;
  photo: Photo | null;
  onChange: (photo: Photo) => void;
  purpose: PhotoPurpose;
  shape?: "wide" | "standard" | "square";
  /** Ask for a description (alt text). Off for decorative photos like the hero. */
  describe?: boolean;
  describeHint?: string;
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
      <div className={`${s.photoFrame} ${shape === "wide" ? s.wide : shape === "square" ? s.square : ""}`}>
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
        {/* Always visible on the photo's corner; the hidden file input keeps it keyboard accessible. */}
        <label htmlFor={inputId} className={s.pick} data-busy={upload.isPending || undefined}>
          {upload.isPending ? "Uploading…" : photo?.url ? "Replace photo" : "Choose photo"}
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="visually-hidden"
          aria-describedby={`${inputId}-label ${inputId}-hint`}
          disabled={upload.isPending}
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      <p id={`${inputId}-hint`} className={s.photoHint}>
        {hint ?? "JPG, PNG or WebP, up to 8 MB."}
      </p>
      {problem && (
        <p className={s.saveError} role="alert">
          {problem}
        </p>
      )}
      {describe && photo && (
        <TextField
          label="Describe the photo"
          hint={describeHint ?? "Read aloud to people using screen readers."}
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

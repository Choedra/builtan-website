"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button, TextField } from "@/features/shared/components/Fields";
import { useAboutContent, useUpdateAboutContent } from "../hooks/useAboutContent";
import type { AboutContent, AboutValue, UpdateAboutContentInput } from "../types/content";
import { AutoTextArea, LoadState, Notice, PageHeader, Panel, PhotoField, Switch, TopBarSave, useNotice } from "./parts";
import s from "./admin.module.css";

type Draft = Required<UpdateAboutContentInput>;
type Errors = Partial<Record<"intro" | "focus" | "values", string>>;
type ValueErrors = Record<number, { title?: string; text?: string }>;

const MAX_VALUES = 50;

const toDraft = (about: AboutContent): Draft => ({
  photo: about.photo,
  intro: about.intro,
  focus: about.focus,
  values: about.values,
});

export function AboutPage() {
  const { about, isPending, error, refetch } = useAboutContent();

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="About page"
        lede="The story beside “Your Trusted Home Partner” and your values."
      />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {about && <AboutForm about={about} />}
      </LoadState>
    </>
  );
}

function AboutForm({ about }: { about: AboutContent }) {
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const update = useUpdateAboutContent();
  const { notice, show, clear } = useNotice();
  const [draft, setDraft] = useState<Draft>(() => toDraft(about));
  const [errors, setErrors] = useState<Errors>({});
  const [valueErrors, setValueErrors] = useState<ValueErrors>({});
  /** The one value row that's open for editing. */
  const [open, setOpen] = useState<number | null>(null);
  /** Bumped after a save stops on errors, so the first one is scrolled into view once the page shows it. */
  const [errorTick, setErrorTick] = useState(0);
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(about));
  const invalid = Object.values(errors).some(Boolean) || Object.keys(valueErrors).length > 0;

  useEffect(() => {
    if (!errorTick) return;
    const target =
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? formRef.current?.querySelector<HTMLElement>("[data-error]");
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    target.focus({ preventScroll: true });
  }, [errorTick]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const setValue = (i: number, patch: Partial<AboutValue>) => {
    setDraft((d) => ({ ...d, values: d.values.map((v, j) => (j === i ? { ...v, ...patch } : v)) }));
    setValueErrors((all) => {
      if (!all[i]) return all;
      const mine = { ...all[i] };
      if ("title" in patch) delete mine.title;
      if ("text" in patch) delete mine.text;
      const next = { ...all };
      if (mine.title || mine.text) next[i] = mine;
      else delete next[i];
      return next;
    });
  };

  function addValue() {
    if (draft.values.length >= MAX_VALUES) return;
    set("values", [...draft.values, { title: "", text: "", active: true }]);
    setOpen(draft.values.length);
  }

  function removeValue(i: number) {
    const title = draft.values[i].title.trim();
    if (!window.confirm(`Permanently remove ${title ? `“${title}”` : "this value"}? This can’t be undone once you save.`)) return;
    set("values", draft.values.filter((_, j) => j !== i));
    setValueErrors({});
    setOpen(null);
    show("Value removed. Press “Save changes” to finish.");
  }

  function discard() {
    setDraft(toDraft(about));
    setErrors({});
    setValueErrors({});
    setOpen(null);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    const nextValues: ValueErrors = {};
    if (!draft.intro.trim()) next.intro = "Add a few words about Builtan Home.";
    if (!draft.focus.trim()) next.focus = "Add a second paragraph, or copy the first one here.";
    if (draft.values.length > MAX_VALUES) next.values = `You can have up to ${MAX_VALUES} values.`;
    draft.values.forEach((v, i) => {
      const e: ValueErrors[number] = {};
      if (!v.title.trim()) e.title = "Add a title, or delete this value.";
      if (!v.text.trim()) e.text = "Add a sentence, or delete this value.";
      if (e.title || e.text) nextValues[i] = e;
    });
    setErrors(next);
    setValueErrors(nextValues);

    const firstBadValue = Object.keys(nextValues).map(Number).sort((a, b) => a - b)[0];
    if (Object.keys(next).length || firstBadValue !== undefined) {
      // Paragraph errors come first on the page; otherwise open the first value that needs fixing.
      if (!next.intro && !next.focus && firstBadValue !== undefined) setOpen(firstBadValue);
      setErrorTick((t) => t + 1);
      return;
    }

    update.mutate(draft, {
      onSuccess: (saved) => {
        setDraft(toDraft(saved));
        setOpen(null);
      },
    });
  }

  return (
    <form id={formId} ref={formRef} onSubmit={handleSubmit} noValidate className={s.stack}>
      <TopBarSave
        formId={formId}
        dirty={dirty}
        pending={update.isPending}
        error={update.error}
        invalid={invalid}
        saved={update.isSuccess}
        savedAt={about.updatedAt}
        onDiscard={discard}
      />

      {update.error && (
        <p className={s.problem} role="alert">
          Not saved. {update.error.message}
        </p>
      )}

      <Panel title="Your Trusted Home Partner" lede="The heading stays the same. Change the photo and the two paragraphs.">
        <div className={s.aboutGrid}>
          <div className={s.aboutText}>
            <AutoTextArea label="First paragraph" value={draft.intro} error={errors.intro} onChange={(e) => set("intro", e.target.value)} />
            <AutoTextArea label="Second paragraph" value={draft.focus} error={errors.focus} onChange={(e) => set("focus", e.target.value)} />
          </div>
          <PhotoField
            label="Photo"
            purpose="about"
            photo={draft.photo}
            describeHint="Read aloud to people using screen readers."
            onChange={(photo) => set("photo", photo)}
          />
        </div>
      </Panel>

      <Panel
        title="Our Values"
        lede="Each value has a short title and one sentence. Switch one off to hide it without losing it."
        action={
          <Button variant="quiet" size="sm" disabled={draft.values.length >= MAX_VALUES} onClick={addValue}>
            Add value
          </Button>
        }
      >
        {errors.values && (
          <p className={s.saveError} data-error tabIndex={-1}>
            {errors.values}
          </p>
        )}
        <Notice notice={notice} onDismiss={clear} />
        {draft.values.length === 0 ? (
          <p className={s.saveNote}>No values yet. Use “Add value” to write the first one.</p>
        ) : (
          <ul className={s.valueList}>
            {draft.values.map((value, i) => (
              <ValueItem
                key={i}
                id={`${formId}-value-${i}`}
                value={value}
                errors={valueErrors[i]}
                isOpen={open === i}
                onToggleOpen={() => setOpen(open === i ? null : i)}
                onChange={(patch) => setValue(i, patch)}
                onRemove={() => removeValue(i)}
              />
            ))}
          </ul>
        )}
      </Panel>
    </form>
  );
}

function ValueItem({
  id,
  value,
  errors,
  isOpen,
  onToggleOpen,
  onChange,
  onRemove,
}: {
  id: string;
  value: AboutValue;
  errors?: { title?: string; text?: string };
  isOpen: boolean;
  onToggleOpen: () => void;
  onChange: (patch: Partial<AboutValue>) => void;
  onRemove: () => void;
}) {
  const name = value.title.trim() || "this value";
  return (
    <li className={`${s.valueItem} ${value.active ? "" : s.valueHidden} ${isOpen ? s.valueOpen : ""}`}>
      <div className={s.valueRow2}>
        <span className={s.valueName}>
          <span className={s.valueTitle}>{value.title.trim() || "Untitled value"}</span>
          {!value.active && <span className={`${s.badge} ${s.badgeOff}`}>Hidden</span>}
          {errors && !isOpen && <span className={`${s.badge} ${s.badgeBad}`}>Needs fixing</span>}
        </span>
        <span className={s.valueText}>{value.text.trim() || "No sentence yet"}</span>
        <Switch checked={value.active} onChange={(active) => onChange({ active })} label={`Show ${name} on the website`} />
        <Button variant="quiet" size="sm" aria-expanded={isOpen} aria-controls={id} onClick={onToggleOpen}>
          {isOpen ? "Close" : "Edit"}
        </Button>
      </div>
      {isOpen && (
        <div id={id} className={s.valueEditor}>
          <div className={s.valueRow}>
            <TextField
              label="Title"
              autoFocus
              value={value.title}
              maxLength={80}
              error={errors?.title}
              onChange={(e) => onChange({ title: e.target.value })}
            />
            <TextField
              label="Sentence"
              value={value.text}
              maxLength={300}
              error={errors?.text}
              onChange={(e) => onChange({ text: e.target.value })}
            />
          </div>
          <div className={s.valueEditorActions}>
            <Button variant="quiet" size="sm" onClick={onToggleOpen}>
              Done
            </Button>
            <Button variant="quiet" size="sm" className={s.removeBtn} onClick={onRemove}>
              Delete value
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

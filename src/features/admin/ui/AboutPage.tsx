"use client";

import { useId, useState, type FormEvent } from "react";
import { Button, TextField } from "@/features/shared/components/Fields";
import { useAboutContent, useUpdateAboutContent } from "../hooks/useAboutContent";
import type { AboutContent, AboutValue, UpdateAboutContentInput } from "../types/content";
import {
  Card,
  Cards,
  EditorCard,
  EmptyNote,
  FieldError,
  FieldPair,
  ListRow,
  RowBadge,
  RowEditorActions,
  RowList,
  SaveControls,
  SaveError,
  Switch,
  useScrollToError,
} from "./kit";
import { AutoTextArea, LoadState, Notice, PageHeader, PhotoField, useNotice } from "./parts";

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
      <PageHeader inWebsiteSettings title="About page" lede="The story beside “Your Trusted Home Partner” and your values." />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {about && <AboutForm about={about} />}
      </LoadState>
    </>
  );
}

function AboutForm({ about }: { about: AboutContent }) {
  const formId = useId();
  const update = useUpdateAboutContent();
  const { notice, show, clear } = useNotice();
  const [draft, setDraft] = useState<Draft>(() => toDraft(about));
  const [errors, setErrors] = useState<Errors>({});
  const [valueErrors, setValueErrors] = useState<ValueErrors>({});
  /** The one value row that's open for editing. */
  const [open, setOpen] = useState<number | null>(null);
  const { formRef, scrollToError } = useScrollToError();
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(about));
  const invalid = Object.values(errors).some(Boolean) || Object.keys(valueErrors).length > 0;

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
    update.reset();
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
      return scrollToError();
    }

    update.mutate(draft, {
      onSuccess: (saved) => {
        setDraft(toDraft(saved));
        setOpen(null);
      },
    });
  }

  return (
    <form id={formId} ref={formRef} onSubmit={handleSubmit} noValidate>
      <SaveControls
        formId={formId}
        dirty={dirty}
        pending={update.isPending}
        failed={!!update.error || invalid}
        savedAt={about.updatedAt}
        viewHref="/about"
        onDiscard={discard}
      />
      <Cards>
        {update.error && <SaveError message={update.error.message} />}

        <EditorCard
          title="Your Trusted Home Partner"
          lede="The heading stays the same. Change the photo and the two paragraphs."
          aside={<PhotoField label="Photo" purpose="about" photo={draft.photo} onChange={(photo) => set("photo", photo)} />}
        >
          <AutoTextArea label="First paragraph" value={draft.intro} error={errors.intro} onChange={(e) => set("intro", e.target.value)} />
          <AutoTextArea label="Second paragraph" value={draft.focus} error={errors.focus} onChange={(e) => set("focus", e.target.value)} />
        </EditorCard>

        <Card
          title="Our Values"
          lede="Each value has a short title and one sentence. Switch one off to hide it without losing it."
          action={
            <Button variant="quiet" size="sm" disabled={draft.values.length >= MAX_VALUES} onClick={addValue}>
              Add value
            </Button>
          }
        >
          {errors.values && <FieldError>{errors.values}</FieldError>}
          <Notice notice={notice} onDismiss={clear} />
          {draft.values.length === 0 ? (
            <EmptyNote>No values yet. Use “Add value” to write the first one.</EmptyNote>
          ) : (
            <RowList>
              {draft.values.map((value, i) => {
                const id = `${formId}-value-${i}`;
                const isOpen = open === i;
                const errs = valueErrors[i];
                const name = value.title.trim() || "this value";
                return (
                  <ListRow
                    key={i}
                    title={value.title.trim() || "Untitled value"}
                    text={value.text.trim() || "No sentence yet"}
                    muted={!value.active}
                    badges={
                      <>
                        {!value.active && <RowBadge>Hidden</RowBadge>}
                        {errs && !isOpen && <RowBadge tone="bad">Needs fixing</RowBadge>}
                      </>
                    }
                    open={isOpen}
                    editorId={id}
                    actions={
                      <>
                        <Switch checked={value.active} onChange={(active) => setValue(i, { active })} label={`Show ${name} on the website`} />
                        <Button variant="quiet" size="sm" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? null : i)}>
                          {isOpen ? "Close" : "Edit"}
                        </Button>
                      </>
                    }
                  >
                    <FieldPair>
                      <TextField
                        label="Title"
                        autoFocus
                        value={value.title}
                        maxLength={80}
                        error={errs?.title}
                        onChange={(e) => setValue(i, { title: e.target.value })}
                      />
                      <AutoTextArea
                        label="Sentence"
                        value={value.text}
                        maxLength={300}
                        error={errs?.text}
                        onChange={(e) => setValue(i, { text: e.target.value })}
                      />
                    </FieldPair>
                    <RowEditorActions onDone={() => setOpen(null)} onDelete={() => removeValue(i)} deleteLabel="Delete value" />
                  </ListRow>
                );
              })}
            </RowList>
          )}
        </Card>
      </Cards>
    </form>
  );
}

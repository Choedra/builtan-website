"use client";

import { useState, type FormEvent } from "react";
import { TextArea, TextField } from "@/features/shared/components/Fields";
import { useAboutContent, useUpdateAboutContent } from "../hooks/useAboutContent";
import type { AboutContent, AboutValue, UpdateAboutContentInput } from "../types/content";
import { LoadState, PageHeader, Panel, PhotoField, SaveRow } from "./parts";
import s from "./admin.module.css";

type Draft = Required<UpdateAboutContentInput>;
type Errors = Partial<Record<"intro" | "focus" | "values", string>>;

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
        lede="The story beside “Your Trusted Home Partner” and your three values."
      />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {about && <AboutForm about={about} />}
      </LoadState>
    </>
  );
}

function AboutForm({ about }: { about: AboutContent }) {
  const update = useUpdateAboutContent();
  const [draft, setDraft] = useState<Draft>(() => toDraft(about));
  const [errors, setErrors] = useState<Errors>({});
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(about));

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const setValue = (i: number, patch: Partial<AboutValue>) =>
    set(
      "values",
      draft.values.map((v, j) => (j === i ? { ...v, ...patch } : v)),
    );

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!draft.intro.trim()) next.intro = "Add a few words about Builtan Home.";
    if (!draft.focus.trim()) next.focus = "Add a second sentence, or copy the first one here.";
    if (draft.values.some((v) => !v.title.trim() || !v.text.trim())) next.values = "Give each value a title and a sentence.";
    setErrors(next);
    if (Object.keys(next).length) return;

    update.mutate(draft, { onSuccess: (saved) => setDraft(toDraft(saved)) });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={s.stack}>
      <Panel title="Your Trusted Home Partner" lede="The heading stays the same. Change the photo and the two paragraphs.">
        <PhotoField label="Photo" purpose="about" photo={draft.photo} onChange={(photo) => set("photo", photo)} />
        <TextArea
          label="First paragraph"
          rows={3}
          value={draft.intro}
          error={errors.intro}
          onChange={(e) => set("intro", e.target.value)}
        />
        <TextArea
          label="Second paragraph"
          rows={2}
          value={draft.focus}
          error={errors.focus}
          onChange={(e) => set("focus", e.target.value)}
        />
      </Panel>

      <Panel title="Our Values" lede="Three values, each with a short title and one sentence.">
        {errors.values && <p className={s.saveError}>{errors.values}</p>}
        {draft.values.map((value, i) => (
          <fieldset key={i} className={s.fieldset}>
            <legend className={s.legend}>Value {i + 1}</legend>
            <div className={s.valueRow}>
              <TextField label="Title" value={value.title} maxLength={30} onChange={(e) => setValue(i, { title: e.target.value })} />
              <TextField label="Sentence" value={value.text} maxLength={140} onChange={(e) => setValue(i, { text: e.target.value })} />
            </div>
          </fieldset>
        ))}
      </Panel>

      <SaveRow
        dirty={dirty}
        pending={update.isPending}
        error={update.error}
        savedAt={about.updatedAt}
        onDiscard={() => {
          setDraft(toDraft(about));
          setErrors({});
        }}
      />
    </form>
  );
}

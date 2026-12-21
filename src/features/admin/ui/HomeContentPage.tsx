"use client";

import { useState, type FormEvent } from "react";
import { TextArea, TextField } from "@/features/shared/components/Fields";
import { useHomeContent, useUpdateHomeContent } from "../hooks/useHomeContent";
import type { HomeContent, UpdateHomeContentInput } from "../types/content";
import { LoadState, PageHeader, Panel, PhotoField, SaveRow } from "./parts";
import s from "./admin.module.css";

type Draft = Required<UpdateHomeContentInput>;
type Errors = Partial<Record<"heroLede" | "aboutText" | "values", string>>;

const toDraft = (home: HomeContent): Draft => ({
  heroPhoto: home.heroPhoto,
  heroLede: home.heroLede,
  aboutPhoto: home.aboutPhoto,
  aboutText: home.aboutText,
  values: home.values,
});

export function HomeContentPage() {
  const { home, isPending, error, refetch } = useHomeContent();

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="Home page"
        lede="The photo and words people see first when they open your website."
      />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {home && <HomeForm home={home} />}
      </LoadState>
    </>
  );
}

function HomeForm({ home }: { home: HomeContent }) {
  const update = useUpdateHomeContent();
  const [draft, setDraft] = useState<Draft>(() => toDraft(home));
  const [errors, setErrors] = useState<Errors>({});
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(home));

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!draft.heroLede.trim()) next.heroLede = "Add a short line under the headline.";
    if (!draft.aboutText.trim()) next.aboutText = "Add a few words about Builtan Home.";
    if (draft.values.some((v) => !v.trim())) next.values = "Fill in all three points.";
    setErrors(next);
    if (Object.keys(next).length) return;

    update.mutate(draft, { onSuccess: (saved) => setDraft(toDraft(saved)) });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={s.stack}>
      <Panel title="Top of the page" lede="The headline “Built with Precision. Maintained with Care.” stays as it is.">
        <PhotoField
          label="Main photo"
          purpose="hero"
          shape="wide"
          describe={false}
          hint="A wide landscape photo works best, at least 1800 pixels across."
          photo={draft.heroPhoto}
          onChange={(photo) => set("heroPhoto", photo)}
        />
        <TextField
          label="Line under the headline"
          value={draft.heroLede}
          maxLength={140}
          error={errors.heroLede}
          onChange={(e) => set("heroLede", e.target.value)}
        />
      </Panel>

      <Panel title="About section" lede="The photo and words beside “Your Trusted Home Partner”.">
        <PhotoField
          label="About photo"
          purpose="about"
          photo={draft.aboutPhoto}
          onChange={(photo) => set("aboutPhoto", photo)}
        />
        <TextArea
          label="About text"
          rows={4}
          value={draft.aboutText}
          error={errors.aboutText}
          onChange={(e) => set("aboutText", e.target.value)}
        />
        <fieldset className={s.fieldset}>
          <legend className={s.legend}>On every job we focus on</legend>
          {errors.values && <p className={s.saveError}>{errors.values}</p>}
          <div className={s.threeUp}>
            {draft.values.map((value, i) => (
              <TextField
                key={i}
                label={`Point ${i + 1}`}
                value={value}
                maxLength={40}
                onChange={(e) => set("values", draft.values.map((v, j) => (j === i ? e.target.value : v)))}
              />
            ))}
          </div>
        </fieldset>
      </Panel>

      <SaveRow
        dirty={dirty}
        pending={update.isPending}
        error={update.error}
        savedAt={home.updatedAt}
        onDiscard={() => {
          setDraft(toDraft(home));
          setErrors({});
        }}
      />
    </form>
  );
}

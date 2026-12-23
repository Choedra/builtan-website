"use client";

import { useState, type FormEvent } from "react";
import { Button, Checkbox, TextArea, TextField } from "@/features/shared/components/Fields";
import { useHomeContent, useUpdateHomeContent } from "../hooks/useHomeContent";
import type { HomeContent, HomeValue, UpdateHomeContentInput } from "../types/content";
import { LoadState, Notice, PageHeader, Panel, PhotoField, SaveRow, useNotice } from "./parts";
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
  const { notice, show, clear } = useNotice();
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
    if (draft.values.length > 50) next.values = "You can have up to 50 points.";
    else if (draft.values.some((v) => !v.text.trim())) next.values = "Fill in every point, or remove the empty ones.";
    setErrors(next);
    if (Object.keys(next).length) return;

    update.mutate(draft, { onSuccess: (saved) => setDraft(toDraft(saved)) });
  }

  const setValue = (i: number, patch: Partial<HomeValue>) =>
    set("values", draft.values.map((v, j) => (j === i ? { ...v, ...patch } : v)));

  function removeValue(i: number) {
    const text = draft.values[i].text.trim();
    if (!window.confirm(`Permanently remove ${text ? `“${text}”` : "this point"}? This can’t be undone once you save.`)) return;
    set("values", draft.values.filter((_, j) => j !== i));
    show("Point removed. Press “Save changes” to finish.");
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
          <Notice notice={notice} onDismiss={clear} />
          <div className={s.itemList}>
            {draft.values.length === 0 && <p className={s.saveNote}>No points yet. Add the first one.</p>}
            {draft.values.map((value, i) => (
              <div key={i} className={`${s.fieldset} ${value.active ? "" : s.inactiveItem}`}>
                <TextField
                  label={`Point ${i + 1}`}
                  value={value.text}
                  maxLength={100}
                  onChange={(e) => setValue(i, { text: e.target.value })}
                />
                <div className={s.itemActions}>
                  <Checkbox checked={value.active} onChange={(e) => setValue(i, { active: e.target.checked })}>
                    Shown on the website
                  </Checkbox>
                  <Button variant="quiet" className={s.removeBtn} onClick={() => removeValue(i)} aria-label={`Remove point ${i + 1}`}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className={s.addRow}>
            <Button
              variant="quiet"
              disabled={draft.values.length >= 50}
              onClick={() => set("values", [...draft.values, { text: "", active: true }])}
            >
              Add a point
            </Button>
          </div>
        </fieldset>
      </Panel>

      <SaveRow
        dirty={dirty}
        pending={update.isPending}
        error={update.error}
        savedAt={home.updatedAt}
        saved={update.isSuccess}
        onDiscard={() => {
          setDraft(toDraft(home));
          setErrors({});
        }}
      />
    </form>
  );
}

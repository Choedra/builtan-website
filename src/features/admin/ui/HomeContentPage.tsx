"use client";

import { useId, useState, type FormEvent } from "react";
import { Button, TextField } from "@/features/shared/components/Fields";
import { useHomeContent, useUpdateHomeContent } from "../hooks/useHomeContent";
import type { HomeContent, HomeValue, UpdateHomeContentInput } from "../types/content";
import {
  Cards,
  EditorCard,
  FieldList,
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

type Draft = Required<UpdateHomeContentInput>;
type Errors = Partial<Record<"heroLede" | "aboutText" | "values", string>>;

const MAX_POINTS = 50;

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
      <PageHeader inWebsiteSettings title="Home page" lede="The photo and words people see first when they open your website." />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {home && <HomeForm home={home} />}
      </LoadState>
    </>
  );
}

function HomeForm({ home }: { home: HomeContent }) {
  const formId = useId();
  const update = useUpdateHomeContent();
  const { notice, show, clear } = useNotice();
  const [draft, setDraft] = useState<Draft>(() => toDraft(home));
  const [errors, setErrors] = useState<Errors>({});
  /** Points that still need words, by position. */
  const [emptyPoints, setEmptyPoints] = useState<number[]>([]);
  /** The one point that's open for editing. */
  const [open, setOpen] = useState<number | null>(null);
  const { formRef, scrollToError } = useScrollToError();
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(home));

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const setPoint = (i: number, patch: Partial<HomeValue>) => {
    set("values", draft.values.map((v, j) => (j === i ? { ...v, ...patch } : v)));
    if ("text" in patch) setEmptyPoints((list) => list.filter((j) => j !== i));
  };

  function addPoint() {
    if (draft.values.length >= MAX_POINTS) return;
    set("values", [...draft.values, { text: "", active: true }]);
    setOpen(draft.values.length);
  }

  function removePoint(i: number) {
    const text = draft.values[i].text.trim();
    if (!window.confirm(`Permanently remove ${text ? `“${text}”` : "this point"}? This can’t be undone once you save.`)) return;
    set("values", draft.values.filter((_, j) => j !== i));
    setEmptyPoints([]);
    setOpen(null);
    show("Point removed. Press “Save changes” to finish.");
  }

  function discard() {
    setDraft(toDraft(home));
    setErrors({});
    setEmptyPoints([]);
    setOpen(null);
    update.reset();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!draft.heroLede.trim()) next.heroLede = "Add a short line under the headline.";
    if (!draft.aboutText.trim()) next.aboutText = "Add a few words about Builtan Home.";
    const empty = draft.values.flatMap((v, i) => (v.text.trim() ? [] : [i]));
    if (draft.values.length > MAX_POINTS) next.values = `You can have up to ${MAX_POINTS} points.`;
    else if (empty.length) next.values = "Fill in every point, or remove the empty ones.";
    setErrors(next);
    setEmptyPoints(empty);
    if (Object.keys(next).length) {
      // Fields higher up come first; otherwise open the first empty point.
      if (!next.heroLede && !next.aboutText && empty.length) setOpen(empty[0]);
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
        failed={!!update.error || Object.values(errors).some(Boolean)}
        savedAt={home.updatedAt}
        viewHref="/"
        onDiscard={discard}
      />
      <Cards>
        {update.error && <SaveError message={update.error.message} />}

        <EditorCard
          title="Top of the page"
          lede="The headline “Built with Precision. Maintained with Care.” stays as it is."
          aside={
            <PhotoField
              label="Main photo"
              purpose="hero"
              shape="wide"
              describe={false}
              hint="A wide landscape photo works best, at least 1800 pixels across."
              photo={draft.heroPhoto}
              onChange={(photo) => set("heroPhoto", photo)}
            />
          }
        >
          <AutoTextArea
            label="Line under the headline"
            value={draft.heroLede}
            maxLength={140}
            error={errors.heroLede}
            onChange={(e) => set("heroLede", e.target.value)}
          />
        </EditorCard>

        <EditorCard
          title="About section"
          lede="The photo and words beside “Your Trusted Home Partner”."
          aside={
            <PhotoField
              label="About photo"
              purpose="about"
              photo={draft.aboutPhoto}
              onChange={(photo) => set("aboutPhoto", photo)}
            />
          }
        >
          <AutoTextArea label="About text" value={draft.aboutText} error={errors.aboutText} onChange={(e) => set("aboutText", e.target.value)} />

          <FieldList
            label="On every job we focus on"
            action={
              <Button variant="quiet" size="sm" disabled={draft.values.length >= MAX_POINTS} onClick={addPoint}>
                Add point
              </Button>
            }
          >
            {errors.values && (
              <p className="visually-hidden" data-error tabIndex={-1}>
                {errors.values}
              </p>
            )}
            <Notice notice={notice} onDismiss={clear} />
            {draft.values.length === 0 ? (
              <p>No points yet. Use “Add point” to write the first one.</p>
            ) : (
              <RowList>
                {draft.values.map((point, i) => {
                  const isOpen = open === i;
                  const isEmpty = emptyPoints.includes(i);
                  const name = point.text.trim() || "this point";
                  return (
                    <ListRow
                      key={i}
                      title={point.text.trim() || "Empty point"}
                      muted={!point.active}
                      badges={
                        <>
                          {!point.active && <RowBadge>Hidden</RowBadge>}
                          {isEmpty && !isOpen && <RowBadge tone="bad">Needs words</RowBadge>}
                        </>
                      }
                      open={isOpen}
                      editorId={`${formId}-point-${i}`}
                      actions={
                        <>
                          <Switch checked={point.active} onChange={(active) => setPoint(i, { active })} label={`Show ${name} on the website`} />
                          <Button
                            variant="quiet"
                            size="sm"
                            aria-expanded={isOpen}
                            aria-controls={`${formId}-point-${i}`}
                            onClick={() => setOpen(isOpen ? null : i)}
                          >
                            {isOpen ? "Close" : "Edit"}
                          </Button>
                        </>
                      }
                    >
                      <TextField
                        label="Point"
                        autoFocus
                        value={point.text}
                        maxLength={100}
                        error={isEmpty ? "Add a few words, or delete this point." : undefined}
                        onChange={(e) => setPoint(i, { text: e.target.value })}
                      />
                      <RowEditorActions onDone={() => setOpen(null)} onDelete={() => removePoint(i)} deleteLabel="Delete point" />
                    </ListRow>
                  );
                })}
              </RowList>
            )}
          </FieldList>
        </EditorCard>
      </Cards>
    </form>
  );
}

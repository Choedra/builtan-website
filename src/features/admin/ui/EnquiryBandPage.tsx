"use client";

import { useState, type FormEvent } from "react";
import { Checkbox, TextField } from "@/features/shared/components/Fields";
import { useEnquiryBand, useUpdateEnquiryBand } from "../hooks/useEnquiryBand";
import type { EnquiryBand, UpdateEnquiryBandInput } from "../types/content";
import { LoadState, PageHeader, Panel, SaveRow } from "./parts";
import s from "./admin.module.css";

type Draft = Required<UpdateEnquiryBandInput>;
type Errors = Partial<Record<keyof Draft, string>>;

const toDraft = ({ heading, text, active }: EnquiryBand): Draft => ({ heading, text, active });

export function EnquiryBandPage() {
  const { band, isPending, error, refetch } = useEnquiryBand();

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="Enquiry band"
        lede="The coloured band near the bottom of most pages, with the “Request a quote” button."
      />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {band && <BandForm band={band} />}
      </LoadState>
    </>
  );
}

function BandForm({ band }: { band: EnquiryBand }) {
  const update = useUpdateEnquiryBand();
  const [draft, setDraft] = useState<Draft>(() => toDraft(band));
  const [errors, setErrors] = useState<Errors>({});
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(band));
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!draft.heading.trim()) next.heading = "Add a heading.";
    if (!draft.text.trim()) next.text = "Add a line under the heading.";
    setErrors(next);
    if (Object.keys(next).length) return;

    update.mutate(
      { heading: draft.heading.trim(), text: draft.text.trim(), active: draft.active },
      { onSuccess: (saved) => setDraft(toDraft(saved)) },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={s.stack}>
      <Panel title="Wording">
        <TextField label="Heading" value={draft.heading} maxLength={50} error={errors.heading} onChange={(e) => set("heading", e.target.value)} />
        <TextField label="Line under the heading" value={draft.text} maxLength={140} error={errors.text} onChange={(e) => set("text", e.target.value)} />
      </Panel>

      <Panel title="Visibility" lede="Switch the band off to hide it on every page. Your wording is kept.">
        <Checkbox checked={draft.active} onChange={(e) => set("active", e.target.checked)}>
          Show this band on the website
        </Checkbox>
      </Panel>

      <section aria-label="Preview">
        <p className={s.previewLabel}>Preview</p>
        <div className={s.bandPreview}>
          <div>
            <p className={s.bandHeading}>{draft.heading || "Heading"}</p>
            <p>{draft.text || "Line under the heading"}</p>
          </div>
          <span className={s.bandButton}>Request a quote</span>
        </div>
      </section>

      <SaveRow
        dirty={dirty}
        pending={update.isPending}
        error={update.error}
        savedAt={band.updatedAt}
        saved={update.isSuccess}
        onDiscard={() => {
          setDraft(toDraft(band));
          setErrors({});
        }}
      />
    </form>
  );
}

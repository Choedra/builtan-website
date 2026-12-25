"use client";

import { useId, useState, type FormEvent } from "react";
import { CtaBandView } from "@/components/CtaBand";
import { TextField } from "@/features/shared/components/Fields";
import { useEnquiryBand, useUpdateEnquiryBand } from "../hooks/useEnquiryBand";
import type { EnquiryBand, UpdateEnquiryBandInput } from "../types/content";
import { Cards, EditorCard, PreviewPanel, SaveControls, SaveError, SwitchField, useScrollToError } from "./kit";
import { LoadState, PageHeader } from "./parts";

type Draft = Required<UpdateEnquiryBandInput>;
type Errors = Partial<Record<keyof Draft, string>>;

const toDraft = ({ heading, text, active }: EnquiryBand): Draft => ({ heading, text, active });

export function EnquiryBandPage() {
  const { band, isPending, error, refetch } = useEnquiryBand();

  return (
    <>
      <PageHeader inWebsiteSettings title="Enquiry band" lede="The coloured band with the “Request a quote” button, near the bottom of most pages." />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {band && <BandForm band={band} />}
      </LoadState>
    </>
  );
}

function BandForm({ band }: { band: EnquiryBand }) {
  const formId = useId();
  const update = useUpdateEnquiryBand();
  const [draft, setDraft] = useState<Draft>(() => toDraft(band));
  const [errors, setErrors] = useState<Errors>({});
  const { formRef, scrollToError } = useScrollToError();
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
    if (Object.keys(next).length) return scrollToError();

    update.mutate(
      { heading: draft.heading.trim(), text: draft.text.trim(), active: draft.active },
      { onSuccess: (saved) => setDraft(toDraft(saved)) },
    );
  }

  return (
    <form id={formId} ref={formRef} onSubmit={handleSubmit} noValidate>
      <SaveControls
        formId={formId}
        dirty={dirty}
        pending={update.isPending}
        failed={!!update.error || Object.values(errors).some(Boolean)}
        savedAt={band.updatedAt}
        viewHref="/"
        onDiscard={() => {
          setDraft(toDraft(band));
          setErrors({});
          update.reset();
        }}
      />
      <Cards>
        {update.error && <SaveError message={update.error.message} />}
        <EditorCard
          title="Enquiry band"
          lede="The words on the band, and whether it shows on the website."
          aside={
            <PreviewPanel hidden={!draft.active} siteWidth={640}>
              <CtaBandView heading={draft.heading || "Heading"} text={draft.text || "Line under the heading"} />
            </PreviewPanel>
          }
        >
          <TextField label="Heading" value={draft.heading} maxLength={50} error={errors.heading} onChange={(e) => set("heading", e.target.value)} />
          <TextField label="Line under the heading" value={draft.text} maxLength={140} error={errors.text} onChange={(e) => set("text", e.target.value)} />
          <SwitchField
            label="Show on the website"
            hint="Switch off to hide the band on every page. Your wording is kept."
            checked={draft.active}
            onChange={(active) => set("active", active)}
          />
        </EditorCard>
      </Cards>
    </form>
  );
}

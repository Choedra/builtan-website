"use client";

import { useId, useState, type FormEvent } from "react";
import { FooterView } from "@/components/Footer";
import { TextField, isEmail } from "@/features/shared/components/Fields";
import { useBusinessDetails, useUpdateBusinessDetails } from "../hooks/useBusinessDetails";
import type { BusinessDetails, UpdateBusinessDetailsInput } from "../types/content";
import { Cards, EditorCard, PreviewPanel, SaveControls, SaveError, useScrollToError } from "./kit";
import { LoadState, PageHeader } from "./parts";

type Draft = Required<UpdateBusinessDetailsInput>;
type Errors = Partial<Record<keyof Draft, string>>;

const toDraft = ({ phone, email, location }: BusinessDetails): Draft => ({ phone, email, location });

export function BusinessDetailsPage() {
  const { business, isPending, error, refetch } = useBusinessDetails();

  return (
    <>
      <PageHeader inWebsiteSettings title="Contact details" lede="Shown in the header, the footer and on the Contact page." />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {business && <DetailsForm business={business} />}
      </LoadState>
    </>
  );
}

function DetailsForm({ business }: { business: BusinessDetails }) {
  const formId = useId();
  const update = useUpdateBusinessDetails();
  const [draft, setDraft] = useState<Draft>(() => toDraft(business));
  const [errors, setErrors] = useState<Errors>({});
  const { formRef, scrollToError } = useScrollToError();
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(business));
  const set = (key: keyof Draft, value: string) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function discard() {
    setDraft(toDraft(business));
    setErrors({});
    update.reset();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!/^\+?\d{8,12}$/.test(draft.phone.replace(/[\s()-]/g, ""))) next.phone = "Enter a phone number, e.g. 0414 065 668.";
    if (!isEmail(draft.email)) next.email = "Enter an email address, e.g. service@builtan.com.au.";
    if (!draft.location.trim()) next.location = "Add where you work, e.g. Perth, Western Australia.";
    setErrors(next);
    if (Object.keys(next).length) return scrollToError();

    const input = { phone: draft.phone.trim(), email: draft.email.trim(), location: draft.location.trim() };
    update.mutate(input, { onSuccess: (saved) => setDraft(toDraft(saved)) });
  }

  return (
    <form id={formId} ref={formRef} onSubmit={handleSubmit} noValidate>
      <SaveControls
        formId={formId}
        dirty={dirty}
        pending={update.isPending}
        failed={!!update.error || Object.values(errors).some(Boolean)}
        savedAt={business.updatedAt}
        viewHref="/contact"
        onDiscard={discard}
      />
      <Cards>
        {update.error && <SaveError message={update.error.message} />}
        <EditorCard
          title="How customers reach you"
          lede="The preview shows the website footer as you type."
          aside={
            <PreviewPanel siteWidth={420}>
              <FooterView phone={draft.phone} email={draft.email} location={draft.location} stacked />
            </PreviewPanel>
          }
        >
          <TextField
            label="Phone"
            type="tel"
            autoComplete="tel"
            value={draft.phone}
            error={errors.phone}
            onChange={(e) => set("phone", e.target.value)}
          />
          <TextField
            label="Email"
            type="email"
            spellCheck={false}
            value={draft.email}
            error={errors.email}
            onChange={(e) => set("email", e.target.value)}
          />
          <TextField label="Location" value={draft.location} error={errors.location} onChange={(e) => set("location", e.target.value)} />
        </EditorCard>
      </Cards>
    </form>
  );
}

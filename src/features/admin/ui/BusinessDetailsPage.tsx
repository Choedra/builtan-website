"use client";

import { useState, type FormEvent } from "react";
import { TextField, isEmail } from "@/features/shared/components/Fields";
import { useBusinessDetails, useUpdateBusinessDetails } from "../hooks/useBusinessDetails";
import type { BusinessDetails, UpdateBusinessDetailsInput } from "../types/content";
import { LoadState, PageHeader, Panel, SaveRow } from "./parts";
import s from "./admin.module.css";

type Draft = Required<UpdateBusinessDetailsInput>;
type Errors = Partial<Record<keyof Draft, string>>;

const toDraft = ({ phone, email, location }: BusinessDetails): Draft => ({ phone, email, location });

export function BusinessDetailsPage() {
  const { business, isPending, error, refetch } = useBusinessDetails();

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="Contact details"
        lede="Shown in the header, the footer and on the Contact page."
      />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {business && <DetailsForm business={business} />}
      </LoadState>
    </>
  );
}

function DetailsForm({ business }: { business: BusinessDetails }) {
  const update = useUpdateBusinessDetails();
  const [draft, setDraft] = useState<Draft>(() => toDraft(business));
  const [errors, setErrors] = useState<Errors>({});
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(business));
  const set = (key: keyof Draft, value: string) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!/^\+?\d{8,12}$/.test(draft.phone.replace(/[\s()-]/g, ""))) next.phone = "Enter a phone number, e.g. 0414 065 668.";
    if (!isEmail(draft.email)) next.email = "Enter an email address, e.g. service@builtan.com.au.";
    if (!draft.location.trim()) next.location = "Add where you work, e.g. Perth, Western Australia.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const input = { phone: draft.phone.trim(), email: draft.email.trim(), location: draft.location.trim() };
    update.mutate(input, { onSuccess: (saved) => setDraft(toDraft(saved)) });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={s.stack}>
      <Panel title="How customers reach you">
        <div className={s.twoUp}>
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
        </div>
        <TextField label="Location" value={draft.location} error={errors.location} onChange={(e) => set("location", e.target.value)} />
      </Panel>
      <SaveRow
        dirty={dirty}
        pending={update.isPending}
        error={update.error}
        savedAt={business.updatedAt}
        saved={update.isSuccess}
        onDiscard={() => {
          setDraft(toDraft(business));
          setErrors({});
        }}
      />
    </form>
  );
}

"use client";

import { useId, useState, type FormEvent } from "react";
import { routes } from "@/config/routes";
import { useSession } from "@/features/auth/hooks/useSession";
import { Button, TextField } from "@/features/shared/components/Fields";
import { useProfile, useUpdateProfile } from "../hooks/useUsers";
import type { UserView } from "../types/users";
import { Cards, LinkButton, SaveControls, SaveError, SettingsSection, SwitchField, useScrollToError } from "./kit";
import { LoadState, PageHeader, PhotoField } from "./parts";

type Draft = {
  name: string;
  phone: string;
  address: string;
  photoUrl: string;
  hideEmail: boolean;
  hidePhone: boolean;
  hideAddress: boolean;
};

const toDraft = (p: UserView): Draft => ({
  name: p.name,
  phone: p.phone ?? "",
  address: p.address ?? "",
  photoUrl: p.photoUrl ?? "",
  hideEmail: p.hideEmail,
  hidePhone: p.hidePhone,
  hideAddress: p.hideAddress,
});

export function ProfilePage() {
  const { profile, isPending, error, refetch } = useProfile();
  return (
    <>
      <PageHeader title="My profile" lede="Your photo and contact details." />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {profile && <ProfileForm profile={profile} />}
      </LoadState>
    </>
  );
}

function ProfileForm({ profile }: { profile: UserView }) {
  const formId = useId();
  const { user } = useSession();
  const update = useUpdateProfile();
  const [draft, setDraft] = useState<Draft>(() => toDraft(profile));
  const [nameError, setNameError] = useState("");
  const { formRef, scrollToError } = useScrollToError();
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(profile));
  const isClient = user?.role === "client";
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  function discard() {
    setDraft(toDraft(profile));
    setNameError("");
    update.reset();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) {
      setNameError("Enter your name.");
      return scrollToError();
    }
    setNameError("");
    update.mutate({ ...draft, name: draft.name.trim() }, { onSuccess: (saved) => setDraft(toDraft(saved)) });
  }

  return (
    <form id={formId} ref={formRef} onSubmit={handleSubmit} noValidate>
      <SaveControls
        formId={formId}
        dirty={dirty}
        pending={update.isPending}
        failed={!!update.error || !!nameError}
        savedAt={profile.updatedAt}
        onDiscard={discard}
      />
      <Cards>
        {update.error && <SaveError message={update.error.message} />}

        <SettingsSection title="Photo" help="A square photo of your face works best.">
          <PhotoField
            label="Profile photo"
            purpose="profile"
            shape="square"
            describe={false}
            hint="JPG, PNG or WebP, up to 8 MB."
            photo={draft.photoUrl ? { url: draft.photoUrl, alt: "" } : null}
            onChange={(photo) => set("photoUrl", photo.url)}
          />
          {draft.photoUrl && (
            <div>
              <Button variant="quiet" size="sm" onClick={() => set("photoUrl", "")}>
                Remove photo
              </Button>
            </div>
          )}
        </SettingsSection>

        <SettingsSection title="Details" help="Your email is how you sign in, so it can’t be changed here.">
          <TextField
            label="Full name"
            value={draft.name}
            maxLength={120}
            error={nameError}
            onChange={(e) => {
              set("name", e.target.value);
              setNameError("");
            }}
          />
          <TextField label="Email" value={profile.email ?? ""} readOnly />
          <TextField label="Phone" type="tel" value={draft.phone} maxLength={40} onChange={(e) => set("phone", e.target.value)} />
          <TextField label="Address" value={draft.address} maxLength={255} onChange={(e) => set("address", e.target.value)} />
        </SettingsSection>

        {isClient && (
          <SettingsSection title="Privacy" help="Choose what Builtan Home staff can see. Hidden details show as “Hidden by the client”.">
            <SwitchField label="Hide my email address" checked={draft.hideEmail} onChange={(on) => set("hideEmail", on)} />
            <SwitchField label="Hide my phone number" checked={draft.hidePhone} onChange={(on) => set("hidePhone", on)} />
            <SwitchField label="Hide my address" checked={draft.hideAddress} onChange={(on) => set("hideAddress", on)} />
          </SettingsSection>
        )}

        <SettingsSection title="Password" help="Choose a new password for signing in.">
          <LinkButton href={routes.changePassword}>Change my password</LinkButton>
        </SettingsSection>
      </Cards>
    </form>
  );
}

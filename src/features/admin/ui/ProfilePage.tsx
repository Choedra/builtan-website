"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { routes } from "@/config/routes";
import { useSession } from "@/features/auth/hooks/useSession";
import { Checkbox, TextField } from "@/features/shared/components/Fields";
import { useProfile, useUpdateProfile } from "../hooks/useUsers";
import type { UserView } from "../types/users";
import { LoadState, PageHeader, Panel, PhotoField, SaveRow } from "./parts";
import s from "./admin.module.css";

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
  const { user } = useSession();
  const update = useUpdateProfile();
  const [draft, setDraft] = useState<Draft>(() => toDraft(profile));
  const [nameError, setNameError] = useState("");
  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(profile));
  const isClient = user?.role === "client";
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim()) {
      setNameError("Enter your name.");
      return;
    }
    setNameError("");
    update.mutate({ ...draft, name: draft.name.trim() }, { onSuccess: (saved) => setDraft(toDraft(saved)) });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={s.stack}>
      <Panel title="Photo">
        <PhotoField
          label="Profile photo"
          purpose="profile"
          describe={false}
          hint="A square photo of your face works best. JPG, PNG or WebP, up to 8 MB."
          photo={draft.photoUrl ? { url: draft.photoUrl, alt: "" } : null}
          onChange={(photo) => set("photoUrl", photo.url)}
        />
        {draft.photoUrl && (
          <button type="button" className={s.removeBtn} onClick={() => set("photoUrl", "")}>
            Remove photo
          </button>
        )}
      </Panel>

      <Panel title="Details" lede="Your email is how you sign in, so it can’t be changed here.">
        <TextField label="Full name" value={draft.name} maxLength={120} error={nameError} onChange={(e) => set("name", e.target.value)} />
        <TextField label="Email" value={profile.email ?? ""} readOnly />
        <TextField label="Phone" type="tel" value={draft.phone} maxLength={40} onChange={(e) => set("phone", e.target.value)} />
        <TextField label="Address" value={draft.address} maxLength={255} onChange={(e) => set("address", e.target.value)} />
      </Panel>

      {isClient && (
        <Panel title="Privacy" lede="Choose what Builtan Home staff can see. Hidden details show as “Hidden by the client”.">
          <Checkbox checked={draft.hideEmail} onChange={(e) => set("hideEmail", e.target.checked)}>Hide my email address</Checkbox>
          <Checkbox checked={draft.hidePhone} onChange={(e) => set("hidePhone", e.target.checked)}>Hide my phone number</Checkbox>
          <Checkbox checked={draft.hideAddress} onChange={(e) => set("hideAddress", e.target.checked)}>Hide my address</Checkbox>
        </Panel>
      )}

      <Panel title="Password">
        <p>
          <Link href={routes.changePassword} className={s.pick} style={{ display: "inline-flex" }}>
            Change my password
          </Link>
        </p>
      </Panel>

      <SaveRow
        dirty={dirty}
        pending={update.isPending}
        error={update.error}
        savedAt={profile.updatedAt}
        saved={update.isSuccess}
        onDiscard={() => {
          setDraft(toDraft(profile));
          setNameError("");
        }}
      />
    </form>
  );
}

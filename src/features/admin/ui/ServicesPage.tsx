"use client";

import { useState, type FormEvent } from "react";
import { Button, TextArea, TextField } from "@/features/shared/components/Fields";
import { useServices, useUpdateService } from "../hooks/useServices";
import type { Photo, ServiceContent } from "../types/content";
import { Dialog, LoadState, PageHeader, PhotoField, formatWhen } from "./parts";
import s from "./admin.module.css";

export function ServicesPage() {
  const { services, isPending, error, refetch } = useServices();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = services.find((sv) => sv.id === editingId) ?? null;

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="Services"
        lede="Your six services, in the order they appear on the website. Edit the words or photo for any of them."
      />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        <ul className={s.rows}>
          {services.map((service) => (
            <li key={service.id} className={s.row}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={service.photo.url} alt="" className={s.thumb} />
              <div className={s.rowText}>
                <h2 className={s.rowTitle}>{service.name}</h2>
                <p className={s.rowBody}>{service.text}</p>
                <p className={s.meta}>Last saved {formatWhen(service.updatedAt)}</p>
              </div>
              <Button variant="quiet" onClick={() => setEditingId(service.id)} aria-label={`Edit ${service.name}`}>
                Edit
              </Button>
            </li>
          ))}
        </ul>
      </LoadState>

      <Dialog open={!!editing} onClose={() => setEditingId(null)} title={editing ? `Edit ${editing.name}` : "Edit service"}>
        {editing && <ServiceForm service={editing} onDone={() => setEditingId(null)} />}
      </Dialog>
    </>
  );
}

type Errors = Partial<Record<"name" | "text" | "short", string>>;

function ServiceForm({ service, onDone }: { service: ServiceContent; onDone: () => void }) {
  const update = useUpdateService();
  const [name, setName] = useState(service.name);
  const [short, setShort] = useState(service.short);
  const [text, setText] = useState(service.text);
  const [photo, setPhoto] = useState<Photo>(service.photo);
  const [errors, setErrors] = useState<Errors>({});
  const clear = (key: keyof Errors) => setErrors((e) => ({ ...e, [key]: undefined }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Give the service a name.";
    if (!short.trim()) next.short = "Add a short name for the quote link.";
    if (!text.trim()) next.text = "Add a sentence about this service.";
    setErrors(next);
    if (Object.keys(next).length) return;

    update.mutate(
      { id: service.id, input: { name: name.trim(), short: short.trim(), text: text.trim(), photo } },
      { onSuccess: onDone },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={s.dialogBody}>
      <TextField label="Service name" value={name} maxLength={40} error={errors.name} onChange={(e) => { setName(e.target.value); clear("name"); }} />
      <TextArea label="Description" rows={3} value={text} maxLength={200} error={errors.text} onChange={(e) => { setText(e.target.value); clear("text"); }} />
      <TextField
        label="Short name"
        hint={`Shown on the button “Get a quote for ${short || "…"}”.`}
        value={short}
        maxLength={30}
        error={errors.short}
        onChange={(e) => { setShort(e.target.value); clear("short"); }}
      />
      <PhotoField label="Photo" purpose="service" photo={photo} onChange={setPhoto} />
      {update.error && (
        <p className={s.saveError} role="alert">
          Not saved. {update.error.message}
        </p>
      )}
      <div className={s.dialogActions}>
        <Button variant="quiet" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? "Saving…" : "Save service"}
        </Button>
      </div>
    </form>
  );
}

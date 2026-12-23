"use client";

import { useState, type FormEvent } from "react";
import { Button, TextArea, TextField } from "@/features/shared/components/Fields";
import { useCreateService, useDeleteService, useServices, useUpdateService } from "../hooks/useServices";
import type { Photo, ServiceContent } from "../types/content";
import { ActiveBadge, Dialog, LoadState, Notice, PageHeader, PhotoField, formatWhen, useNotice } from "./parts";
import s from "./admin.module.css";

type Editing = { mode: "add" } | { mode: "edit"; service: ServiceContent } | null;

export function ServicesPage() {
  const { services, isPending, error, refetch } = useServices();
  const [editing, setEditing] = useState<Editing>(null);
  const { notice, show, clear } = useNotice();
  const update = useUpdateService();
  const remove = useDeleteService();
  const busy = update.isPending || remove.isPending;

  function toggle(service: ServiceContent) {
    const active = !service.active;
    update.mutate(
      { id: service.id, input: { active } },
      {
        onSuccess: () => show(active ? `${service.name} is now shown on the website.` : `${service.name} is now hidden from the website.`),
        onError: (e) => show(`Not saved. ${e.message}`, "error"),
      },
    );
  }

  function destroy(service: ServiceContent) {
    if (!window.confirm(`Permanently delete ${service.name}? This can’t be undone.`)) return;
    remove.mutate(service.id, {
      onSuccess: () => show(`${service.name} was deleted.`),
      onError: (e) => show(`Not deleted. ${e.message}`, "error"),
    });
  }

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="Services"
        lede="The services on your website. Add new ones, edit the words or photo, hide one without losing it, or delete it for good."
        actions={
          <Button variant="gold" onClick={() => setEditing({ mode: "add" })}>
            Add service
          </Button>
        }
      />
      <Notice notice={notice} onDismiss={clear} />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {services.length === 0 ? (
          <div className={s.empty}>
            <p>No services yet. Add the first one.</p>
          </div>
        ) : (
          <ul className={s.rows}>
            {services.map((service) => (
              <li key={service.id} className={`${s.row} ${service.active ? "" : s.inactiveItem}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={service.photo.url} alt="" className={s.thumb} />
                <div className={s.rowText}>
                  <h2 className={s.rowTitle}>
                    {service.name} <ActiveBadge active={service.active} />
                  </h2>
                  <p className={s.rowBody}>{service.text}</p>
                  <p className={s.meta}>Last saved {formatWhen(service.updatedAt)}</p>
                </div>
                <div className={s.itemActions}>
                  <Button variant="quiet" onClick={() => setEditing({ mode: "edit", service })} aria-label={`Edit ${service.name}`}>
                    Edit
                  </Button>
                  <Button variant="quiet" disabled={busy} onClick={() => toggle(service)} aria-label={`${service.active ? "Deactivate" : "Activate"} ${service.name}`}>
                    {service.active ? "Deactivate" : "Activate"}
                  </Button>
                  <Button variant="quiet" className={s.removeBtn} disabled={busy} onClick={() => destroy(service)} aria-label={`Delete ${service.name}`}>
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </LoadState>

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.mode === "edit" ? `Edit ${editing.service.name}` : "Add a service"}
      >
        {editing && (
          <ServiceForm
            service={editing.mode === "edit" ? editing.service : null}
            onDone={(message) => {
              show(message);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>
    </>
  );
}

type Errors = Partial<Record<"name" | "text" | "short" | "photo", string>>;

function ServiceForm({ service, onDone, onCancel }: { service: ServiceContent | null; onDone: (message: string) => void; onCancel: () => void }) {
  const update = useUpdateService();
  const create = useCreateService();
  const save = service ? update : create;
  const [name, setName] = useState(service?.name ?? "");
  const [short, setShort] = useState(service?.short ?? "");
  const [text, setText] = useState(service?.text ?? "");
  const [photo, setPhoto] = useState<Photo | null>(service?.photo ?? null);
  const [errors, setErrors] = useState<Errors>({});
  const clear = (key: keyof Errors) => setErrors((e) => ({ ...e, [key]: undefined }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Give the service a name.";
    if (!short.trim()) next.short = "Add a short name for the quote link.";
    if (!text.trim()) next.text = "Add a sentence about this service.";
    if (!photo) next.photo = "Choose a photo for this service.";
    setErrors(next);
    if (!photo || Object.keys(next).length) return;

    const input = { name: name.trim(), short: short.trim(), text: text.trim(), photo };
    if (service) update.mutate({ id: service.id, input }, { onSuccess: () => onDone(`Saved. ${input.name} is updated on the website.`) });
    else create.mutate(input, { onSuccess: () => onDone(`Service added. ${input.name} is now on the website.`) });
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
      <PhotoField label="Photo" purpose="service" photo={photo} onChange={(p) => { setPhoto(p); clear("photo"); }} />
      {errors.photo && <p className={s.saveError}>{errors.photo}</p>}
      {save.error && (
        <p className={s.saveError} role="alert">
          Not saved. {save.error.message}
        </p>
      )}
      <div className={s.dialogActions}>
        <Button variant="quiet" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : service ? "Save service" : "Add service"}
        </Button>
      </div>
    </form>
  );
}

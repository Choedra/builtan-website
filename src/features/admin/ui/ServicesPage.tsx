"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button, TextField } from "@/features/shared/components/Fields";
import { useCreateService, useDeleteService, useServices, useUpdateService } from "../hooks/useServices";
import type { Photo, ServiceContent } from "../types/content";
import {
  EditorColumns,
  FieldError,
  ListRow,
  RowBadge,
  RowEditorActions,
  RowList,
  SaveButton,
  SaveError,
  Stack,
  Switch,
  ViewPageLink,
  useLeaveWarning,
  formatSaved,
  useScrollToError,
} from "./kit";
import { AutoTextArea, EmptyState, LoadState, Notice, PageHeader, PhotoField, useNotice } from "./parts";

/** Which row is open: a service's id, or "new" for the one being added. */
type Open = string | "new" | null;

export function ServicesPage() {
  const { services, isPending, error, refetch } = useServices();
  const [open, setOpen] = useState<Open>(null);
  /** The open row has changes that aren't saved. */
  const [openDirty, setOpenDirty] = useState(false);
  const { notice, show, clear } = useNotice();
  const update = useUpdateService();
  const remove = useDeleteService();
  const busy = update.isPending || remove.isPending;

  /** One row open at a time: ask before dropping unsaved changes in the row that's open. */
  function openRow(next: Open) {
    if (openDirty && next !== open && !window.confirm("Discard the changes you haven’t saved?")) return;
    setOpenDirty(false);
    setOpen(next);
  }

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
      onSuccess: () => {
        setOpen(null);
        setOpenDirty(false);
        show(`${service.name} was deleted.`);
      },
      onError: (e) => show(`Not deleted. ${e.message}`, "error"),
    });
  }

  const done = (message: string) => {
    show(message);
    setOpen(null);
    setOpenDirty(false);
  };

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="Services"
        lede="The services on your website. Hide one without losing it, or delete it for good."
        actions={
          <>
            <ViewPageLink href="/services" />
            <Button variant="gold" onClick={() => openRow("new")}>
              Add service
            </Button>
          </>
        }
      />
      <Notice notice={notice} onDismiss={clear} />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {services.length === 0 && open !== "new" ? (
          <EmptyState
            title="No services yet"
            text="Services appear on your Home and Services pages. Add the first one to get started."
            action={
              <Button variant="gold" onClick={() => openRow("new")}>
                Add service
              </Button>
            }
          />
        ) : (
          <RowList>
            {open === "new" && (
              <ListRow title="New service" open editorId="service-new" actions={null}>
                <ServiceForm service={null} onDirtyChange={setOpenDirty} onDone={done} onCancel={() => openRow(null)} />
              </ListRow>
            )}
            {services.map((service) => {
              const isOpen = open === service.id;
              return (
                <ListRow
                  key={service.id}
                  thumb={service.photo.url}
                  title={service.name}
                  text={service.text}
                  muted={!service.active}
                  badges={!service.active && <RowBadge>Hidden</RowBadge>}
                  open={isOpen}
                  editorId={`service-${service.id}`}
                  actions={
                    <>
                      <Switch checked={service.active} disabled={busy} onChange={() => toggle(service)} label={`Show ${service.name} on the website`} />
                      <Button
                        variant="quiet"
                        size="sm"
                        aria-expanded={isOpen}
                        aria-controls={`service-${service.id}`}
                        aria-label={`${isOpen ? "Close" : "Edit"} ${service.name}`}
                        onClick={() => openRow(isOpen ? null : service.id)}
                      >
                        {isOpen ? "Close" : "Edit"}
                      </Button>
                    </>
                  }
                >
                  <ServiceForm
                    service={service}
                    onDirtyChange={setOpenDirty}
                    onDone={done}
                    onCancel={() => openRow(null)}
                    onDelete={() => destroy(service)}
                  />
                </ListRow>
              );
            })}
          </RowList>
        )}
      </LoadState>
    </>
  );
}

type Errors = Partial<Record<"name" | "text" | "short" | "photo", string>>;

function ServiceForm({
  service,
  onDirtyChange,
  onDone,
  onCancel,
  onDelete,
}: {
  service: ServiceContent | null;
  onDirtyChange: (dirty: boolean) => void;
  onDone: (message: string) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const update = useUpdateService();
  const create = useCreateService();
  const save = service ? update : create;
  const [name, setName] = useState(service?.name ?? "");
  const [short, setShort] = useState(service?.short ?? "");
  const [text, setText] = useState(service?.text ?? "");
  const [photo, setPhoto] = useState<Photo | null>(service?.photo ?? null);
  const [errors, setErrors] = useState<Errors>({});
  const { formRef, scrollToError } = useScrollToError();
  const clear = (key: keyof Errors) => setErrors((e) => ({ ...e, [key]: undefined }));

  const dirty = service
    ? name !== service.name || short !== service.short || text !== service.text || JSON.stringify(photo) !== JSON.stringify(service.photo)
    : !!(name || short || text || photo);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);
  const leaveDialog = useLeaveWarning(dirty && !save.isPending);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Give the service a name.";
    if (!short.trim()) next.short = "Add a short name for the quote link.";
    if (!text.trim()) next.text = "Add a sentence about this service.";
    if (!photo) next.photo = "Choose a photo for this service.";
    setErrors(next);
    if (!photo || Object.keys(next).length) return scrollToError();

    const input = { name: name.trim(), short: short.trim(), text: text.trim(), photo };
    if (service) update.mutate({ id: service.id, input }, { onSuccess: () => onDone(`Saved. ${input.name} is updated on the website.`) });
    else create.mutate(input, { onSuccess: () => onDone(`Service added. ${input.name} is now on the website.`) });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      {leaveDialog}
      <Stack>
        <EditorColumns
          aside={
            <>
              <PhotoField label="Photo" purpose="service" photo={photo} onChange={(p) => { setPhoto(p); clear("photo"); }} />
              {errors.photo && <FieldError>{errors.photo}</FieldError>}
            </>
          }
        >
          <TextField label="Service name" autoFocus value={name} maxLength={40} error={errors.name} onChange={(e) => { setName(e.target.value); clear("name"); }} />
          <AutoTextArea label="Description" value={text} maxLength={200} error={errors.text} onChange={(e) => { setText(e.target.value); clear("text"); }} />
          <TextField
            label="Short name"
            hint={`Shown on the button “Get a quote for ${short || "…"}”.`}
            value={short}
            maxLength={30}
            error={errors.short}
            onChange={(e) => { setShort(e.target.value); clear("short"); }}
          />
        </EditorColumns>
        {save.error && <SaveError message={save.error.message} />}
        <RowEditorActions onDelete={onDelete} deleteLabel="Delete service" note={service ? `Saved ${formatSaved(service.updatedAt)}` : undefined}>
          <SaveButton dirty={dirty} pending={save.isPending} label={service ? "Save service" : "Add service"} />
          <Button variant="quiet" onClick={onCancel}>
            Cancel
          </Button>
        </RowEditorActions>
      </Stack>
    </form>
  );
}

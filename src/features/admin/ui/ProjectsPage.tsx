"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button, SelectField, TextField } from "@/features/shared/components/Fields";
import {
  useCreateProject,
  useDeleteProject,
  useGalleryNote,
  useProjects,
  useUpdateGalleryNote,
  useUpdateProject,
} from "../hooks/useProjects";
import { useServices } from "../hooks/useServices";
import type { GalleryNote, Photo, Project } from "../types/content";
import {
  Card,
  Cards,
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
  formatSaved,
  useLeaveWarning,
  useScrollToError,
} from "./kit";
import { AutoTextArea, Dialog, EmptyState, LoadState, Notice, PageHeader, PhotoField, useNotice } from "./parts";
import s from "./admin.module.css";

type Editing = { mode: "add" } | { mode: "edit"; project: Project } | null;

export function ProjectsPage() {
  const { projects, isPending, error, refetch } = useProjects();
  /** Which row is open: a project's id, or "new" for the one being added. */
  const [open, setOpen] = useState<string | null>(null);
  const [openDirty, setOpenDirty] = useState(false);
  const [removing, setRemoving] = useState<Project | null>(null);
  const { notice, show, clear } = useNotice();
  const toggleProject = useUpdateProject();

  /** One row open at a time: ask before dropping unsaved changes in the row that's open. */
  function openRow(next: string | null) {
    if (openDirty && next !== open && !window.confirm("Discard the changes you haven’t saved?")) return;
    setOpenDirty(false);
    setOpen(next);
  }

  const done = (message: string) => {
    show(message);
    setOpenDirty(false);
    setOpen(null);
  };

  function toggle(project: Project) {
    const active = !project.active;
    toggleProject.mutate(
      { id: project.id, input: { active } },
      {
        onSuccess: () =>
          show(active ? `“${project.title}” is now shown in the gallery.` : `“${project.title}” is now hidden from the gallery.`),
        onError: (e) => show(`Not saved. ${e.message}`, "error"),
      },
    );
  }

  const addButton = (
    <Button variant="gold" onClick={() => openRow("new")}>
      Add project
    </Button>
  );

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="Projects"
        lede="The note and photos on your Our Projects page. Newest photos first."
        actions={
          <>
            <ViewPageLink href="/projects" />
            {addButton}
          </>
        }
      />
      <Notice notice={notice} onDismiss={clear} />
      <Cards>
        <NoteCard />
        <Card title="Gallery photos" lede="Switch a photo off to hide it from the gallery without deleting it.">
          <LoadState isPending={isPending} error={error} onRetry={refetch}>
            {projects.length === 0 && open !== "new" ? (
              <EmptyState title="No projects yet" text="Add a photo of a finished job to start your gallery." action={addButton} />
            ) : (
              <RowList>
                {open === "new" && (
                  <ListRow title="New project" open editorId="project-new" actions={null}>
                    <ProjectForm project={null} onDirtyChange={setOpenDirty} onDone={done} onCancel={() => openRow(null)} />
                  </ListRow>
                )}
                {projects.map((project) => {
                  const isOpen = open === project.id;
                  const id = `project-${project.id}`;
                  return (
                    <ListRow
                      key={project.id}
                      thumb={project.photo.url}
                      title={project.title}
                      text={project.category}
                      muted={!project.active}
                      badges={!project.active && <RowBadge>Hidden</RowBadge>}
                      open={isOpen}
                      editorId={id}
                      actions={
                        <>
                          <Switch
                            checked={project.active}
                            disabled={toggleProject.isPending}
                            onChange={() => toggle(project)}
                            label={`Show ${project.title} in the gallery`}
                          />
                          <Button
                            variant="quiet"
                            size="sm"
                            aria-expanded={isOpen}
                            aria-controls={id}
                            aria-label={`${isOpen ? "Close" : "Edit"} ${project.title}`}
                            onClick={() => openRow(isOpen ? null : project.id)}
                          >
                            {isOpen ? "Close" : "Edit"}
                          </Button>
                        </>
                      }
                    >
                      <ProjectForm
                        project={project}
                        onDirtyChange={setOpenDirty}
                        onDone={done}
                        onCancel={() => openRow(null)}
                        onDelete={() => setRemoving(project)}
                      />
                    </ListRow>
                  );
                })}
              </RowList>
            )}
          </LoadState>
        </Card>
      </Cards>

      <Dialog open={!!removing} onClose={() => setRemoving(null)} title="Delete this project?">
        {removing && (
          <ConfirmDelete
            project={removing}
            onDone={(message) => {
              if (message) {
                show(message);
                setOpenDirty(false);
                setOpen(null);
              }
              setRemoving(null);
            }}
          />
        )}
      </Dialog>
    </>
  );
}

type Errors = Partial<Record<"title" | "photo", string>>;

function ProjectForm({
  project,
  onDirtyChange,
  onDone,
  onCancel,
  onDelete,
}: {
  project: Project | null;
  onDirtyChange: (dirty: boolean) => void;
  onDone: (message: string) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const { services } = useServices();
  const categories = services.map((sv) => sv.name);
  const create = useCreateProject();
  const update = useUpdateProject();
  const save = project ? update : create;

  const [title, setTitle] = useState(project?.title ?? "");
  const [category, setCategory] = useState(project?.category ?? categories[0] ?? "");
  const [photo, setPhoto] = useState<Photo | null>(project?.photo ?? null);
  const [errors, setErrors] = useState<Errors>({});
  const { formRef, scrollToError } = useScrollToError();
  const clear = (key: keyof Errors) => setErrors((e) => ({ ...e, [key]: undefined }));

  const dirty = project
    ? title !== project.title || category !== project.category || JSON.stringify(photo) !== JSON.stringify(project.photo)
    : !!(title || photo);
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);
  const leaveDialog = useLeaveWarning(dirty && !save.isPending);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!photo) next.photo = "Choose a photo of the job.";
    if (!title.trim()) next.title = "Give the project a short title, e.g. “Deck rebuild”.";
    setErrors(next);
    if (!photo || Object.keys(next).length) return scrollToError();

    const input = {
      title: title.trim(),
      category: category || categories[0],
      photo,
    };
    if (project)
      update.mutate(
        { id: project.id, input },
        {
          onSuccess: () => onDone(`Saved. “${input.title}” is updated on the website.`),
        },
      );
    else
      create.mutate(input, {
        onSuccess: () => onDone(`Project added. “${input.title}” is now in the gallery.`),
      });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      {leaveDialog}
      <Stack>
        <EditorColumns
          aside={
            <>
              <PhotoField
                label="Photo"
                purpose="project"
                photo={photo}
                onChange={(next) => {
                  setPhoto(next);
                  clear("photo");
                }}
              />
              {errors.photo && <FieldError>{errors.photo}</FieldError>}
            </>
          }
        >
          <TextField
            label="Title"
            autoFocus
            value={title}
            maxLength={60}
            error={errors.title}
            onChange={(e) => {
              setTitle(e.target.value);
              clear("title");
            }}
          />
          <SelectField
            label="Service"
            hint="Used by the gallery’s filter buttons."
            options={categories.length ? categories : [category]}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </EditorColumns>
        {save.error && <SaveError message={save.error.message} />}
        <RowEditorActions
          onDelete={onDelete}
          deleteLabel="Delete project"
          note={project ? `Saved ${formatSaved(project.updatedAt)}` : undefined}
        >
          <SaveButton dirty={dirty} pending={save.isPending} label={project ? "Save project" : "Add project"} />
          <Button variant="quiet" onClick={onCancel}>
            Cancel
          </Button>
        </RowEditorActions>
      </Stack>
    </form>
  );
}

function ConfirmDelete({ project, onDone }: { project: Project; onDone: (message?: string) => void }) {
  const remove = useDeleteProject();
  return (
    <div className={s.dialogBody}>
      <p>“{project.title}” will be removed from your project gallery. This can’t be undone, but you can add the photo again later.</p>
      {remove.error && (
        <p className={s.saveError} role="alert">
          Not deleted. {remove.error.message}
        </p>
      )}
      <div className={s.dialogActions}>
        <Button variant="quiet" onClick={() => onDone()}>
          Keep it
        </Button>
        <Button
          variant="danger"
          disabled={remove.isPending}
          onClick={() =>
            remove.mutate(project.id, {
              onSuccess: () => onDone(`“${project.title}” was deleted.`),
            })
          }
        >
          {remove.isPending ? "Deleting…" : "Delete project"}
        </Button>
      </div>
    </div>
  );
}

/** The note above the gallery. Matters once real job photos replace the sample ones. */
function NoteCard() {
  const { note, isPending, error, refetch } = useGalleryNote();
  return (
    <Card
      title="Note above the gallery"
      lede="Right now it says the photos are samples. Change or remove it once the gallery shows your own jobs."
    >
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {note && <NoteForm note={note} />}
      </LoadState>
    </Card>
  );
}

function NoteForm({ note }: { note: GalleryNote }) {
  const update = useUpdateGalleryNote();
  const [text, setText] = useState(note.text);
  const dirty = text.trim() !== note.text;
  const leaveDialog = useLeaveWarning(dirty && !update.isPending);

  const save = (value: string) => update.mutate(value.trim(), { onSuccess: (saved) => setText(saved.text) });

  const status = update.isPending
    ? "Saving…"
    : update.error
      ? `Couldn’t save. ${update.error.message}`
      : dirty
        ? "Unsaved changes"
        : note.text
          ? `Saved ${formatSaved(note.updatedAt)}`
          : "No note is shown on the website.";

  return (
    <form
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        save(text);
      }}
    >
      {leaveDialog}
      <Stack>
          <AutoTextArea
            label="Note"
            maxLength={240}
            value={text}
            hint="Leave it empty to show no note."
            onChange={(e) => setText(e.target.value)}
          />
          <RowEditorActions note={status}>
            <SaveButton dirty={dirty} pending={update.isPending} label="Save note" />
            {note.text && (
              <Button variant="quiet" disabled={update.isPending} onClick={() => save("")}>
                Remove note
              </Button>
            )}
          </RowEditorActions>
      </Stack>
    </form>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { Button, SelectField, TextArea, TextField } from "@/features/shared/components/Fields";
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
import { ActiveBadge, Dialog, EmptyState, LoadState, Notice, PageHeader, PhotoField, formatWhen, useNotice } from "./parts";
import s from "./admin.module.css";

type Editing = { mode: "add" } | { mode: "edit"; project: Project } | null;

export function ProjectsPage() {
  const { projects, isPending, error, refetch } = useProjects();
  const [editing, setEditing] = useState<Editing>(null);
  const [removing, setRemoving] = useState<Project | null>(null);
  const { notice, show, clear } = useNotice();
  const toggleProject = useUpdateProject();

  function toggle(project: Project) {
    const active = !project.active;
    toggleProject.mutate(
      { id: project.id, input: { active } },
      {
        onSuccess: () => show(active ? `“${project.title}” is now shown in the gallery.` : `“${project.title}” is now hidden from the gallery.`),
        onError: (e) => show(`Not saved. ${e.message}`, "error"),
      },
    );
  }

  return (
    <>
      <PageHeader
        inWebsiteSettings
        title="Projects"
        lede="The note and photos on your Our Projects page. Newest photos first."
        actions={
          <Button variant="gold" onClick={() => setEditing({ mode: "add" })}>
            Add project
          </Button>
        }
      />

      <NotePanel />

      <h2 className={s.groupTitle}>Gallery photos</h2>
      <Notice notice={notice} onDismiss={clear} />
      <LoadState isPending={isPending} error={error} onRetry={refetch}>
        {projects.length === 0 ? (
          <EmptyState
            title="No projects yet"
            text="Add a photo of a finished job to start your gallery."
            action={
              <Button variant="gold" onClick={() => setEditing({ mode: "add" })}>
                Add project
              </Button>
            }
          />
        ) : (
          <ul className={s.tiles}>
            {projects.map((project) => (
              <li key={project.id} className={`${s.tile} ${project.active ? "" : s.inactiveItem}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={project.photo.url} alt="" className={s.tilePhoto} />
                <div className={s.tileText}>
                  <h3 className={s.rowTitle}>{project.title}</h3>
                  <p className={s.meta}>{project.category}</p>
                  <ActiveBadge active={project.active} />
                </div>
                <div className={s.tileActions}>
                  <Button variant="quiet" size="sm" onClick={() => setEditing({ mode: "edit", project })} aria-label={`Edit ${project.title}`}>
                    Edit
                  </Button>
                  <Button variant="quiet" size="sm" disabled={toggleProject.isPending} onClick={() => toggle(project)} aria-label={`${project.active ? "Deactivate" : "Activate"} ${project.title}`}>
                    {project.active ? "Deactivate" : "Activate"}
                  </Button>
                  <Button variant="quiet" size="sm" className={s.removeBtn} onClick={() => setRemoving(project)} aria-label={`Delete ${project.title}`}>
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
        title={editing?.mode === "edit" ? `Edit ${editing.project.title}` : "Add a project"}
      >
        {editing && (
          <ProjectForm
            project={editing.mode === "edit" ? editing.project : null}
            onDone={(message) => {
              if (message) show(message);
              setEditing(null);
            }}
          />
        )}
      </Dialog>

      <Dialog open={!!removing} onClose={() => setRemoving(null)} title="Delete this project?">
        {removing && (
          <ConfirmDelete
            project={removing}
            onDone={(message) => {
              if (message) show(message);
              setRemoving(null);
            }}
          />
        )}
      </Dialog>
    </>
  );
}

type Errors = Partial<Record<"title" | "photo", string>>;

function ProjectForm({ project, onDone }: { project: Project | null; onDone: (message?: string) => void }) {
  const { services } = useServices();
  const categories = services.map((sv) => sv.name);
  const create = useCreateProject();
  const update = useUpdateProject();
  const save = project ? update : create;

  const [title, setTitle] = useState(project?.title ?? "");
  const [category, setCategory] = useState(project?.category ?? categories[0] ?? "");
  const [photo, setPhoto] = useState<Photo | null>(project?.photo ?? null);
  const [errors, setErrors] = useState<Errors>({});
  const clear = (key: keyof Errors) => setErrors((e) => ({ ...e, [key]: undefined }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {};
    if (!photo) next.photo = "Choose a photo of the job.";
    if (!title.trim()) next.title = "Give the project a short title, e.g. “Deck rebuild”.";
    setErrors(next);
    if (!photo || Object.keys(next).length) return;

    const input = { title: title.trim(), category: category || categories[0], photo };
    if (project) update.mutate({ id: project.id, input }, { onSuccess: () => onDone(`Saved. “${input.title}” is updated on the website.`) });
    else create.mutate(input, { onSuccess: () => onDone(`Project added. “${input.title}” is now in the gallery.`) });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={s.dialogBody}>
      <PhotoField
        label="Photo"
        purpose="project"
        photo={photo}
        onChange={(next) => {
          setPhoto(next);
          clear("photo");
        }}
      />
      {errors.photo && <p className={s.saveError}>{errors.photo}</p>}
      <TextField label="Title" value={title} maxLength={60} error={errors.title} onChange={(e) => {
          setTitle(e.target.value);
          clear("title");
        }} />
      <SelectField
        label="Service"
        hint="Used by the gallery’s filter buttons."
        options={categories.length ? categories : [category]}
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />
      {save.error && (
        <p className={s.saveError} role="alert">
          Not saved. {save.error.message}
        </p>
      )}
      <div className={s.dialogActions}>
        <Button variant="quiet" onClick={() => onDone()}>
          Cancel
        </Button>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : project ? "Save project" : "Add project"}
        </Button>
      </div>
    </form>
  );
}

function ConfirmDelete({ project, onDone }: { project: Project; onDone: (message?: string) => void }) {
  const remove = useDeleteProject();
  return (
    <div className={s.dialogBody}>
      <p>
        “{project.title}” will be removed from your project gallery. This can’t be undone, but you can add the photo
        again later.
      </p>
      {remove.error && (
        <p className={s.saveError} role="alert">
          Not deleted. {remove.error.message}
        </p>
      )}
      <div className={s.dialogActions}>
        <Button variant="quiet" onClick={() => onDone()}>
          Keep it
        </Button>
        <Button variant="danger" disabled={remove.isPending} onClick={() => remove.mutate(project.id, { onSuccess: () => onDone(`“${project.title}” was deleted.`) })}>
          {remove.isPending ? "Deleting…" : "Delete project"}
        </Button>
      </div>
    </div>
  );
}

/** The note above the gallery. Matters once real job photos replace the sample ones. */
function NotePanel() {
  const { note, isPending, error, refetch } = useGalleryNote();
  return (
    <section className={`${s.panel} ${s.notePanel}`} aria-labelledby="note-title">
      <h2 id="note-title" className={s.panelTitle}>
        Note above the gallery
      </h2>
      <p className={s.panelLede}>
        Right now it says the photos are samples. Change or remove it once the gallery shows your own jobs.
      </p>
      <div className={s.panelBody}>
        <LoadState isPending={isPending} error={error} onRetry={refetch}>
          {note && <NoteForm note={note} />}
        </LoadState>
      </div>
    </section>
  );
}

function NoteForm({ note }: { note: GalleryNote }) {
  const update = useUpdateGalleryNote();
  const [text, setText] = useState(note.text);
  const dirty = text.trim() !== note.text;

  const save = (value: string) => update.mutate(value.trim(), { onSuccess: (saved) => setText(saved.text) });

  return (
    <form
      noValidate
      className={s.noteForm}
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        save(text);
      }}
    >
      <TextArea
        label="Note"
        rows={3}
        maxLength={240}
        value={text}
        hint="Leave it empty to show no note."
        onChange={(e) => setText(e.target.value)}
      />
      <div className={s.inlineSave}>
        <Button type="submit" disabled={!dirty || update.isPending}>
          {update.isPending ? "Saving…" : "Save note"}
        </Button>
        {note.text && (
          <Button variant="quiet" disabled={update.isPending} onClick={() => save("")}>
            Remove note
          </Button>
        )}
        <p className={update.error ? s.saveError : update.isSuccess && !dirty ? s.saveOk : s.saveNote} role="status" aria-live="polite">
          {update.error
            ? `Not saved. ${update.error.message}`
            : dirty
              ? "You have changes that aren’t saved."
              : update.isSuccess
                ? note.text
                  ? "✓ Saved. The note is on the website now."
                  : "✓ Saved. The note is removed from the website."
              : note.text
                ? `Last saved ${formatWhen(note.updatedAt)}.`
                : "No note is shown on the website."}
        </p>
      </div>
    </form>
  );
}

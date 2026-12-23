import { ApiError, USE_MOCK, mockDelay, request } from "@/lib/api";
import type { CreateProjectInput, GalleryNote, Item, List, Project, UpdateProjectInput } from "../types/content";
import { clone, now, store } from "./mockStore";

/*
 * Backend:
 *   GET    /content/projects?includeInactive=true    → { data: Project[] }  (newest first; public GET omits inactive)
 *   POST   /content/projects      CreateProjectInput → { data: Project }  (`active` optional, default true)
 *   PATCH  /content/projects/:id  UpdateProjectInput → { data: Project }  (`active` shows or hides it)
 *   DELETE /content/projects/:id                     → 204
 *   GET    /content/gallery-note                     → { data: GalleryNote }
 *   PUT    /content/gallery-note  { text }           → { data: GalleryNote }   ("" hides the note)
 */

export async function getProjects(): Promise<Project[]> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.projects);
  }
  const { data } = await request<List<Project>>("/content/projects?includeInactive=true");
  return data;
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  if (USE_MOCK) {
    await mockDelay();
    const project: Project = { id: `p_${Date.now()}`, ...clone(input), active: input.active ?? true, createdAt: now(), updatedAt: now() };
    store.projects = [project, ...store.projects];
    return clone(project);
  }
  const { data } = await request<Item<Project>>("/content/projects", { method: "POST", body: input });
  return data;
}

export async function updateProject(id: string, input: UpdateProjectInput): Promise<Project> {
  if (USE_MOCK) {
    await mockDelay();
    const i = store.projects.findIndex((p) => p.id === id);
    if (i < 0) throw new ApiError("That project no longer exists.", 404);
    store.projects[i] = { ...store.projects[i], ...clone(input), updatedAt: now() };
    return clone(store.projects[i]);
  }
  const { data } = await request<Item<Project>>(`/content/projects/${id}`, { method: "PATCH", body: input });
  return data;
}

export async function deleteProject(id: string): Promise<void> {
  if (USE_MOCK) {
    await mockDelay();
    store.projects = store.projects.filter((p) => p.id !== id);
    return;
  }
  await request<void>(`/content/projects/${id}`, { method: "DELETE" });
}

export async function getGalleryNote(): Promise<GalleryNote> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.galleryNote);
  }
  const { data } = await request<Item<GalleryNote>>("/content/gallery-note");
  return data;
}

export async function updateGalleryNote(text: string): Promise<GalleryNote> {
  if (USE_MOCK) {
    await mockDelay();
    store.galleryNote = { text, updatedAt: now() };
    return clone(store.galleryNote);
  }
  const { data } = await request<Item<GalleryNote>>("/content/gallery-note", { method: "PUT", body: { text } });
  return data;
}

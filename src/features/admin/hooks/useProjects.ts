import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createProject,
  deleteProject,
  getGalleryNote,
  getProjects,
  updateGalleryNote,
  updateProject,
} from "../api/projects";
import type { CreateProjectInput, UpdateProjectInput } from "../types/content";
import { contentKeys } from "./keys";

export function useProjects() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: contentKeys.projects,
    queryFn: getProjects,
  });

  return { projects: data ?? [], isPending, error, refetch };
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProjectInput) => createProject(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contentKeys.projects }),
  });
}

interface UpdateProjectVariables {
  id: string;
  input: UpdateProjectInput;
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: UpdateProjectVariables) => updateProject(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contentKeys.projects }),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contentKeys.projects }),
  });
}

export function useGalleryNote() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: contentKeys.galleryNote,
    queryFn: getGalleryNote,
  });

  return { note: data, isPending, error, refetch };
}

export function useUpdateGalleryNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => updateGalleryNote(text),
    onSuccess: (note) => {
      queryClient.setQueryData(contentKeys.galleryNote, note);
    },
  });
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAboutContent, updateAboutContent } from "../api/about";
import type { UpdateAboutContentInput } from "../types/content";
import { contentKeys } from "./keys";

export function useAboutContent() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: contentKeys.about,
    queryFn: getAboutContent,
  });

  return { about: data, isPending, error, refetch };
}

export function useUpdateAboutContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateAboutContentInput) => updateAboutContent(input),
    onSuccess: (about) => {
      queryClient.setQueryData(contentKeys.about, about);
    },
  });
}

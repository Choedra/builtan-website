import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getHomeContent, updateHomeContent } from "../api/home";
import type { UpdateHomeContentInput } from "../types/content";
import { contentKeys } from "./keys";

export function useHomeContent() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: contentKeys.home,
    queryFn: getHomeContent,
  });

  return { home: data, isPending, error, refetch };
}

export function useUpdateHomeContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateHomeContentInput) => updateHomeContent(input),
    onSuccess: (home) => {
      queryClient.setQueryData(contentKeys.home, home);
    },
  });
}

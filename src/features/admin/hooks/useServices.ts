import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getServices, updateService } from "../api/services";
import type { ServiceContent, UpdateServiceInput } from "../types/content";
import { contentKeys } from "./keys";

export function useServices() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: contentKeys.services,
    queryFn: getServices,
  });

  return { services: data ?? [], isPending, error, refetch };
}

interface UpdateServiceVariables {
  id: string;
  input: UpdateServiceInput;
}

export function useUpdateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: UpdateServiceVariables) => updateService(id, input),
    onSuccess: (saved) => {
      queryClient.setQueryData<ServiceContent[]>(contentKeys.services, (list) =>
        list?.map((s) => (s.id === saved.id ? saved : s)),
      );
    },
  });
}

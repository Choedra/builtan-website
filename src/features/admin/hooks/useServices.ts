import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createService, deleteService, getServices, updateService } from "../api/services";
import type { CreateServiceInput, ServiceContent, UpdateServiceInput } from "../types/content";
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

export function useCreateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateServiceInput) => createService(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contentKeys.services }),
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteService(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contentKeys.services }),
  });
}

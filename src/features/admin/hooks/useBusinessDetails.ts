import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getBusinessDetails, updateBusinessDetails } from "../api/business";
import type { UpdateBusinessDetailsInput } from "../types/content";
import { contentKeys } from "./keys";

export function useBusinessDetails() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: contentKeys.business,
    queryFn: getBusinessDetails,
  });

  return { business: data, isPending, error, refetch };
}

export function useUpdateBusinessDetails() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateBusinessDetailsInput) => updateBusinessDetails(input),
    onSuccess: (business) => {
      queryClient.setQueryData(contentKeys.business, business);
    },
  });
}

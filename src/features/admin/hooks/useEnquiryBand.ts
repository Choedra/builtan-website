import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getEnquiryBand, updateEnquiryBand } from "../api/enquiryBand";
import type { UpdateEnquiryBandInput } from "../types/content";
import { contentKeys } from "./keys";

export function useEnquiryBand() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: contentKeys.enquiryBand,
    queryFn: getEnquiryBand,
  });

  return { band: data, isPending, error, refetch };
}

export function useUpdateEnquiryBand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateEnquiryBandInput) => updateEnquiryBand(input),
    onSuccess: (band) => {
      queryClient.setQueryData(contentKeys.enquiryBand, band);
    },
  });
}

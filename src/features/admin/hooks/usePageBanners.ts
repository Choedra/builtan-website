import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getPageBanners, updatePageBanner } from "../api/banners";
import type { BannerPage, PageBanner, UpdatePageBannerInput } from "../types/content";
import { contentKeys } from "./keys";

export function usePageBanners() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: contentKeys.banners,
    queryFn: getPageBanners,
  });

  return { banners: data ?? [], isPending, error, refetch };
}

interface UpdatePageBannerVariables {
  page: BannerPage;
  input: UpdatePageBannerInput;
}

export function useUpdatePageBanner() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ page, input }: UpdatePageBannerVariables) => updatePageBanner(page, input),
    onSuccess: (saved) => {
      queryClient.setQueryData<PageBanner[]>(contentKeys.banners, (list) =>
        list?.map((b) => (b.page === saved.page ? saved : b)),
      );
    },
  });
}

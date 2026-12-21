import { ApiError, USE_MOCK, mockDelay, request } from "@/lib/api";
import type { BannerPage, Item, List, PageBanner, UpdatePageBannerInput } from "../types/content";
import { clone, now, store } from "./mockStore";

/*
 * Backend:
 *   GET   /content/banners                                → { data: PageBanner[] }  (site order)
 *   PATCH /content/banners/:page   UpdatePageBannerInput  → { data: PageBanner }
 * :page is about | services | projects | contact | quote.
 */

export async function getPageBanners(): Promise<PageBanner[]> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.banners);
  }
  const { data } = await request<List<PageBanner>>("/content/banners");
  return data;
}

export async function updatePageBanner(page: BannerPage, input: UpdatePageBannerInput): Promise<PageBanner> {
  if (USE_MOCK) {
    await mockDelay();
    const i = store.banners.findIndex((b) => b.page === page);
    if (i < 0) throw new ApiError("That page banner no longer exists.", 404);
    store.banners[i] = { ...store.banners[i], ...clone(input), updatedAt: now() };
    return clone(store.banners[i]);
  }
  const { data } = await request<Item<PageBanner>>(`/content/banners/${page}`, { method: "PATCH", body: input });
  return data;
}

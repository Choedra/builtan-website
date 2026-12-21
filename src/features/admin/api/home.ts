import { USE_MOCK, mockDelay, request } from "@/lib/api";
import type { HomeContent, Item, UpdateHomeContentInput } from "../types/content";
import { clone, now, store } from "./mockStore";

/*
 * Backend:
 *   GET   /content/home                              → { data: HomeContent }
 *   PATCH /content/home   UpdateHomeContentInput     → { data: HomeContent }
 */

export async function getHomeContent(): Promise<HomeContent> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.home);
  }
  const { data } = await request<Item<HomeContent>>("/content/home");
  return data;
}

export async function updateHomeContent(input: UpdateHomeContentInput): Promise<HomeContent> {
  if (USE_MOCK) {
    await mockDelay();
    store.home = { ...store.home, ...clone(input), updatedAt: now() };
    return clone(store.home);
  }
  const { data } = await request<Item<HomeContent>>("/content/home", { method: "PATCH", body: input });
  return data;
}

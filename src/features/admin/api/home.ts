import { USE_MOCK, mockDelay, request } from "@/lib/api";
import type { HomeContent, Item, UpdateHomeContentInput } from "../types/content";
import { clone, now, store } from "./mockStore";

/*
 * Backend:
 *   GET   /content/home?includeInactive=true         → { data: HomeContent }  (public GET omits inactive values)
 *   PATCH /content/home   UpdateHomeContentInput     → { data: HomeContent }  (`values` is the full list)
 */

export async function getHomeContent(): Promise<HomeContent> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.home);
  }
  // includeInactive: the dashboard sees hidden items too; the public website never does.
  const { data } = await request<Item<HomeContent>>("/content/home?includeInactive=true");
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

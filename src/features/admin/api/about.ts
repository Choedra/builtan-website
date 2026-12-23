import { USE_MOCK, mockDelay, request } from "@/lib/api";
import type { AboutContent, Item, UpdateAboutContentInput } from "../types/content";
import { clone, now, store } from "./mockStore";

/*
 * Backend:
 *   GET   /content/about?includeInactive=true        → { data: AboutContent }  (public GET omits inactive values)
 *   PATCH /content/about   UpdateAboutContentInput   → { data: AboutContent }  (`values` is the full list)
 */

export async function getAboutContent(): Promise<AboutContent> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.about);
  }
  const { data } = await request<Item<AboutContent>>("/content/about?includeInactive=true");
  return data;
}

export async function updateAboutContent(input: UpdateAboutContentInput): Promise<AboutContent> {
  if (USE_MOCK) {
    await mockDelay();
    store.about = { ...store.about, ...clone(input), updatedAt: now() };
    return clone(store.about);
  }
  const { data } = await request<Item<AboutContent>>("/content/about", { method: "PATCH", body: input });
  return data;
}

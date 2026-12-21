import { ApiError, USE_MOCK, mockDelay, request } from "@/lib/api";
import type { Item, List, ServiceContent, UpdateServiceInput } from "../types/content";
import { clone, now, store } from "./mockStore";

/*
 * Backend:
 *   GET   /content/services                          → { data: ServiceContent[] }  (Cheling's order)
 *   PATCH /content/services/:id  UpdateServiceInput  → { data: ServiceContent }
 */

export async function getServices(): Promise<ServiceContent[]> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.services);
  }
  const { data } = await request<List<ServiceContent>>("/content/services");
  return data;
}

export async function updateService(id: string, input: UpdateServiceInput): Promise<ServiceContent> {
  if (USE_MOCK) {
    await mockDelay();
    const i = store.services.findIndex((s) => s.id === id);
    if (i < 0) throw new ApiError("That service no longer exists.", 404);
    store.services[i] = { ...store.services[i], ...clone(input), updatedAt: now() };
    return clone(store.services[i]);
  }
  const { data } = await request<Item<ServiceContent>>(`/content/services/${id}`, { method: "PATCH", body: input });
  return data;
}

import { ApiError, USE_MOCK, mockDelay, request } from "@/lib/api";
import type { CreateServiceInput, Item, List, ServiceContent, UpdateServiceInput } from "../types/content";
import { clone, now, store } from "./mockStore";

/*
 * Backend:
 *   GET    /content/services?includeInactive=true    → { data: ServiceContent[] }  (public GET omits inactive)
 *   POST   /content/services     CreateServiceInput  → 201 { data: ServiceContent }  (server makes the `id` slug)
 *   PATCH  /content/services/:id UpdateServiceInput  → { data: ServiceContent }  (`active` shows or hides it)
 *   DELETE /content/services/:id                     → 204  (permanent)
 */

export async function getServices(): Promise<ServiceContent[]> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.services);
  }
  const { data } = await request<List<ServiceContent>>("/content/services?includeInactive=true");
  return data;
}

export async function createService(input: CreateServiceInput): Promise<ServiceContent> {
  if (USE_MOCK) {
    await mockDelay();
    const base = input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "service";
    let id = base;
    for (let n = 2; store.services.some((s) => s.id === id); n++) id = `${base}-${n}`;
    const service: ServiceContent = { ...clone(input), id, active: input.active ?? true, updatedAt: now() };
    store.services = [...store.services, service];
    return clone(service);
  }
  const { data } = await request<Item<ServiceContent>>("/content/services", { method: "POST", body: input });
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

export async function deleteService(id: string): Promise<void> {
  if (USE_MOCK) {
    await mockDelay();
    store.services = store.services.filter((s) => s.id !== id);
    return;
  }
  await request<void>(`/content/services/${id}`, { method: "DELETE" });
}

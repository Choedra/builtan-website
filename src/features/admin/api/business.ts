import { USE_MOCK, mockDelay, request } from "@/lib/api";
import type { BusinessDetails, Item, UpdateBusinessDetailsInput } from "../types/content";
import { clone, now, store } from "./mockStore";

/*
 * Backend:
 *   GET   /content/business                              → { data: BusinessDetails }
 *   PATCH /content/business  UpdateBusinessDetailsInput  → { data: BusinessDetails }
 */

export async function getBusinessDetails(): Promise<BusinessDetails> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.business);
  }
  const { data } = await request<Item<BusinessDetails>>("/content/business");
  return data;
}

export async function updateBusinessDetails(input: UpdateBusinessDetailsInput): Promise<BusinessDetails> {
  if (USE_MOCK) {
    await mockDelay();
    store.business = { ...store.business, ...input, updatedAt: now() };
    return clone(store.business);
  }
  const { data } = await request<Item<BusinessDetails>>("/content/business", { method: "PATCH", body: input });
  return data;
}

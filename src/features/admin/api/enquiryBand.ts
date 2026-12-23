import { USE_MOCK, mockDelay, request } from "@/lib/api";
import type { EnquiryBand, Item, UpdateEnquiryBandInput } from "../types/content";
import { clone, now, store } from "./mockStore";

/*
 * Backend ("Let's Start Your Project" band at the foot of most pages):
 *   GET   /content/enquiry-band                            → { data: EnquiryBand }
 *   PATCH /content/enquiry-band   UpdateEnquiryBandInput   → { data: EnquiryBand }  (`active: false` hides the band)
 */

export async function getEnquiryBand(): Promise<EnquiryBand> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(store.enquiryBand);
  }
  const { data } = await request<Item<EnquiryBand>>("/content/enquiry-band");
  return data;
}

export async function updateEnquiryBand(input: UpdateEnquiryBandInput): Promise<EnquiryBand> {
  if (USE_MOCK) {
    await mockDelay();
    store.enquiryBand = { ...store.enquiryBand, ...input, updatedAt: now() };
    return clone(store.enquiryBand);
  }
  const { data } = await request<Item<EnquiryBand>>("/content/enquiry-band", { method: "PATCH", body: input });
  return data;
}

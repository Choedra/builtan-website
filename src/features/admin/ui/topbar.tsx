"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Places in the top bar that each page fills with its title and its one main action. */
export type TopBarSlots = { title: HTMLElement | null; actions: HTMLElement | null };

export const TopBarContext = createContext<TopBarSlots>({ title: null, actions: null });

export function TopBarPortal({ slot, children }: { slot: keyof TopBarSlots; children: ReactNode }) {
  const target = useContext(TopBarContext)[slot];
  return target ? createPortal(children, target) : null;
}

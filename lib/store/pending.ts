import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { BranchId } from "@/data/branches";

/**
 * The last order whose chat was opened but not yet confirmed as sent.
 * If the visitor comes back from WhatsApp/Messenger without pressing send
 * (or presses Back, closes the checkout, reloads), the site offers to place
 * it again. Kept on this device for a day.
 */
export type PendingOrder = {
  ref: string;
  message: string;
  branch: BranchId;
  app: "whatsapp" | "messenger";
  at: number;
};

export const PENDING_TTL = 24 * 60 * 60 * 1000;

type State = {
  order: PendingOrder | null;
  /** SendOrder panels on screen (they show their own resend, so the
   * global banner stays out of the way). Not persisted. */
  panels: number;
  save: (o: PendingOrder) => void;
  clear: () => void;
  mount: () => () => void;
};

export const usePending = create<State>()(
  persist(
    (set) => ({
      order: null,
      panels: 0,
      save: (order) => set({ order }),
      clear: () => set({ order: null }),
      mount: () => {
        set((s) => ({ panels: s.panels + 1 }));
        return () => set((s) => ({ panels: Math.max(0, s.panels - 1) }));
      },
    }),
    {
      name: "namsewal-pending-order",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ order: s.order }),
    },
  ),
);

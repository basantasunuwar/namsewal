import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_BRANCH } from "@/data/branches";
import type { OrderDetails } from "@/data/builder";
import type { CartItem } from "./cart";

export type CheckoutItem = Omit<CartItem, "image"> & { image?: string };

type State = {
  open: boolean;
  /** "basket" orders clear the order list once sent. */
  source: "product" | "basket";
  items: CheckoutItem[];
  details: OrderDetails;
  start: (
    items: CheckoutItem[],
    source: State["source"],
    branch?: OrderDetails["branch"],
  ) => void;
  close: () => void;
  update: (patch: Partial<OrderDetails>) => void;
};

const blank = (): OrderDetails => ({
  branch: DEFAULT_BRANCH,
  delivery: false,
  date: "",
  time: "",
});

/**
 * The on-site checkout ("Order now"): what is being ordered and the
 * pickup/delivery details. Details are remembered on this device only
 * (name, address and pin go nowhere but the order message).
 */
export const useCheckout = create<State>()(
  persist(
    (set) => ({
      open: false,
      source: "product",
      items: [],
      details: blank(),
      start: (items, source, branch) =>
        set((s) => ({
          open: true,
          items,
          source,
          details: {
            ...s.details,
            ...(branch ? { branch } : {}),
            // A new order gets a fresh date and time.
            date: "",
            time: "",
          },
        })),
      close: () => set({ open: false }),
      update: (patch) => set((s) => ({ details: { ...s.details, ...patch } })),
    }),
    {
      name: "namsewal-checkout",
      partialize: ({ details }) => ({
        details: { ...details, date: "", time: "" },
      }),
    },
  ),
);

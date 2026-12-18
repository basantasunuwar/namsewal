import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BranchId } from "@/data/branches";
import type { BranchPrice } from "@/data/prices";

export type CartItem = {
  id: string;
  name: string;
  image: string;
  unit: "per_lb" | "per_piece";
  prices: BranchPrice;
  /** Pounds for cakes, pieces otherwise. */
  qty: number;
  onlyAt?: BranchId[];
};

type State = {
  items: CartItem[];
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: (item: Omit<CartItem, "qty">) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const MIN_QTY = { per_lb: 1, per_piece: 1 } as const;

/**
 * The visitor's order list: several cakes picked at once, sent to the
 * bakery in one WhatsApp/Messenger message (lib/order.ts cartMessage).
 */
export const useCart = create<State>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      toggle: (item) =>
        set((s) =>
          s.items.some((i) => i.id === item.id)
            ? { items: s.items.filter((i) => i.id !== item.id) }
            : { items: [...s.items, { ...item, qty: MIN_QTY[item.unit] }] },
        ),
      setQty: (id, qty) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.id === id ? { ...i, qty: Math.max(MIN_QTY[i.unit], qty) } : i,
          ),
        })),
      remove: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: "namsewal-order", partialize: (s) => ({ items: s.items }) },
  ),
);

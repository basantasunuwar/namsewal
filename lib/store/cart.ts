import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BranchId } from "@/data/branches";
import type { BranchPrice, Per } from "@/data/prices";
import { CAKE_SIZES, sizedPrice } from "@/data/builder";

export type CartItem = {
  id: string;
  name: string;
  image: string;
  unit: "per_lb" | "per_piece";
  prices: BranchPrice;
  /** Pounds for cakes (one of CAKE_SIZES), pieces otherwise. */
  qty: number;
  onlyAt?: BranchId[];
  /** Unit word for non-cake items ("plate", "glass"…); default "piece". */
  per?: Per;
};

type State = {
  items: CartItem[];
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const MIN_QTY = { per_lb: 0.5, per_piece: 1 } as const;

/** Nearest offered size for a cake (older lists could hold any pound). */
export const snapSize = (lb: number) =>
  CAKE_SIZES.reduce((a, b) => (Math.abs(b - lb) < Math.abs(a - lb) ? b : a));

/** Next / previous size for the basket's − / + buttons. */
export const stepSize = (lb: number, dir: 1 | -1) => {
  const i = CAKE_SIZES.indexOf(snapSize(lb));
  return CAKE_SIZES[Math.max(0, Math.min(CAKE_SIZES.length - 1, i + dir))];
};

/** Price of one line: cakes by size (½ lb = mini price), others × count. */
export const linePrice = (i: Pick<CartItem, "unit" | "qty">, each: number) =>
  i.unit === "per_lb" ? sizedPrice(each, i.qty) : each * i.qty;

/**
 * The visitor's order list: several cakes picked at once, sent to the
 * bakery in one order through the checkout (lib/order.ts menuOrderMessage).
 */
export const useCart = create<State>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      toggle: (item, qty) =>
        set((s) =>
          s.items.some((i) => i.id === item.id)
            ? { items: s.items.filter((i) => i.id !== item.id) }
            : { items: [...s.items, { ...item, qty: qty ?? 1 }] },
        ),
      setQty: (id, qty) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.id === id
              ? {
                  ...i,
                  qty:
                    i.unit === "per_lb"
                      ? snapSize(qty)
                      : Math.max(MIN_QTY[i.unit], Math.round(qty)),
                }
              : i,
          ),
        })),
      remove: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: "namsewal-order", partialize: (s) => ({ items: s.items }) },
  ),
);

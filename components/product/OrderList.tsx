"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  IconCheck,
  IconMinus,
  IconPlus,
  IconShoppingBag,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { getBranch } from "@/data/branches";
import { useMounted } from "@/lib/hooks";
import { useCheckout } from "@/lib/store/checkout";
import { CAKE_SIZES, servesFor, weightLabel } from "@/data/builder";
import {
  MIN_QTY,
  linePrice,
  snapSize,
  stepSize,
  useCart,
  type CartItem,
} from "@/lib/store/cart";
import { npr } from "@/lib/time";
import { cn } from "@/lib/utils";
import { useScrollLock } from "../providers/Providers";
import { BranchToggle, branchLabel, useBranch } from "./BranchPrice";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Site-wide order list: a floating bag button (appears once something is
 * selected) and a side panel to set each cake's size or quantity, pick the
 * branch and send the whole order in one WhatsApp/Messenger message.
 */
export default function OrderList() {
  const mounted = useMounted();
  const { items, open, setOpen, setQty, remove, clear } = useCart();
  const branch = useBranch();
  const closeRef = useRef<HTMLButtonElement>(null);
  const list = mounted ? items : [];
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, setOpen]);

  const notHere = list.filter((i) => i.onlyAt && !i.onlyAt.includes(branch));
  const total = list.reduce(
    (n, i) => n + linePrice(i, i.prices[branch] ?? 0),
    0,
  );
  const missing = list.some((i) => i.prices[branch] === undefined);
  const checkout = () => {
    setOpen(false);
    useCheckout.getState().start(list, "basket", branch);
  };

  return (
    <>
      <AnimatePresence>
        {list.length > 0 && !open && (
          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.35, ease: EASE }}
            data-float-order
            className="fixed bottom-5 right-5 z-[90] flex h-12 items-center gap-2 rounded-full bg-caramel-400 pl-4 pr-5 text-sm font-semibold text-cocoa-950 shadow-xl shadow-black/40"
            aria-label={`Open your order: ${list.length} selected`}
          >
            <IconShoppingBag size={18} />
            Your order
            <motion.span
              key={list.length}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              className="grid size-6 place-items-center rounded-full bg-cocoa-950 text-xs text-caramel-300"
            >
              {list.length}
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[118] bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-title"
              onClick={(e) => e.stopPropagation()}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: EASE }}
              className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cocoa-900 shadow-2xl"
            >
              <header className="flex items-center justify-between border-b border-cream-50/10 p-5">
                <div>
                  <h2 id="order-title" className="font-display text-2xl">
                    Your order
                  </h2>
                  <p className="text-xs text-cream-50/50">
                    {list.length} {list.length === 1 ? "cake" : "cakes"}{" "}
                    selected
                  </p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close your order"
                  className="grid size-10 place-items-center rounded-full bg-cream-50 text-cocoa-950"
                >
                  <IconX size={18} />
                </button>
              </header>

              <div className="border-b border-cream-50/10 p-5">
                <BranchToggle size="sm" />
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain">
                <ul className="space-y-3 p-5">
                  {list.length === 0 && (
                    <li className="py-16 text-center text-cream-50/60">
                      Nothing selected yet. Tap “Select” on any cake.
                    </li>
                  )}
                  <AnimatePresence initial={false}>
                    {list.map((i) => {
                      const each = i.prices[branch];
                      const unit =
                        i.unit === "per_lb"
                          ? "lb"
                          : i.per && i.per !== "lb" && i.per !== "piece"
                            ? i.per
                            : "pc";
                      const cake = i.unit === "per_lb";
                      const serves = cake ? servesFor(snapSize(i.qty)) : null;
                      return (
                        <motion.li
                          key={i.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 40 }}
                          className="flex gap-3 rounded-2xl border border-cream-50/10 bg-cocoa-950/60 p-3"
                        >
                          <Image
                            src={i.image}
                            alt=""
                            width={72}
                            height={72}
                            sizes="72px"
                            className="size-[72px] shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate text-sm font-medium">
                                {i.name}
                              </p>
                              <button
                                type="button"
                                onClick={() => remove(i.id)}
                                aria-label={`Remove ${i.name}`}
                                className="text-cream-50/40 hover:text-cherry-400"
                              >
                                <IconTrash size={16} />
                              </button>
                            </div>
                            <p className="text-xs text-cream-50/50">
                              {each !== undefined
                                ? `${npr(each)} / ${unit}${serves ? ` · ${serves.toLowerCase()}` : ""}`
                                : i.onlyAt && !i.onlyAt.includes(branch)
                                  ? `Only at ${i.onlyAt.map(branchLabel).join(" & ")}`
                                  : "Price confirmed by the branch"}
                            </p>
                            <div className="mt-2 flex items-center justify-between">
                              <div className="flex items-center rounded-full border border-cream-50/15">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQty(
                                      i.id,
                                      cake ? stepSize(i.qty, -1) : i.qty - 1,
                                    )
                                  }
                                  disabled={i.qty <= MIN_QTY[i.unit]}
                                  aria-label={`Less ${i.name}`}
                                  className="grid size-8 place-items-center disabled:opacity-30"
                                >
                                  <IconMinus size={14} />
                                </button>
                                <span className="w-14 text-center text-sm tabular-nums">
                                  {cake
                                    ? weightLabel(i.qty)
                                    : `${i.qty} ${unit}`}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQty(
                                      i.id,
                                      cake ? stepSize(i.qty, 1) : i.qty + 1,
                                    )
                                  }
                                  disabled={
                                    cake &&
                                    i.qty >= CAKE_SIZES[CAKE_SIZES.length - 1]
                                  }
                                  aria-label={`More ${i.name}`}
                                  className="grid size-8 place-items-center disabled:opacity-30"
                                >
                                  <IconPlus size={14} />
                                </button>
                              </div>
                              {each !== undefined && (
                                <span className="text-sm font-semibold tabular-nums text-caramel-300">
                                  {npr(linePrice(i, each))}
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              </div>

              {list.length > 0 && (
                <footer className="space-y-3 border-t border-cream-50/10 p-5">
                  {notHere.length > 0 && (
                    <p className="rounded-xl bg-caramel-400/10 p-3 text-xs text-caramel-200">
                      {notHere.map((i) => i.name).join(", ")}{" "}
                      {notHere.length === 1 ? "isn't" : "aren't"} sold at our{" "}
                      {getBranch(branch).city} branch. Switch branch above, or
                      the bakery will suggest an alternative.
                    </p>
                  )}
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-cream-50/60">
                      Estimated total
                    </span>
                    <span className="font-display text-3xl text-caramel-300">
                      {npr(total)}
                    </span>
                  </div>
                  {missing && (
                    <p className="text-xs text-cream-50/50">
                      Some prices are confirmed by the branch.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={checkout}
                    className="btn-primary w-full py-4 text-base"
                  >
                    <IconShoppingBag size={19} /> Order now
                  </button>
                  <p className="text-center text-[11px] text-cream-50/45">
                    Choose pickup or delivery next, then we send your order to
                    the bakery on WhatsApp or Messenger.
                  </p>
                  <button
                    type="button"
                    onClick={clear}
                    className="w-full text-center text-xs text-cream-50/50 hover:text-cream-50"
                  >
                    Clear the list
                  </button>
                </footer>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** "Select" / "Selected" toggle that adds a cake to the order list. */
export function SelectButton({
  p,
  variant = "chip",
  qty,
}: {
  p: {
    id: string;
    name: string;
    image: { src: string };
    unit: "per_lb" | "per_piece";
    prices: CartItem["prices"];
    onlyAt?: CartItem["onlyAt"];
    per?: CartItem["per"];
  };
  variant?: "chip" | "wide" | "row";
  /** Size (lb) or count to add with; defaults to 1. */
  qty?: number;
}) {
  const mounted = useMounted();
  const selected = useCart(
    (s) => mounted && s.items.some((i) => i.id === p.id),
  );
  const toggle = useCart((s) => s.toggle);
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={(e) => {
        e.stopPropagation();
        toggle(
          {
            id: p.id,
            name: p.name,
            image: p.image.src,
            unit: p.unit,
            prices: p.prices,
            onlyAt: p.onlyAt,
            per: p.per,
          },
          qty,
        );
      }}
      className={
        variant === "row"
          ? cn(
              "flex h-8 items-center gap-1 rounded-full px-3 text-xs font-semibold ring-1 transition-colors",
              selected
                ? "bg-caramel-400 text-cocoa-950 ring-caramel-400"
                : "text-cream-50/85 ring-cream-50/20 hover:bg-cream-50/10",
            )
          : variant === "wide"
            ? selected
              ? "btn-ghost border-caramel-400 py-4 text-caramel-200"
              : "btn-ghost py-4"
            : `flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md transition-colors duration-300 ${
                selected
                  ? "bg-caramel-400 text-cocoa-950"
                  : "bg-cocoa-950/70 text-cream-50 hover:bg-cocoa-950/90"
              }`
      }
    >
      {selected ? <IconCheck size={14} /> : <IconPlus size={14} />}
      {variant === "row"
        ? selected
          ? "Added"
          : "Add"
        : variant === "wide"
          ? selected
            ? "Added to your order"
            : "Add to your order"
          : selected
            ? "Selected"
            : "Select"}
    </button>
  );
}

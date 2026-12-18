"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconPencil,
  IconShoppingBag,
  IconX,
} from "@tabler/icons-react";
import { BRANCH_IDS, getBranch, type BranchId } from "@/data/branches";
import { pickupReady } from "@/data/builder";
import { useScrollLock } from "@/components/providers/Providers";
import { PickupStep, dayLabel } from "@/components/studio/Steps";
import SendOrder from "./SendOrder";
import { useMounted } from "@/lib/hooks";
import { haptic } from "@/lib/fx";
import { distanceKm, kmLabel } from "@/lib/geo";
import { menuOrderMessage, orderRef, sizeLabel } from "@/lib/order";
import { linePrice, useCart } from "@/lib/store/cart";
import { useCheckout, type CheckoutItem } from "@/lib/store/checkout";
import { clockLabel, npr } from "@/lib/time";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Order total at a branch; null if an item isn't sold there. */
function totalAt(items: CheckoutItem[], b: BranchId) {
  if (items.some((i) => i.onlyAt && !i.onlyAt.includes(b))) return null;
  const known = items.filter((i) => i.prices[b] !== undefined);
  if (!known.length) return undefined;
  return known.reduce((n, i) => n + linePrice(i, i.prices[b]!), 0);
}

/**
 * On-site checkout for menu items ("Order now" on a cake, or the order
 * list): 1. pickup / delivery details, 2. review and place the order, which
 * opens WhatsApp or Messenger with everything written for one last tap.
 */
export default function Checkout() {
  const mounted = useMounted();
  const { open, items, source, details: d, update, close } = useCheckout();
  const clearCart = useCart((s) => s.clear);
  const [step, setStep] = useState<0 | 1>(0);
  const [errors, setErrors] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [ref, setRef] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useScrollLock(open);

  // Every opening is a fresh order: step 1, new reference, valid branch.
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setErrors(false);
    setPlaced(false);
    setRef(orderRef());
    const st = useCheckout.getState();
    if (totalAt(st.items, st.details.branch) === null) {
      const ok = BRANCH_IDS.find((b) => totalAt(st.items, b) !== null);
      if (ok) st.update({ branch: ok });
    }
    const t = setTimeout(() => closeBtn.current?.focus(), 50);
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", key);
    };
  }, [open, close]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const branch = getBranch(d.branch);
  const total = totalAt(items, d.branch);
  const ready = pickupReady(d);
  const message = useMemo(
    () => menuOrderMessage(items, d, ref),
    [items, d, ref],
  );
  const gaps = [
    d.delivery && !d.address?.trim() && !d.location && "location",
    !d.date && "date",
    !d.time && "time",
  ].filter(Boolean) as string[];

  const next = () => {
    if (!ready) {
      setErrors(true);
      haptic([12, 40, 12]);
      const el = scroller.current?.querySelector<HTMLElement>(
        `[data-field="${gaps[0]}"]`,
      );
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.animate(
        [0, -8, 8, -6, 6, -3, 0].map((x) => ({
          transform: `translateX(${x}px)`,
        })),
        { duration: 450, delay: 250 },
      );
      return;
    }
    setStep(1);
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="checkout"
          className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          data-cursor="hide"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[94svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] bg-cocoa-950 ring-1 ring-cream-50/10 sm:h-[min(90svh,900px)] sm:rounded-[2rem]"
          >
            {/* header */}
            <header className="flex items-center gap-4 border-b border-cream-50/10 px-5 py-4 sm:px-7">
              <span className="grid size-10 place-items-center rounded-full bg-caramel-400/15 text-caramel-300">
                <IconShoppingBag size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p id="checkout-title" className="font-display text-xl">
                  {placed ? "Order placed" : "Order now"}
                </p>
                {!placed && (
                  <ol className="mt-1 flex items-center gap-2 text-[11px] text-cream-50/50">
                    {["Details", "Place order"].map((s, i) => (
                      <li key={s} className="flex items-center gap-2">
                        {i > 0 && <span className="h-px w-5 bg-cream-50/20" />}
                        <span
                          className={cn(
                            "flex items-center gap-1.5",
                            step === i && "font-semibold text-cream-50",
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-4 place-items-center rounded-full text-[9px]",
                              step > i
                                ? "bg-pistachio-300 text-cocoa-950"
                                : step === i
                                  ? "bg-caramel-400 text-cocoa-950"
                                  : "bg-cream-50/10",
                            )}
                          >
                            {step > i ? (
                              <IconCheck size={10} stroke={3} />
                            ) : (
                              i + 1
                            )}
                          </span>
                          {s}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
              <button
                ref={closeBtn}
                type="button"
                onClick={close}
                aria-label="Close"
                className="grid size-10 place-items-center rounded-full ring-1 ring-cream-50/15 hover:bg-cream-50/10"
              >
                <IconX size={18} />
              </button>
            </header>

            {/* body */}
            <div
              ref={scroller}
              className="flex-1 overflow-y-auto overscroll-contain"
            >
              <div className="px-5 py-6 sm:px-7">
                <Items items={items} branch={d.branch} />

                <AnimatePresence mode="wait" initial={false}>
                  {step === 0 ? (
                    <motion.div
                      key="details"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="mt-8"
                    >
                      <PickupStep
                        c={d}
                        update={update}
                        showErrors={errors}
                        priceFor={(b) => totalAt(items, b)}
                        priceLabel="Your order"
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="send"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="mt-6 space-y-6"
                    >
                      {!placed && (
                        <Summary
                          onEdit={() => setStep(0)}
                          total={total}
                          cityName={branch.city}
                        />
                      )}
                      <section className="rounded-2xl border border-caramel-400/30 bg-caramel-400/[0.05] p-4 sm:p-5">
                        <SendOrder
                          message={message}
                          branch={d.branch}
                          orderRef={ref}
                          name={d.name}
                          onSent={() => {
                            setPlaced(true);
                            if (source === "basket") clearCart();
                          }}
                          after={
                            <>
                              <Link
                                href="/menu#designs"
                                onClick={close}
                                className="btn-ghost"
                              >
                                Keep browsing
                              </Link>
                              <button
                                type="button"
                                onClick={close}
                                className="btn-primary"
                              >
                                Done
                              </button>
                            </>
                          }
                        />
                      </section>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* footer (details step) */}
            {step === 0 && (
              <footer className="border-t border-cream-50/10 px-5 py-4 sm:px-7">
                <div className="flex items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream-50/45">
                      Estimated total · {branch.city}
                    </p>
                    <p className="font-display text-2xl tabular-nums text-caramel-300">
                      {typeof total === "number" ? npr(total) : "Ask us"}
                      {d.delivery && (
                        <span className="ml-1.5 align-middle font-sans text-[11px] text-cream-50/50">
                          + delivery
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={next}
                    className={cn(
                      "btn-primary h-12 px-6",
                      !ready && "opacity-80",
                    )}
                  >
                    Continue <IconArrowRight size={18} />
                  </button>
                </div>
                {!ready && (
                  <p className="mt-2 text-right text-xs text-cream-50/50">
                    Still needed:{" "}
                    <span
                      className={cn(errors && "font-semibold text-cherry-400")}
                    >
                      {gaps
                        .map((g) =>
                          g === "location" ? "delivery location" : g,
                        )
                        .join(", ")}
                    </span>
                  </p>
                )}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Items({ items, branch }: { items: CheckoutItem[]; branch: BranchId }) {
  return (
    <ul className="space-y-2">
      {items.map((i) => {
        const each = i.prices[branch];
        const notHere = i.onlyAt && !i.onlyAt.includes(branch);
        return (
          <li
            key={i.id}
            className="flex items-center gap-3 rounded-2xl bg-cocoa-900/60 p-2.5 pr-4 ring-1 ring-cream-50/10"
          >
            {i.image ? (
              <Image
                src={i.image}
                alt=""
                width={56}
                height={56}
                sizes="56px"
                className="size-14 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <span className="size-14 shrink-0 rounded-xl bg-cocoa-800" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {i.name}
              </span>
              <span className="block text-xs text-cream-50/55">
                {sizeLabel(i)}
              </span>
            </span>
            <span className="shrink-0 text-right text-sm font-semibold tabular-nums text-caramel-300">
              {notHere
                ? "Not here"
                : each !== undefined
                  ? npr(linePrice(i, each))
                  : "Ask us"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Summary({
  onEdit,
  total,
  cityName,
}: {
  onEdit: () => void;
  total: number | null | undefined;
  cityName: string;
}) {
  const d = useCheckout((s) => s.details);
  const branch = getBranch(d.branch);
  const rows: [string, string][] = [
    ["Order type", d.delivery ? "Home delivery" : "Pickup at the bakery"],
    ["Branch", branch.city],
    [
      d.delivery ? "Delivery" : "Pickup",
      [d.date && dayLabel(d.date), d.time && clockLabel(d.time)]
        .filter(Boolean)
        .join(" · "),
    ],
  ];
  if (d.delivery) {
    if (d.address?.trim()) rows.push(["Address", d.address.trim()]);
    if (d.location)
      rows.push([
        "Map pin",
        `${d.location.label ?? "Set"}${branch.geo ? ` · about ${kmLabel(distanceKm(branch.geo, d.location))} away` : ""}`,
      ]);
  }
  if (d.name?.trim()) rows.push(["Name", d.name.trim()]);
  if (d.notes?.trim()) rows.push(["Notes", d.notes.trim()]);

  return (
    <div className="overflow-hidden rounded-2xl ring-1 ring-cream-50/10">
      <div className="flex items-center justify-between border-b border-cream-50/10 bg-cocoa-900/60 px-4 py-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cream-50/50">
          Your details
        </p>
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-1 text-xs text-caramel-300 hover:underline"
        >
          <IconPencil size={13} /> Edit
        </button>
      </div>
      <dl className="divide-y divide-cream-50/5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-4 px-4 py-2.5">
            <dt className="w-24 shrink-0 text-cream-50/50">{k}</dt>
            <dd className="min-w-0 flex-1 text-right [overflow-wrap:anywhere]">
              {v}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex items-end justify-between border-t border-dashed border-cream-50/15 bg-cocoa-900/40 px-4 py-3">
        <span className="text-sm text-cream-50/60">
          Estimated total
          <span className="block text-[11px] text-cream-50/40">
            {cityName} prices · final price confirmed in chat
          </span>
        </span>
        <span className="text-right">
          <span className="block font-display text-2xl tabular-nums text-caramel-300">
            {typeof total === "number" ? npr(total) : "Ask us"}
          </span>
          {d.delivery && (
            <span className="block text-[11px] text-cream-50/50">
              + delivery charge
            </span>
          )}
        </span>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="flex w-full items-center justify-center gap-1.5 border-t border-cream-50/10 py-2.5 text-xs text-cream-50/50 hover:text-cream-50"
      >
        <IconArrowLeft size={13} /> Back to details
      </button>
    </div>
  );
}

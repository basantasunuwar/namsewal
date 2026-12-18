"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  IconArrowLeft,
  IconArrowRight,
  IconShoppingBag,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import { CUSTOMIZATION_FEE, type Product } from "@/data/catalog";
import { cn } from "@/lib/utils";
import { useCheckout } from "@/lib/store/checkout";
import { BRANCH_IDS } from "@/data/branches";
import { BranchToggle, Price, branchLabel, useBranch } from "./BranchPrice";
import { npr } from "@/lib/time";
import { useScrollLock } from "../providers/Providers";
import { SelectButton } from "./OrderList";
import {
  CAKE_SIZES,
  MINI_FACTOR,
  isMini,
  servesFor,
  sizedPrice,
  weightLabel,
} from "@/data/builder";
import { useCart } from "@/lib/store/cart";

export type DialogProduct = Pick<
  Product,
  | "id"
  | "name"
  | "categoryName"
  | "categorySlug"
  | "price"
  | "prices"
  | "unit"
  | "customizable"
  | "image"
  | "onlyAt"
  | "credit"
  | "extra"
> & { sponge?: string };

export default function ProductDialog({
  product,
  onClose,
  onPrev,
  onNext,
  position,
}: {
  product: DialogProduct | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  position?: string;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useScrollLock(!!product);

  useEffect(() => {
    if (!product) return;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNext?.();
      if (e.key === "ArrowLeft") onPrev?.();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [product, onClose, onNext, onPrev]);

  const branch = useBranch();
  const cake = product?.unit === "per_lb";
  // Size in lb (cakes). Starts at the size already in the order list, or 1 lb.
  const inCart = useCart((s) =>
    product ? s.items.find((i) => i.id === product.id) : undefined,
  );
  const setQty = useCart((s) => s.setQty);
  const [size, setSize] = useState(1);
  useEffect(() => {
    setSize(inCart?.unit === "per_lb" ? inCart.qty : 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);
  const chooseSize = (lb: number) => {
    setSize(lb);
    if (inCart) setQty(inCart.id, lb);
  };
  const priceAt = (perLb: number) => (cake ? sizedPrice(perLb, size) : perLb);
  // An item sold only at some branches is ordered from the first of them.
  const orderFrom =
    product?.onlyAt?.length && !product.onlyAt.includes(branch)
      ? product.onlyAt[0]
      : branch;
  const orderNow = () => {
    if (!product) return;
    useCheckout.getState().start(
      [
        {
          id: product.id,
          name: product.name,
          image: product.image.src,
          unit: product.unit,
          prices: product.prices,
          onlyAt: product.onlyAt,
          qty: cake ? size : 1,
        },
      ],
      "product",
      orderFrom,
    );
  };
  const now = product?.prices[orderFrom];
  const fee = CUSTOMIZATION_FEE[branch];

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="fixed inset-0 z-[115] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-title"
        >
          <motion.div
            className="relative grid max-h-[92svh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-t-[2rem] bg-cocoa-900 sm:rounded-[2rem] md:grid-cols-[1.2fr_1fr] md:overflow-hidden"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              layoutId={`img-${product.id}`}
              className="relative flex aspect-square items-center justify-center overflow-hidden bg-cocoa-950 md:aspect-auto md:min-h-[560px]"
              drag={onNext ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) onNext?.();
                else if (info.offset.x > 80) onPrev?.();
              }}
            >
              <Image
                src={product.image.src}
                alt=""
                fill
                sizes="64px"
                aria-hidden
                className="scale-125 object-cover opacity-40 blur-2xl"
              />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={product.image.src}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.35 }}
                  className="relative flex size-full items-center justify-center p-3"
                >
                  <Image
                    src={product.image.src}
                    alt={product.image.alt}
                    width={product.image.w}
                    height={product.image.h}
                    sizes="(min-width:768px) 600px, 100vw"
                    placeholder={product.image.blur ? "blur" : "empty"}
                    blurDataURL={product.image.blur}
                    draggable={false}
                    className="pointer-events-none size-auto max-h-[80svh] rounded-2xl object-contain md:max-h-[540px]"
                    style={{
                      maxWidth: `min(100%, ${product.image.w}px)`,
                    }}
                  />
                </motion.div>
              </AnimatePresence>
              {onPrev && (
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous design"
                  className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-cocoa-950/70 backdrop-blur hover:bg-cream-50 hover:text-cocoa-950"
                >
                  <IconArrowLeft size={20} />
                </button>
              )}
              {onNext && (
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next design"
                  className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-cocoa-950/70 backdrop-blur hover:bg-cream-50 hover:text-cocoa-950"
                >
                  <IconArrowRight size={20} />
                </button>
              )}
            </motion.div>

            <div className="flex flex-col gap-6 p-7 sm:p-10 md:max-h-[92svh] md:overflow-y-auto md:overscroll-contain">
              <div>
                {product.extra ? (
                  <p className="eyebrow">
                    {product.onlyAt?.length
                      ? `${product.onlyAt.map(branchLabel).join(" & ")} only`
                      : "Cake"}
                  </p>
                ) : (
                  <Link
                    href={`/${product.categorySlug}`}
                    className="eyebrow hover:underline"
                  >
                    {product.categoryName}
                  </Link>
                )}
                <h2 id="product-title" className="mt-2 font-display text-4xl">
                  {product.name}
                </h2>
                {position && (
                  <p className="mt-1 text-sm text-cream-50/40">{position}</p>
                )}
                {product.credit && (
                  <p className="mt-2 text-xs text-cream-50/45">
                    Photo for illustration by{" "}
                    <a
                      href={product.credit.url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline hover:text-cream-50"
                    >
                      {product.credit.name}
                    </a>{" "}
                    on Pexels. Ours is made fresh to order.
                  </p>
                )}
              </div>
              <div className="rounded-2xl border border-cream-50/10 p-5">
                <BranchToggle size="sm" />
                {cake && (
                  <fieldset className="mt-5">
                    <legend className="mb-2 flex w-full items-baseline justify-between text-xs">
                      <span className="font-semibold uppercase tracking-[0.18em] text-cream-50/50">
                        Size
                      </span>
                      <span className="text-cream-50/50">
                        {servesFor(size)}
                      </span>
                    </legend>
                    <div
                      role="radiogroup"
                      aria-label="Cake size"
                      className="grid grid-cols-6 gap-1 rounded-xl bg-cocoa-950 p-1"
                    >
                      {CAKE_SIZES.map((lb) => {
                        const on = size === lb;
                        return (
                          <button
                            key={lb}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            aria-label={`${weightLabel(lb)}${isMini(lb) ? " mini cake" : ""}`}
                            onClick={() => chooseSize(lb)}
                            className={cn(
                              "relative rounded-lg py-2 text-sm font-semibold tabular-nums transition-colors",
                              on
                                ? "text-cocoa-950"
                                : "text-cream-50/70 hover:text-cream-50",
                            )}
                          >
                            {on && (
                              <motion.span
                                layoutId="dialog-size"
                                className="absolute inset-0 rounded-lg bg-caramel-400"
                                transition={{
                                  type: "spring",
                                  stiffness: 420,
                                  damping: 34,
                                }}
                              />
                            )}
                            <span className="relative">
                              {isMini(lb) ? "½" : lb}
                              <span className="ml-0.5 text-[10px] font-normal opacity-70">
                                lb
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
                <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
                  {product.prices[branch] !== undefined ? (
                    <span className="font-display text-4xl tabular-nums text-caramel-300">
                      {npr(priceAt(product.prices[branch]!))}
                    </span>
                  ) : (
                    <Price
                      prices={product.prices}
                      onlyAt={product.onlyAt}
                      className="font-display text-4xl text-caramel-300"
                      missingClassName="text-lg text-cream-50/70"
                    />
                  )}
                  {product.prices[branch] !== undefined && (
                    <span className="text-sm text-cream-50/50">
                      {cake
                        ? isMini(size)
                          ? `½ lb mini · about ${Math.round(MINI_FACTOR * 100)}% of ${npr(product.prices[branch]!)}/lb`
                          : `${weightLabel(size)} · ${npr(product.prices[branch]!)} per lb`
                        : "per piece"}
                    </span>
                  )}
                </p>
                <dl
                  className="mt-4 grid gap-px overflow-hidden rounded-xl bg-cream-50/10 text-sm"
                  style={{
                    gridTemplateColumns: `repeat(${Math.min(BRANCH_IDS.length, 3)}, minmax(0, 1fr))`,
                  }}
                >
                  {BRANCH_IDS.map((b) => (
                    <div
                      key={b}
                      className={cn(
                        "bg-cocoa-950 px-4 py-2.5 transition-colors",
                        b === branch && "bg-caramel-400/10",
                      )}
                    >
                      <dt className="text-xs text-cream-50/50">
                        {branchLabel(b)}
                      </dt>
                      <dd className="font-semibold tabular-nums">
                        {product.prices[b] !== undefined
                          ? npr(priceAt(product.prices[b]!))
                          : product.onlyAt
                            ? "Not sold here"
                            : "Ask the branch"}
                      </dd>
                    </div>
                  ))}
                </dl>
                {product.customizable &&
                  !product.extra &&
                  fee !== undefined && (
                    <p className="mt-3 text-sm text-cream-50/60">
                      + {npr(fee)} for custom messages, colours or extra
                      decorations. Final price confirmed by the bakery.
                    </p>
                  )}
              </div>
              <div className="mt-auto flex flex-col gap-3">
                <button
                  type="button"
                  onClick={orderNow}
                  className="btn-primary py-4 text-base"
                >
                  <IconShoppingBag size={19} /> Order now
                  {now !== undefined && (
                    <span className="font-normal opacity-70">
                      · {npr(priceAt(now))}
                    </span>
                  )}
                </button>
                {orderFrom !== branch && (
                  <p className="text-center text-xs text-cream-50/55">
                    Made at our {branchLabel(orderFrom)} branch.
                  </p>
                )}
                <div
                  className={cn("grid gap-3", !product.extra && "grid-cols-2")}
                >
                  <SelectButton
                    p={product}
                    variant="wide"
                    qty={cake ? size : 1}
                  />
                  {!product.extra && (
                    <Link
                      href={`/build?sponge=${product.sponge ?? "vanilla"}${cake ? `&weight=${size}` : ""}`}
                      className="btn-ghost py-4"
                    >
                      <IconSparkles size={18} /> Customise
                    </Link>
                  )}
                </div>
                <p className="text-center text-[11px] leading-relaxed text-cream-50/45">
                  Order here in a few taps. We send it to the bakery on WhatsApp
                  or Messenger, where they confirm the final price.
                </p>
              </div>
            </div>

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-cream-50 text-cocoa-950 shadow-lg transition-transform hover:rotate-90"
            >
              <IconX size={20} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

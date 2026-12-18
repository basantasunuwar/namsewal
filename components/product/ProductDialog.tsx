"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBrandMessenger,
  IconBrandWhatsapp,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import { CUSTOMIZATION_FEE, type Product } from "@/data/catalog";
import { cn } from "@/lib/utils";
import { messengerLink, productMessage, whatsappLink } from "@/lib/order";
import { BRANCH_IDS } from "@/data/branches";
import { BranchToggle, Price, branchLabel, useBranch } from "./BranchPrice";
import { npr } from "@/lib/time";
import { useScrollLock } from "../providers/Providers";
import { SelectButton } from "./OrderList";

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
  // An item sold only at some branches is ordered from the first of them.
  const orderFrom =
    product?.onlyAt?.length && !product.onlyAt.includes(branch)
      ? product.onlyAt[0]
      : branch;
  const wa = product
    ? whatsappLink(orderFrom, productMessage(product, orderFrom))
    : null;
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
          data-lenis-prevent
        >
          <motion.div
            className="relative grid max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-t-[2rem] bg-cocoa-900 sm:rounded-[2rem] md:grid-cols-[1.2fr_1fr] md:overflow-hidden"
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

            <div className="flex flex-col gap-6 p-7 sm:p-10">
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
                <p className="mt-4 flex items-baseline gap-2">
                  <Price
                    prices={product.prices}
                    onlyAt={product.onlyAt}
                    className="font-display text-4xl text-caramel-300"
                    missingClassName="text-lg text-cream-50/70"
                  />
                  {product.prices[branch] !== undefined && (
                    <span className="text-base text-cream-50/50">
                      {product.unit === "per_lb" ? "per lb" : "per piece"}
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
                          ? npr(product.prices[b]!)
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
                {!product.extra && (
                  <Link
                    href={`/build?sponge=${product.sponge ?? "vanilla"}`}
                    className="btn-primary py-4"
                  >
                    <IconSparkles size={18} /> Customise in the Cake Studio
                  </Link>
                )}
                <SelectButton p={product} variant="wide" />
                {orderFrom !== branch && (
                  <p className="text-sm text-cream-50/60">
                    Order from our {branchLabel(orderFrom)} branch:
                  </p>
                )}
                <div className="grid grid-cols-2 gap-3">
                  {wa && (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-ghost"
                    >
                      <IconBrandWhatsapp size={18} /> WhatsApp
                    </a>
                  )}
                  <a
                    href={messengerLink()}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost"
                  >
                    <IconBrandMessenger size={18} /> Messenger
                  </a>
                </div>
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

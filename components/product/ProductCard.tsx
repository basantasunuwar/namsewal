"use client";

import { motion } from "framer-motion";
import { IconArrowUpRight, IconEye } from "@tabler/icons-react";
import { CUSTOMIZATION_FEE } from "@/data/catalog";
import { npr } from "@/lib/time";
import { Price, useBranch } from "./BranchPrice";
import { TiltCard } from "../ui/motion";
import type { DialogProduct } from "./ProductDialog";
import ProductImage from "./ProductImage";
import { SelectButton } from "./OrderList";

export default function ProductCard({
  p,
  onOpen,
  index = 0,
}: {
  p: DialogProduct;
  onOpen: () => void;
  index?: number;
}) {
  const unit = p.unit === "per_lb" ? "per lb" : "per piece";
  const branch = useBranch();
  const fee = CUSTOMIZATION_FEE[branch];
  return (
    <div className="group/pc relative h-full transition-transform duration-500 ease-out-expo hover:-translate-y-1.5 active:scale-[0.98]">
      <TiltCard max={6} className="h-full rounded-3xl">
        <button
          type="button"
          onClick={onOpen}
          className="flex size-full flex-col overflow-hidden rounded-3xl border border-cream-50/10 bg-cocoa-900 text-left shadow-lg shadow-black/30 outline-none transition-[border-color,box-shadow] duration-500 hover:border-caramel-400/50 hover:shadow-[0_24px_60px_-24px_rgba(212,163,115,0.45)] focus-visible:ring-2 focus-visible:ring-caramel-400"
          aria-label={`${p.name}, ${unit}. View details`}
        >
          <motion.div
            layoutId={`img-${p.id}`}
            className="relative aspect-square w-full overflow-hidden bg-cocoa-950"
            initial={{ clipPath: "inset(12% 12% 12% 12% round 24px)" }}
            whileInView={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }}
            viewport={{ once: true, margin: "-5% 0px" }}
            transition={{
              duration: 0.9,
              ease: [0.22, 1, 0.36, 1],
              delay: (index % 4) * 0.05,
            }}
          >
            <div className="absolute inset-0 transition-transform duration-[1.1s] ease-out-expo group-hover/pc:scale-[1.07]">
              <ProductImage
                image={p.image}
                sizes="(min-width:1280px) 22vw, (min-width:1024px) 30vw, 48vw"
              />
            </div>
            {p.credit && (
              <span className="absolute left-2 top-2 rounded-full bg-cocoa-950/70 px-2 py-0.5 text-[10px] text-cream-50/75 backdrop-blur">
                Photo for illustration
              </span>
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-cocoa-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover/pc:opacity-100" />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-[-60%] w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-cream-50/25 to-transparent transition-transform duration-[1.1s] ease-out-expo group-hover/pc:translate-x-[420%]"
            />
            <span className="absolute bottom-3 right-3 hidden translate-y-3 items-center gap-1.5 rounded-full bg-cream-50 px-3 py-1.5 text-xs font-semibold text-cocoa-950 opacity-0 shadow-lg transition-all duration-500 ease-out-expo group-hover/pc:translate-y-0 group-hover/pc:opacity-100 md:flex">
              <IconEye size={14} /> View
            </span>
          </motion.div>

          <div className="flex flex-1 flex-col gap-1 p-3 sm:p-5">
            <p className="truncate text-[10px] uppercase tracking-[0.2em] text-caramel-400 sm:text-[11px]">
              {p.categoryName}
            </p>
            <p className="font-display text-base leading-tight transition-colors duration-300 group-hover/pc:text-caramel-200 sm:text-xl">
              {p.name}
            </p>
            <div className="mt-auto flex items-end justify-between gap-2 pt-2 sm:pt-3">
              <div>
                <p className="text-xs sm:text-sm">
                  <Price
                    prices={p.prices}
                    onlyAt={p.onlyAt}
                    className="font-semibold text-caramel-300"
                    missingClassName="text-cream-50/60"
                  />{" "}
                  {p.prices[branch] !== undefined && (
                    <span className="text-cream-50/50">{unit}</span>
                  )}
                </p>
                {p.customizable && fee !== undefined && (
                  <p className="hidden text-xs text-cream-50/40 sm:block">
                    +{npr(fee)} for customisation
                  </p>
                )}
              </div>
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-cream-50/15 transition-all duration-500 group-hover/pc:rotate-45 group-hover/pc:border-caramel-400 group-hover/pc:bg-caramel-400 group-hover/pc:text-cocoa-950 sm:size-9">
                <IconArrowUpRight size={16} />
              </span>
            </div>
          </div>
        </button>
      </TiltCard>
      {/* After the card and lifted forward: a tilting 3D card must never
          cover it (Safari ignores z-index against 3D transforms). */}
      <div className="absolute right-3 top-3 z-20 [transform:translateZ(80px)]">
        <SelectButton p={p} />
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { CUSTOMIZATION_FEE } from "@/data/catalog";
import { TiltCard } from "../ui/motion";
import type { DialogProduct } from "./ProductDialog";
import ProductImage from "./ProductImage";

export default function ProductCard({
  p,
  onOpen,
  index = 0,
}: {
  p: DialogProduct;
  onOpen: () => void;
  index?: number;
}) {
  return (
    <TiltCard max={6} className="h-full rounded-3xl">
      <button
        type="button"
        onClick={onOpen}
        className="flex size-full flex-col overflow-hidden rounded-3xl border border-cream-50/10 bg-cocoa-900 text-left transition-colors hover:border-caramel-400/50"
        aria-label={`${p.name}, NRS ${p.price} ${p.unit === "per_lb" ? "per lb" : "per piece"}. View details`}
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
          <ProductImage
            image={p.image}
            sizes="(min-width:1280px) 22vw, (min-width:1024px) 30vw, 48vw"
          />
        </motion.div>
        <div className="flex flex-1 flex-col gap-1 p-3 sm:p-5">
          <p className="truncate text-[10px] uppercase tracking-[0.2em] text-caramel-400 sm:text-[11px]">
            {p.categoryName}
          </p>
          <p className="font-display text-base leading-tight sm:text-xl">
            {p.name}
          </p>
          <p className="mt-auto pt-2 text-xs sm:pt-3 sm:text-sm">
            <span className="font-semibold text-caramel-300">
              NRS {p.price}
            </span>{" "}
            <span className="text-cream-50/50">
              {p.unit === "per_lb" ? "per lb" : "per piece"}
            </span>
          </p>
          {p.customizable && (
            <p className="hidden text-xs text-cream-50/40 sm:block">
              +NRS {CUSTOMIZATION_FEE} for customisation
            </p>
          )}
        </div>
      </button>
    </TiltCard>
  );
}

"use client";

import { AnimatePresence, motion } from "framer-motion";
import { IconMapPin } from "@tabler/icons-react";
import { useId } from "react";
import {
  DEFAULT_BRANCH,
  branches,
  getBranch,
  isBranchId,
  type BranchId,
} from "@/data/branches";
import type { BranchPrice } from "@/data/prices";
import { useMounted } from "@/lib/hooks";
import { useUI } from "@/lib/store/ui";
import { npr } from "@/lib/time";
import { cn } from "@/lib/utils";

const BRANCHES = branches.map((b) => ({ id: b.id, label: b.city }));

export const branchLabel = (b: BranchId) => getBranch(b).city;

/**
 * The branch whose prices are shown. The first branch until mounted, so
 * server and client render the same markup; then the visitor's saved choice
 * (ignored if that branch no longer exists).
 */
export function useBranch(): BranchId {
  const mounted = useMounted();
  const branch = useUI((s) => s.branch);
  return mounted && isBranchId(branch) ? branch : DEFAULT_BRANCH;
}

/** Segmented "Prices for: Itahari | Kathmandu | …" switch, remembered site-wide. */
export function BranchToggle({
  className,
  label = true,
  size = "md",
}: {
  className?: string;
  label?: boolean;
  size?: "sm" | "md";
}) {
  const id = useId();
  const branch = useBranch();
  const setBranch = useUI((s) => s.setBranch);
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {label && (
        <span className="flex items-center gap-1.5 whitespace-nowrap text-xs text-cream-50/55">
          <IconMapPin size={14} className="text-caramel-400" />
          Prices for
        </span>
      )}
      <div
        role="radiogroup"
        aria-label="Show prices for branch"
        className="relative flex rounded-full border border-cream-50/15 bg-cocoa-900/70 p-1"
      >
        {BRANCHES.map((b) => {
          const active = branch === b.id;
          return (
            <button
              key={b.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setBranch(b.id)}
              className={cn(
                "relative rounded-full font-semibold transition-colors duration-300",
                size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm",
                active
                  ? "text-cocoa-950"
                  : "text-cream-50/65 hover:text-cream-50",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`branch-pill-${id}`}
                  className="absolute inset-0 rounded-full bg-caramel-400"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <span className="relative">{b.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Price at the selected branch; the number slides when the branch changes.
 * A branch without a price yet says so instead of guessing.
 */
export function Price({
  prices,
  className,
  missingClassName,
  onlyAt,
}: {
  prices: BranchPrice;
  className?: string;
  missingClassName?: string;
  /** Sold only at these branches: elsewhere says "Only at …" instead of "Ask". */
  onlyAt?: BranchId[];
}) {
  const branch = useBranch();
  const value = prices[branch];
  const missing = onlyAt?.length
    ? `Only at ${onlyAt.map(branchLabel).join(" & ")}`
    : `Ask our ${branchLabel(branch)} branch`;
  return (
    <span className="relative inline-flex overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${branch}-${value ?? "x"}`}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "inline-block",
            value === undefined
              ? missingClassName
              : cn("whitespace-nowrap", className),
          )}
        >
          {value === undefined ? missing : npr(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * "from NRS 550 per lb" at the selected branch, or, when that branch has no
 * price yet, just "Ask our Kathmandu branch" (no dangling "from"/"per lb").
 */
export function FromPrice({
  prices,
  unit,
  priceClassName,
  unitClassName = "text-cream-50/60",
  missingClassName = "text-cream-50/75",
}: {
  prices: BranchPrice;
  unit?: string;
  priceClassName?: string;
  unitClassName?: string;
  missingClassName?: string;
}) {
  const branch = useBranch();
  if (prices[branch] === undefined)
    return (
      <span className={missingClassName}>
        Ask our {branchLabel(branch)} branch
      </span>
    );
  return (
    <>
      from <Price prices={prices} className={priceClassName} />
      {unit && <span className={unitClassName}> {unit}</span>}
    </>
  );
}

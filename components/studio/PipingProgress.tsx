"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  IconBrush,
  IconBuildingStore,
  IconCake,
  IconCherry,
  IconDroplet,
  IconHeart,
  IconReceipt,
  IconRefresh,
  IconScale,
  IconWriting,
  type Icon,
} from "@tabler/icons-react";
import { STEPS, type StepId } from "@/data/builder";
import { cn } from "@/lib/utils";

export const STEP_ICONS: Record<StepId, Icon> = {
  shape: IconHeart,
  size: IconScale,
  sponge: IconCake,
  filling: IconDroplet,
  frosting: IconBrush,
  toppings: IconCherry,
  message: IconWriting,
  pickup: IconBuildingStore,
  review: IconReceipt,
};

/**
 * Slim progress header: "03 / 09 · Sponge", the next step on the right and
 * one thin segment per step (finished steps can be clicked to jump back).
 */
export default function PipingProgress({
  step,
  onJump,
  maxReached,
  onReset,
}: {
  step: number;
  onJump: (i: number) => void;
  maxReached: number;
  /** Shown once the visitor has moved past the first step. */
  onReset?: () => void;
}) {
  const cur = STEPS[step];
  const next = STEPS[step + 1];
  const Icon = STEP_ICONS[cur.id];
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <nav aria-label="Cake Studio steps">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-caramel-400/15 text-caramel-300">
            <Icon size={17} />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cream-50/45">
              Step{" "}
              <span className="tabular-nums text-cream-50">
                {pad(step + 1)}
              </span>{" "}
              / {pad(STEPS.length)}
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={cur.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="text-sm font-semibold"
              >
                {cur.label}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <p className="text-right text-xs text-cream-50/45">
            {next ? (
              <>
                Next
                <span className="block text-cream-50/80">{next.label}</span>
              </>
            ) : (
              <span className="text-pistachio-300">Last step</span>
            )}
          </p>
          {onReset && step > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-cream-50/70 ring-1 ring-cream-50/15 transition-colors hover:bg-cream-50/10 hover:text-cream-50"
            >
              <IconRefresh size={14} />
              Start over
            </button>
          )}
        </div>
      </div>

      <ol className="mt-4 flex gap-1">
        {STEPS.map((s, i) => {
          const done = i < step;
          const current = i === step;
          return (
            <li key={s.id} className="flex-1">
              <button
                type="button"
                disabled={i > maxReached || current}
                onClick={() => onJump(i)}
                aria-current={current ? "step" : undefined}
                aria-label={`Step ${i + 1}: ${s.label}${done ? " (done)" : ""}`}
                title={s.label}
                className="group block w-full py-2 disabled:cursor-default"
              >
                <span className="relative block h-1 overflow-hidden rounded-full bg-cream-50/10 transition-colors group-enabled:group-hover:bg-cream-50/25">
                  <motion.span
                    className={cn(
                      "absolute inset-0 origin-left rounded-full",
                      current ? "bg-cream-50" : "bg-caramel-400",
                    )}
                    initial={false}
                    animate={{ scaleX: done || current ? 1 : 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

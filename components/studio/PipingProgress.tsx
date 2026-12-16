"use client";

import { motion } from "framer-motion";
import { STEPS } from "@/data/builder";
import { cn } from "@/lib/utils";

/** A piping bag that empties as the cake comes together. */
export default function PipingProgress({
  step,
  onJump,
  maxReached,
}: {
  step: number;
  onJump: (i: number) => void;
  maxReached: number;
}) {
  const pct = step / (STEPS.length - 1);
  return (
    <div className="flex items-center gap-4">
      <svg
        width="40"
        height="56"
        viewBox="0 0 40 56"
        aria-hidden
        className="shrink-0"
      >
        <defs>
          <clipPath id="bag">
            <path d="M4 4h32L22 46h-4Z" />
          </clipPath>
        </defs>
        <path
          d="M4 4h32L22 46h-4Z"
          fill="#3A2418"
          stroke="#D4A373"
          strokeWidth="1.5"
        />
        <motion.rect
          x="0"
          width="40"
          height="46"
          fill="#F3E0C7"
          clipPath="url(#bag)"
          initial={false}
          animate={{ y: 4 + pct * 42 }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
        />
        <path d="M17 46h6l-1 6h-4Z" fill="#D4A373" />
        <motion.circle
          cx="20"
          r="2.5"
          fill="#F3E0C7"
          initial={false}
          animate={{ cy: [52, 56], opacity: [1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 0.6 }}
          key={step}
        />
      </svg>
      <ol className="flex flex-1 gap-1" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s.id} className="flex-1">
            <button
              type="button"
              disabled={i > maxReached}
              onClick={() => onJump(i)}
              aria-current={i === step ? "step" : undefined}
              aria-label={`Step ${i + 1}: ${s.label}`}
              className="group block w-full py-2 disabled:cursor-not-allowed"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-colors duration-500",
                  i < step
                    ? "bg-caramel-400"
                    : i === step
                      ? "bg-cream-50"
                      : "bg-cream-50/15 group-enabled:group-hover:bg-cream-50/30",
                )}
              />
              <span
                className={cn(
                  "mt-2 hidden text-[10px] uppercase tracking-wider xl:block",
                  i === step ? "text-cream-50" : "text-cream-50/40",
                )}
              >
                {s.label}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

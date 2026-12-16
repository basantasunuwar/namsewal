"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { ACHIEVEMENTS, type AchievementId } from "@/data/achievements";
import { useMounted } from "@/lib/hooks";
import { useAchievements } from "@/lib/store/achievements";
import { cn } from "@/lib/utils";
import Medal from "../ui/Medal";

const LINKS: Partial<Record<AchievementId, string>> = {
  "first-crack": "/",
  "master-mixer": "/",
  "cherry-picker": "/black-forest",
  explorer: "/menu",
  globetrotter: "/branches",
  "cake-architect": "/build",
  "colour-artist": "/build",
  "tower-builder": "/build",
  "feeling-lucky": "/build",
  "order-up": "/build",
};

function Ring({ value, size = 120 }: { value: number; size?: number }) {
  const r = size / 2 - 6;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90" aria-hidden>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="#3A2418"
        strokeWidth="8"
        fill="none"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="#D4A373"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - value) }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

export default function TrophyCabinet() {
  const mounted = useMounted();
  const { unlocked, categories, branches, colours, reset } = useAchievements();
  const [confirm, setConfirm] = useState(false);

  const progress: Partial<Record<AchievementId, number>> = {
    explorer: categories.length,
    globetrotter: branches.length,
    "colour-artist": colours.length,
  };
  const count = mounted ? Object.keys(unlocked).length : 0;

  return (
    <section className="container-x pb-32">
      <div className="mb-14 flex flex-col items-center gap-6 rounded-[2rem] border border-cream-50/10 bg-cocoa-900 p-8 sm:flex-row sm:p-10">
        <div className="relative">
          <Ring value={count / ACHIEVEMENTS.length} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-3xl tabular-nums">{count}</span>
            <span className="text-xs text-cream-50/50">
              of {ACHIEVEMENTS.length}
            </span>
          </div>
        </div>
        <div className="flex-1 text-center sm:text-left">
          <p className="font-display text-3xl">
            {count === ACHIEVEMENTS.length
              ? "Head Baker! You've done it all."
              : count === 0
                ? "Your cabinet is empty… for now."
                : "Keep going, you're rising nicely."}
          </p>
          <p className="mt-2 text-cream-50/60">
            Badges are stored only in this browser. No account needed.
          </p>
        </div>
        {count > 0 &&
          (confirm ? (
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-cherry"
                onClick={() => {
                  reset();
                  setConfirm(false);
                }}
              >
                Yes, reset
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setConfirm(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setConfirm(true)}
            >
              Reset progress
            </button>
          ))}
      </div>

      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {ACHIEVEMENTS.map((a, i) => {
          const on = mounted && !!unlocked[a.id];
          const p = progress[a.id];
          const href = LINKS[a.id];
          return (
            <motion.li
              key={a.id}
              initial={{ opacity: 0, y: 40, rotateX: -30 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{
                delay: (i % 4) * 0.08,
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformPerspective: 800 }}
              className={cn(
                "group relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl border p-8 text-center",
                on
                  ? "border-caramel-400/40 bg-gradient-to-b from-cocoa-800 to-cocoa-900"
                  : "border-cream-50/10 bg-cocoa-900/60",
              )}
            >
              {on && (
                <span
                  aria-hidden
                  className="absolute inset-0 opacity-40"
                  style={{
                    background: `radial-gradient(circle at 50% 20%, ${a.color}55, transparent 60%)`,
                  }}
                />
              )}
              <motion.div
                whileHover={on ? { rotate: [0, -10, 10, 0], scale: 1.08 } : {}}
                transition={{ duration: 0.6 }}
                className="relative"
              >
                <Medal a={a} unlocked={on} size={104} />
              </motion.div>
              <div className="relative">
                <p
                  className={cn(
                    "font-display text-2xl",
                    !on && "text-cream-50/60",
                  )}
                >
                  {a.title}
                </p>
                <p className="mt-1 text-sm text-cream-50/60">{a.hint}</p>
                {a.goal && !on && mounted && (
                  <div className="mx-auto mt-4 h-1.5 w-32 overflow-hidden rounded-full bg-cocoa-700">
                    <div
                      className="h-full rounded-full bg-caramel-400 transition-all"
                      style={{
                        width: `${Math.min(1, (p ?? 0) / a.goal) * 100}%`,
                      }}
                    />
                  </div>
                )}
                {a.goal && !on && mounted && (
                  <p className="mt-1 text-xs tabular-nums text-cream-50/40">
                    {Math.min(p ?? 0, a.goal)} / {a.goal}
                  </p>
                )}
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em]">
                  {on ? (
                    <span className="text-pistachio-300">
                      Unlocked{" "}
                      {new Date(unlocked[a.id]!).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  ) : href ? (
                    <Link
                      href={href}
                      className="text-caramel-400 hover:underline"
                    >
                      Go unlock →
                    </Link>
                  ) : (
                    <span className="text-cream-50/30">Locked</span>
                  )}
                </p>
              </div>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

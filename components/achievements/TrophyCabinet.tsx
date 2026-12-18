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

/**
 * Progress as a layered cake: sponge and cream rise from the plate as badges
 * unlock; a cherry drops on top when every badge is earned.
 */
function CakeMeter({ value }: { value: number }) {
  const H = 96; // cake height inside the 140×140 box
  return (
    <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden>
      <defs>
        <clipPath id="cm-cake">
          <rect x="22" y="30" width="96" height={H} rx="10" />
        </clipPath>
        <pattern
          id="cm-layers"
          width="96"
          height="24"
          patternUnits="userSpaceOnUse"
          x="22"
          y="30"
        >
          <rect width="96" height="17" fill="#5A3424" />
          <rect y="17" width="96" height="7" fill="#FFF8F0" />
        </pattern>
      </defs>
      <ellipse cx="70" cy="130" rx="62" ry="7" fill="#3A2418" />
      <rect
        x="22"
        y="30"
        width="96"
        height={H}
        rx="10"
        fill="none"
        stroke="#3A2418"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <g clipPath="url(#cm-cake)">
        <motion.rect
          x="22"
          width="96"
          fill="url(#cm-layers)"
          initial={{ y: 30 + H, height: 0 }}
          animate={{ y: 30 + H * (1 - value), height: H * value }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M22 0 h96 v6 q-6 10 -12 0 q-6 12 -12 0 q-6 8 -12 0 q-6 12 -12 0 q-6 9 -12 0 q-6 12 -12 0 q-6 8 -12 0 q-6 11 -12 0z"
          fill="#FFFDF9"
          initial={{ y: 30 + H }}
          animate={{ y: 30 + H * (1 - value), opacity: value > 0 ? 1 : 0 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </g>
      {value >= 1 && (
        <motion.g
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 12,
            delay: 1.4,
          }}
        >
          <path
            d="M70 18 q4 -10 12 -12"
            stroke="#4E6B2F"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="70" cy="22" r="8" fill="#B3261E" />
          <circle cx="67" cy="19" r="2" fill="#FFFFFF88" />
        </motion.g>
      )}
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
          <CakeMeter value={count / ACHIEVEMENTS.length} />
          <div className="absolute -right-2 top-0 rounded-full bg-caramel-400 px-2.5 py-1 text-xs font-semibold tabular-nums text-cocoa-950">
            {count}/{ACHIEVEMENTS.length}
          </div>
        </div>
        <div className="flex-1 text-center sm:text-left">
          <p className="font-display text-3xl">
            {count === ACHIEVEMENTS.length
              ? "Head Baker! Cherry on top."
              : count === 0
                ? "The display case is empty… for now."
                : "Keep going, your cake is rising nicely."}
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
                "group relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl border p-8 pb-10 text-center",
                on
                  ? "border-caramel-400/40 bg-gradient-to-b from-cocoa-800 to-cocoa-900"
                  : "border-cream-50/10 bg-cocoa-900/60",
              )}
            >
              {/* Display-case glass: a sheen sweeps across on hover */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-cream-50/10 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-[450%]"
              />
              {/* Wooden shelf edge */}
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-3 bg-gradient-to-b from-[#8A5A3B] to-[#5A3424]"
              />
              {on && (
                <span className="absolute left-4 top-4 rotate-[-8deg] rounded-full bg-cherry-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-cream-50">
                  Fresh
                </span>
              )}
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
                {!on && (
                  <span
                    aria-hidden
                    className="absolute -inset-3 rounded-t-full border border-cream-50/15 bg-gradient-to-br from-cream-50/10 to-transparent backdrop-blur-[1px]"
                  />
                )}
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
                    <span className="text-cream-50/30">Still baking…</span>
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

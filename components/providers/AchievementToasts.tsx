"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect } from "react";
import { getAchievement } from "@/data/achievements";
import { useAchievements } from "@/lib/store/achievements";
import { burst, sfx } from "@/lib/fx";
import Medal from "../ui/Medal";

export default function AchievementToasts() {
  const current = useAchievements((s) => s.queue[0]);
  const dismiss = useAchievements((s) => s.dismiss);

  useEffect(() => {
    if (!current) return;
    burst({ x: 0.85, y: 0.85 }, current === "head-baker" ? 2 : 0.6);
    sfx(current === "head-baker" ? "fanfare" : "bell");
    const id = window.setTimeout(dismiss, 4200);
    return () => window.clearTimeout(id);
  }, [current, dismiss]);

  const a = current ? getAchievement(current) : null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-20 z-[110] flex justify-end sm:left-auto sm:right-6 sm:top-24"
    >
      <AnimatePresence mode="wait">
        {a && (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: -40, scale: 0.8, rotate: -4 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, x: 80, transition: { duration: 0.3 } }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="pointer-events-auto relative flex w-full max-w-sm items-center gap-4 overflow-hidden rounded-2xl border border-caramel-400/30 bg-cocoa-900/95 p-3 pr-5 shadow-2xl shadow-black/50 backdrop-blur-md"
          >
            <div className="relative">
              {/* Steam rising: fresh out of the oven */}
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="absolute -top-2 h-6 w-1.5 rounded-full bg-cream-50/40 blur-[2px]"
                  style={{ left: 20 + i * 11 }}
                  initial={{ opacity: 0, y: 6, scaleY: 0.6 }}
                  animate={{
                    opacity: [0, 0.8, 0],
                    y: -22,
                    scaleY: 1.3,
                    x: [0, i % 2 ? 4 : -4, 0],
                  }}
                  transition={{
                    duration: 1.8,
                    delay: 0.3 + i * 0.25,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              ))}
              <motion.div
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 12,
                  delay: 0.1,
                }}
              >
                <Medal a={a} unlocked size={64} />
              </motion.div>
            </div>
            {/* Oven timer bar: shows how long the ticket stays */}
            <motion.span
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-caramel-400"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 4.2, ease: "linear" }}
            />
            <div className="min-w-0 flex-1">
              <p className="eyebrow !text-[10px]">Fresh from the oven</p>
              <p className="font-display text-xl">{a.title}</p>
              <p className="truncate text-xs text-cream-50/60">{a.hint}</p>
            </div>
            <Link
              href="/achievements"
              onClick={dismiss}
              className="text-xs font-semibold text-caramel-400 underline-offset-4 hover:underline"
            >
              View
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

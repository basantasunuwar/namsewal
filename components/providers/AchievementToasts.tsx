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
    sfx(current === "head-baker" ? "fanfare" : "ding");
    const id = window.setTimeout(dismiss, 4200);
    return () => window.clearTimeout(id);
  }, [current, dismiss]);

  const a = current ? getAchievement(current) : null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[110] flex justify-end sm:bottom-6 sm:right-6"
    >
      <AnimatePresence mode="wait">
        {a && (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 60, scale: 0.8, rotate: -4 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, x: 80, transition: { duration: 0.3 } }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-4 rounded-2xl border border-caramel-400/30 bg-cocoa-900/95 p-3 pr-5 shadow-2xl shadow-black/50 backdrop-blur-md"
          >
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
            <div className="min-w-0 flex-1">
              <p className="eyebrow !text-[10px]">Achievement unlocked</p>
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

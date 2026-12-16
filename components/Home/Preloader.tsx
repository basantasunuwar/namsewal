"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const KEY = "namsewal-preloaded";

/** Oven door with a temperature dial: plays once per session. */
export default function Preloader() {
  const [show, setShow] = useState(true);
  const [temp, setTemp] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (sessionStorage.getItem(KEY) || reduce) {
      setShow(false);
      return;
    }
    sessionStorage.setItem(KEY, "1");
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1300);
      setTemp(Math.round(180 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(() => setShow(false), 250);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[140] flex animate-fail-safe-out items-center justify-center bg-cocoa-950 [perspective:1400px]"
          exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.55 } }}
          role="status"
          aria-label="Preheating the oven"
        >
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            exit={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(255,176,112,0.55), transparent 60%)",
            }}
          />
          {[0, 1].map((side) => (
            <motion.div
              key={side}
              className="absolute inset-y-0 w-1/2 border-cocoa-700 bg-cocoa-900"
              style={{
                left: side ? "50%" : 0,
                transformOrigin: side ? "right center" : "left center",
                borderRightWidth: side ? 0 : 1,
                borderLeftWidth: side ? 1 : 0,
              }}
              exit={{
                rotateY: side ? -100 : 100,
                transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] },
              }}
            >
              <div
                className="absolute top-1/2 h-24 w-2 -translate-y-1/2 rounded-full bg-caramel-400/60"
                style={{ [side ? "left" : "right"]: 24 }}
              />
            </motion.div>
          ))}
          <motion.div
            className="relative z-10 flex flex-col items-center gap-6"
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
          >
            <div className="relative size-40">
              <svg viewBox="0 0 100 100" className="size-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  stroke="#3A2418"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  stroke="url(#heat)"
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={276.5}
                  strokeDashoffset={276.5 * (1 - temp / 180)}
                />
                <defs>
                  <linearGradient id="heat">
                    <stop offset="0" stopColor="#D4A373" />
                    <stop offset="1" stopColor="#B3261E" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-5xl tabular-nums">
                  {temp}°
                </span>
                <span className="text-[10px] uppercase tracking-[0.3em] text-cream-50/50">
                  Celsius
                </span>
              </div>
            </div>
            <p className="eyebrow">Preheating the oven</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

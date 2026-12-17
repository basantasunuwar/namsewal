"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { GREETING } from "@/data/brand";
import JoinedHands from "../ui/JoinedHands";

/** Hands start apart and press together a moment after mounting. */
function Greeting() {
  const [joined, setJoined] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setJoined(true), 60);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <JoinedHands
      joined={joined}
      fill="#D4A373"
      line="#1A0F0A"
      sleeve="#3a2216"
      className="size-20 sm:size-24"
    />
  );
}

const KEY = "namsewal-preloaded";

/** Oven preheats, then greets the visitor ("Namsewal") and opens: once per session. */
export default function Preloader() {
  const [show, setShow] = useState(true);
  const [temp, setTemp] = useState(0);
  const [greet, setGreet] = useState(false);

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
      else {
        setGreet(true);
        window.setTimeout(() => setShow(false), 1500);
      }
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
          aria-label={`${GREETING.word}! Welcome to Namsewal Bakery`}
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
            <AnimatePresence mode="wait" initial={false}>
              {greet ? (
                <motion.div
                  key="greet"
                  className="flex flex-col items-center gap-4 text-center"
                >
                  <Greeting />
                  <p className="font-display text-6xl italic text-caramel-300 sm:text-8xl">
                    {Array.from(GREETING.word).map((ch, i) => (
                      <span
                        key={i}
                        className="inline-block overflow-hidden align-bottom"
                      >
                        <motion.span
                          className="inline-block"
                          initial={{ y: "105%" }}
                          animate={{ y: "0%" }}
                          transition={{
                            duration: 0.6,
                            ease: [0.22, 1, 0.36, 1],
                            delay: i * 0.04,
                          }}
                        >
                          {ch}
                        </motion.span>
                      </span>
                    ))}
                  </p>
                  <motion.p
                    className="eyebrow"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                  >
                    Welcome to our kitchen
                  </motion.p>
                </motion.div>
              ) : (
                <motion.div
                  key="dial"
                  className="flex flex-col items-center gap-6"
                  exit={{
                    opacity: 0,
                    scale: 0.85,
                    transition: { duration: 0.25 },
                  }}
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
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

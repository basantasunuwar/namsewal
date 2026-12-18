"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
} from "framer-motion";
import { useEffect, useState } from "react";
import { branches } from "@/data/branches";
import { GREETING } from "@/data/brand";
import { useIntro } from "@/lib/store/intro";
import JoinedHands from "../ui/JoinedHands";

const KEY = "namsewal-preloaded";
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const CURTAIN: [number, number, number, number] = [0.76, 0, 0.24, 1];
/** Shortest and longest time the opening stays up, in ms. */
const MIN_MS = 1400;
const MAX_MS = 2400;

const shouldPlay = () =>
  !sessionStorage.getItem(KEY) &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs before the first paint: if the opening already played this session
 * (or motion is reduced), hide the server-rendered panel straight away, so a
 * refresh doesn't flash it.
 */
const EARLY = `try{if(sessionStorage.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("skip-preloader")}catch(e){}`;

/** False until the first page has hydrated; later navigations are client-side. */
let booted = false;

/**
 * Opening screen, once per session: the joined hands meet, the wordmark
 * rises into place, a hairline fills as the page loads, and the whole panel
 * lifts away like a curtain. The home hero starts its entrance as the panel
 * lifts (useIntro), so nothing plays out of sight. Coming back to the home
 * page later (or refreshing) shows nothing at all: no second curtain.
 */
export default function Preloader() {
  // While hydrating, match the server (panel present); on later client-side
  // visits decide at once, so the panel is never mounted just to leave again.
  const [show, setShow] = useState(() => (booted ? shouldPlay() : true));
  const [skipped, setSkipped] = useState(() => booted && !shouldPlay());
  const [joined, setJoined] = useState(false);
  const progress = useMotionValue(0);
  const finish = useIntro((s) => s.finish);

  useEffect(() => {
    booted = true;
    if (!shouldPlay()) {
      // Remove instantly: no exit animation for a screen nobody should see.
      setSkipped(true);
      setShow(false);
      finish();
      return;
    }
    sessionStorage.setItem(KEY, "1");

    const started = performance.now();
    const hands = window.setTimeout(() => setJoined(true), 250);
    const crawl = animate(progress, 0.85, { duration: 1.2, ease: "easeOut" });

    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
    });
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const cap = new Promise<void>((r) => window.setTimeout(r, MAX_MS - 400));

    let cancelled = false;
    let close = 0;
    Promise.race([Promise.all([loaded, fonts]), cap]).then(() => {
      if (cancelled) return;
      const wait = Math.max(0, MIN_MS - (performance.now() - started) - 350);
      close = window.setTimeout(() => {
        crawl.stop();
        animate(progress, 1, {
          duration: 0.35,
          ease: EASE,
          onComplete: () => {
            setShow(false);
            finish();
          },
        });
      }, wait);
    });

    return () => {
      cancelled = true;
      crawl.stop();
      window.clearTimeout(hands);
      window.clearTimeout(close);
    };
  }, [finish, progress]);

  if (skipped) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: EARLY }} />
      <AnimatePresence>
        {show && (
          <motion.div
            key="preloader"
            className="preloader-root fixed inset-0 z-[140] flex animate-fail-safe-out items-center justify-center overflow-hidden bg-cocoa-950"
            exit={{
              y: "-100%",
              transition: { duration: 0.9, ease: CURTAIN, delay: 0.15 },
            }}
            role="status"
            aria-label={`${GREETING.word}! Welcome to Namsewal Bakery`}
          >
            {/* soft warm light behind the mark */}
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(45% 40% at 50% 48%, rgba(212,163,115,0.14), transparent 70%)",
              }}
            />

            <motion.div
              className="relative flex flex-col items-center"
              exit={{
                opacity: 0,
                y: -24,
                transition: { duration: 0.35, ease: "easeIn" },
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, ease: EASE }}
              >
                <JoinedHands
                  joined={joined}
                  fill="#D4A373"
                  line="#1A0F0A"
                  sleeve="#3a2216"
                  className="size-14 sm:size-16"
                />
              </motion.div>

              <p className="mt-6 overflow-hidden pb-[0.08em] font-display text-5xl leading-none tracking-tight text-cream-50 sm:text-6xl">
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
                >
                  Namsewal
                </motion.span>
              </p>

              <motion.p
                className="mt-3 text-[11px] uppercase tracking-[0.42em] text-cream-50/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.45 }}
              >
                Bakery · {branches.map((b) => b.city).join(" · ")}
              </motion.p>

              <div
                aria-hidden
                className="mt-10 h-px w-40 overflow-hidden bg-cream-50/10 sm:w-48"
              >
                <motion.div
                  className="h-full origin-left bg-caramel-400"
                  style={{ scaleX: progress }}
                />
              </div>
            </motion.div>

            {/* a thin caramel edge rides along the bottom as the curtain lifts */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-px bg-caramel-400/40"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

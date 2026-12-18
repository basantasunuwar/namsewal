"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import {
  isLofiPlaying,
  setScrollEnergy,
  startLofi,
  stopLofi,
} from "@/lib/lofi";
import { useMounted } from "@/lib/hooks";
import { useUI } from "@/lib/store/ui";
import { cn } from "@/lib/utils";

const GESTURES = ["pointerdown", "keydown", "touchstart"] as const;

/**
 * Background café music (cozy lo-fi) for the whole site. Lives in the root
 * layout, so it keeps playing across scrolling and page changes, and it
 * follows the scroll: livelier while the page moves, mellow when it rests. Browsers only allow sound
 * after a user gesture, so it fades in on the visitor's first tap, click or
 * key press (if music is on), and pauses while the tab is hidden. The
 * floating button switches it off/on; the choice is remembered.
 */
export default function MusicPlayer() {
  const mounted = useMounted();
  const music = useUI((s) => s.music);
  const toggle = useUI((s) => s.toggleMusic);
  const on = mounted && music;

  useEffect(() => {
    if (!on) {
      stopLofi();
      return;
    }
    const begin = async (ev?: Event) => {
      // A press on the music button itself is handled by its toggle.
      if ((ev?.target as Element | null)?.closest?.("[data-music-toggle]"))
        return;
      if (await startLofi())
        GESTURES.forEach((g) => window.removeEventListener(g, begin));
    };
    GESTURES.forEach((g) =>
      window.addEventListener(g, begin, { passive: true }),
    );
    // The visitor has already interacted (e.g. just switched music on): start now.
    if (navigator.userActivation?.hasBeenActive) void begin();
    const vis = () => (document.hidden ? stopLofi() : void begin());
    document.addEventListener("visibilitychange", vis);
    return () => {
      GESTURES.forEach((g) => window.removeEventListener(g, begin));
      document.removeEventListener("visibilitychange", vis);
    };
  }, [on]);

  // Scroll speed → music energy. Sampled 10× a second; rises quickly with
  // scrolling and eases back over a few seconds once the page is still.
  useEffect(() => {
    if (!on) return;
    let lastY = window.scrollY;
    let energy = 0;
    let sent = -1;
    const id = window.setInterval(() => {
      const y = window.scrollY;
      const speed = Math.abs(y - lastY) / 100; // px per ms
      lastY = y;
      const target = Math.min(1, speed / 2);
      energy =
        target > energy ? energy + (target - energy) * 0.5 : energy * 0.93;
      if (energy < 0.02) energy = 0;
      if (isLofiPlaying() && Math.abs(energy - sent) > 0.03) {
        setScrollEnergy(energy);
        sent = energy;
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [on]);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Turn background music off" : "Turn background music on"}
      title={on ? "Music on" : "Music off"}
      data-cursor="hide"
      data-music-toggle
      className={cn(
        "fixed bottom-5 left-5 z-[90] flex h-11 items-center gap-2.5 rounded-full border px-4 text-xs font-medium backdrop-blur-md transition-colors duration-300",
        on
          ? "border-caramel-400/40 bg-cocoa-900/80 text-caramel-200"
          : "border-cream-50/15 bg-cocoa-900/70 text-cream-50/60 hover:text-cream-50",
      )}
    >
      <span aria-hidden className="flex h-4 items-end gap-[3px]">
        {[0.5, 1, 0.7, 0.9].map((h, i) => (
          <motion.span
            key={i}
            className="w-[3px] rounded-full bg-current"
            animate={
              on
                ? { height: ["30%", `${h * 100}%`, "45%", "100%", "30%"] }
                : { height: "25%" }
            }
            transition={
              on
                ? {
                    duration: 1.6 + i * 0.25,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.3 }
            }
          />
        ))}
      </span>
      <span className="hidden sm:inline">
        {on ? "Café music" : "Music off"}
      </span>
    </button>
  );
}

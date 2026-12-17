"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/** A little whisk that follows the pointer and stirs over interactive things. */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  // Over [data-cursor="hide"] the whisk steps aside (e.g. the greeting
  // button, where it would cover the hands); the normal pointer shows.
  const [hidden, setHidden] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 600, damping: 40, mass: 0.4 });

  useEffect(() => {
    const mq = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!mq.matches) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as Element | null;
      setHover(
        !!t?.closest("a, button, [role='button'], label, [data-cursor]"),
      );
      setHidden(!!t?.closest("[data-cursor='hide']"));
    };
    const d = () => setDown(true);
    const u = () => setDown(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", d);
    window.addEventListener("pointerup", u);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", d);
      window.removeEventListener("pointerup", u);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[130] mix-blend-difference"
      style={{ x: sx, y: sy }}
    >
      <motion.div
        style={{ x: "-50%", y: "-50%" }}
        animate={{
          opacity: hidden ? 0 : 1,
          scale: hidden ? 0.4 : down ? 0.8 : hover ? 1.5 : 1,
          rotate: hover ? [0, 18, -18, 0] : 0,
        }}
        transition={
          hover
            ? {
                rotate: { repeat: Infinity, duration: 0.6 },
                scale: { type: "spring", stiffness: 400 },
              }
            : { type: "spring", stiffness: 400 }
        }
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 32 32"
          fill="none"
          stroke="#FFF8F0"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <path d="M16 31V20" strokeWidth="2.4" />
          <path d="M16 20c-6-2-8-9-6-15 1-3 3-4 6-4s5 1 6 4c2 6 0 13-6 15Z" />
          <path d="M16 20c-3-3-4-10-2-17M16 20c3-3 4-10 2-17" />
        </svg>
      </motion.div>
    </motion.div>
  );
}

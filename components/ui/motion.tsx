"use client";

import {
  animate,
  motion,
  type MotionValue,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Fragment, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Headline that reveals letter by letter through a mask (words never break),
 * then stays alive: each letter lifts and warms under the cursor.
 */
export function RevealText({
  text,
  as: Tag = "h2",
  className,
  delay = 0,
  stagger = 0.06,
  immediate = false,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const show = immediate || inView;
  const words = text.split(" ");
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span
            aria-hidden
            className="mt-[-0.1em] inline-block overflow-hidden whitespace-nowrap pb-[0.12em] pt-[0.1em] align-bottom"
          >
            {Array.from(w).map((ch, j) => (
              <motion.span
                key={j}
                className="inline-block"
                initial={{ y: "115%", rotate: 10, opacity: 0 }}
                animate={show ? { y: "0%", rotate: 0, opacity: 1 } : undefined}
                transition={{
                  duration: 0.85,
                  ease: EASE,
                  delay: delay + i * stagger + j * 0.025,
                }}
              >
                <span className="inline-block transition-[transform,color] duration-300 ease-out hover:translate-y-[-0.1em] hover:text-caramel-300">
                  {ch}
                </span>
              </motion.span>
            ))}
          </span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </Tag>
  );
}

/**
 * Paragraph whose words light up one by one as it scrolls through the
 * viewport (scroll-linked, so it follows the reader in both directions).
 */
export function ScrubText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "end 0.6"],
  });
  const words = text.split(/\s+/);
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <ScrubWord
          key={i}
          p={scrollYProgress}
          range={[i / words.length, (i + 1) / words.length]}
          last={i === words.length - 1}
        >
          {w}
        </ScrubWord>
      ))}
    </p>
  );
}

function ScrubWord({
  p,
  range,
  last,
  children,
}: {
  p: MotionValue<number>;
  range: [number, number];
  last: boolean;
  children: string;
}) {
  const opacity = useTransform(p, range, [0.18, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>
      {last ? "" : " "}
    </>
  );
}

/**
 * Odometer: every digit spins down through 0–9 (twice) and lands on its
 * value when scrolled into view; other characters ("K", "+") pop in after.
 */
export function Odometer({
  value,
  className,
  delay = 0,
}: {
  value: string;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const chars = Array.from(value);
  const digits = chars.filter((c) => /\d/.test(c)).length;
  let di = 0;
  return (
    <span
      ref={ref}
      className={cn("inline-flex leading-[1.15]", className)}
      aria-label={value}
      role="img"
    >
      {chars.map((ch, i) => {
        if (!/\d/.test(ch)) {
          return (
            <motion.span
              key={i}
              aria-hidden
              className="inline-block h-[1.15em]"
              initial={{ opacity: 0, y: "40%", scale: 0.6 }}
              animate={inView ? { opacity: 1, y: "0%", scale: 1 } : undefined}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 14,
                delay: delay + 0.35 + digits * 0.12,
              }}
            >
              {ch}
            </motion.span>
          );
        }
        const d = Number(ch);
        const k = di++;
        return (
          <span
            key={i}
            aria-hidden
            className="relative inline-block"
            // clip only top/bottom so wide digits passing by aren't cut sideways
            style={{ clipPath: "inset(0 -50%)" }}
          >
            {/* the final digit sizes the column, so "1" stays narrow */}
            <span className="invisible block h-[1.15em]">{ch}</span>
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              initial={{ y: "0%" }}
              animate={inView ? { y: `${-(10 + d) * 5}%` } : undefined}
              transition={{
                duration: 1.8 + k * 0.25,
                ease: [0.16, 1, 0.3, 1],
                delay: delay + k * 0.12,
              }}
            >
              {Array.from({ length: 20 }, (_, n) => (
                <span key={n} className="block h-[1.15em]">
                  {n % 10}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/** Fade-and-rise on scroll into view. */
export function FadeIn({
  children,
  className,
  delay = 0,
  y = 30,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Number that counts up when it scrolls into view. */
export function CountUp({
  to,
  prefix = "",
  suffix = "",
  className,
  duration = 1.6,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView) return;
    if (reduce) return setV(to);
    const c = animate(0, to, {
      duration,
      ease: EASE,
      onUpdate: (n) => setV(Math.round(n)),
    });
    return () => c.stop();
  }, [inView, to, duration, reduce]);
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {v.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/** Animated value that tweens from its previous value (for live prices). */
export function Ticker({
  value,
  format,
}: {
  value: number;
  format: (n: number) => string;
}) {
  const [v, setV] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const c = animate(prev.current, value, {
      duration: 0.6,
      ease: EASE,
      onUpdate: (n) => setV(Math.round(n)),
    });
    prev.current = value;
    return () => c.stop();
  }, [value]);
  return <span className="tabular-nums">{format(v)}</span>;
}

/** Card that tilts toward the pointer with a sweeping sheen. */
export function TiltCard({
  children,
  className,
  max = 10,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 200, damping: 20 });
  const sy = useSpring(py, { stiffness: 200, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const gx = useTransform(sx, [0, 1], [0, 100]);
  const gy = useTransform(sy, [0, 1], [0, 100]);
  const sheen = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,248,240,0.28), transparent 55%)`;
  const reduce = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={cn("group relative [transform-style:preserve-3d]", className)}
    >
      {children}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: sheen }}
      />
    </motion.div>
  );
}

/** Element that leans toward the pointer. */
export function Magnetic({
  children,
  className,
  strength = 0.35,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 250, damping: 15 });
  const y = useSpring(0, { stiffness: 250, damping: 15 });
  return (
    <motion.div
      ref={ref}
      className={cn("inline-block", className)}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Image wrapper that "unwraps" like a cake box opening. */
export function Unwrap({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ clipPath: "inset(50% 50% 50% 50% round 24px)", opacity: 0 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 24px)", opacity: 1 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1.1, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

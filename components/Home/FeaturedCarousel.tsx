"use client";

import { Price } from "../product/BranchPrice";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowUpRight,
  IconSparkles,
} from "@tabler/icons-react";
import type { Product } from "@/data/catalog";
import { sfx } from "@/lib/fx";
import { useInView, useMediaQuery, useReducedMotion } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export type FeaturedItem = Pick<
  Product,
  | "id"
  | "name"
  | "categoryName"
  | "categorySlug"
  | "price"
  | "prices"
  | "unit"
  | "image"
> & {
  sponge: string;
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPRING = {
  type: "spring",
  stiffness: 150,
  damping: 24,
  mass: 0.9,
} as const;
const AUTOPLAY_MS = 5000;

/** Signed distance from `i` to the continuous position `p`, wrapped to [-n/2, n/2). */
const wrapDist = (i: number, p: number, n: number) => {
  let d = (i - p) % n;
  if (d < -n / 2) d += n;
  if (d >= n / 2) d -= n;
  return d;
};
const mod = (a: number, n: number) => ((a % n) + n) % n;

function Slide({
  item,
  index,
  pos,
  count,
  spread,
  isActive,
  onSelect,
}: {
  item: FeaturedItem;
  index: number;
  pos: MotionValue<number>;
  count: number;
  spread: number;
  isActive: boolean;
  onSelect: () => void;
}) {
  const d = useTransform(pos, (p) => wrapDist(index, p, count));
  const x = useTransform(d, (v) => `${v * spread}%`);
  const scale = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 2.2) * 0.13);
  const rotateY = useTransform(d, (v) => Math.max(-2, Math.min(2, v)) * -16);
  const opacity = useTransform(d, (v) =>
    Math.abs(v) > 2.6 ? 0 : 1 - Math.max(0, Math.abs(v) - 1.6) * 0.9,
  );
  const shade = useTransform(d, (v) => Math.min(Math.abs(v), 1.2) * 0.55);
  const zIndex = useTransform(d, (v) => 100 - Math.round(Math.abs(v) * 10));
  // Image drifts against the slide direction: depth.
  const imgX = useTransform(d, (v) => `${Math.max(-1, Math.min(1, v)) * -8}%`);

  // Tilt + sheen follow the pointer on the active card only.
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const sheen = useTransform(
    [tx, ty],
    ([a, b]: number[]) =>
      `radial-gradient(circle at ${50 + a * 60}% ${50 + b * 60}%, rgba(255,248,240,0.22), transparent 55%)`,
  );
  const rx = useTransform(ty, (v) => v * -8);
  const ry = useTransform(tx, (v) => v * 8);

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      style={{ zIndex }}
    >
      <motion.div
        className="pointer-events-auto flex w-[72vw] max-w-[420px] items-center sm:h-full sm:w-auto sm:max-w-none"
        style={{ x, scale, rotateY, opacity, transformPerspective: 1400 }}
      >
        <motion.button
          type="button"
          data-card
          onClick={onSelect}
          aria-label={`${item.name}${isActive ? " (current)" : ""}`}
          tabIndex={isActive ? 0 : -1}
          onPointerMove={(e) => {
            if (!isActive || e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            tx.set((e.clientX - r.left) / r.width - 0.5);
            ty.set((e.clientY - r.top) / r.height - 0.5);
          }}
          onPointerLeave={() => {
            animate(tx, 0, { duration: 0.5 });
            animate(ty, 0, { duration: 0.5 });
          }}
          style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
          className={cn(
            "group relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-cocoa-900 text-left shadow-2xl shadow-black/60 outline-none ring-caramel-400/0 transition-[box-shadow] duration-500 sm:h-full sm:w-auto",
            isActive &&
              "ring-1 ring-caramel-400/40 hover:shadow-[0_30px_80px_-20px_rgba(212,163,115,0.45)]",
          )}
        >
          <motion.div
            className="absolute inset-x-[-10%] inset-y-0"
            style={{ x: imgX }}
          >
            <Image
              src={item.image.src}
              alt={item.image.alt}
              fill
              sizes="(min-width:1024px) 480px, 75vw"
              placeholder={item.image.blur ? "blur" : "empty"}
              blurDataURL={item.image.blur}
              className="pointer-events-none object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
              draggable={false}
            />
          </motion.div>
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-cocoa-950"
            style={{ opacity: shade }}
          />
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: sheen }}
          />

          <span className="absolute left-4 top-4 rounded-full bg-cocoa-950/55 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-caramel-200 backdrop-blur-md">
            {item.categoryName}
          </span>

          <AnimatePresence>
            {isActive && (
              <motion.span
                className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.45, ease: EASE, delay: 0.1 }}
              >
                <span>
                  <span className="block font-display text-2xl leading-tight text-cream-50">
                    {item.name}
                  </span>
                  <span className="mt-1 block text-sm text-cream-50/70">
                    <span className="font-semibold text-caramel-300">
                      <Price prices={item.prices} />
                    </span>{" "}
                    {item.unit === "per_lb" ? "per lb" : "per piece"}
                  </span>
                </span>
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cream-50/15 backdrop-blur transition-all duration-500 group-hover:rotate-45 group-hover:bg-caramel-400 group-hover:text-cocoa-950">
                  <IconArrowUpRight size={20} />
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

export default function FeaturedCarousel({ items }: { items: FeaturedItem[] }) {
  const n = items.length;
  const start = Math.min(2, n - 1);
  const pos = useMotionValue(start);
  const [active, setActive] = useState(start);
  const [paused, setPaused] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef({ from: 0, moved: 0, unit: 300 });
  const reduce = useReducedMotion();
  const mobile = useMediaQuery("(max-width: 639px)");
  const visible = useInView(root, { rootMargin: "0px" });
  const spread = mobile ? 92 : 68;

  useMotionValueEvent(pos, "change", (v) => {
    const a = mod(Math.round(v), n);
    setActive((prev) => (prev === a ? prev : a));
  });

  const goTo = useCallback(
    (target: number) => {
      animate(pos, target, reduce ? { duration: 0 } : SPRING);
    },
    [pos, reduce],
  );
  const step = useCallback(
    (dir: number) => {
      goTo(Math.round(pos.get()) + dir);
      sfx("tick");
    },
    [goTo, pos],
  );

  // Autoplay while visible and untouched.
  useEffect(() => {
    if (reduce || paused || !visible || n < 2) return;
    const t = window.setTimeout(
      () => goTo(Math.round(pos.get()) + 1),
      AUTOPLAY_MS,
    );
    return () => window.clearTimeout(t);
  }, [active, paused, visible, reduce, n, goTo, pos]);

  const cur = items[active];

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured cakes"
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
    >
      <motion.div
        ref={stage}
        className="relative h-[min(68svh,620px)] min-h-[400px] cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[58svh]"
        onPanStart={() => {
          pos.stop();
          setPaused(true);
          const card = stage.current?.querySelector<HTMLElement>("[data-card]");
          drag.current = {
            from: pos.get(),
            moved: 0,
            unit: ((card?.offsetWidth ?? 300) * spread) / 100,
          };
        }}
        onPan={(_, info) => {
          drag.current.moved = Math.abs(info.offset.x);
          pos.set(drag.current.from - info.offset.x / drag.current.unit);
        }}
        onPanEnd={(_, info) => {
          const { from, unit } = drag.current;
          const projected = pos.get() - (info.velocity.x / unit) * 0.25;
          const target = Math.max(
            from - 3,
            Math.min(from + 3, Math.round(projected)),
          );
          goTo(target);
          if (target !== Math.round(from)) sfx("tick");
          window.setTimeout(() => setPaused(false), 1500);
        }}
      >
        {items.map((p, i) => (
          <Slide
            key={p.id}
            item={p}
            index={i}
            pos={pos}
            count={n}
            spread={spread}
            isActive={i === active}
            onSelect={() => {
              if (drag.current.moved > 6) return; // was a drag, not a tap
              const d = Math.round(wrapDist(i, pos.get(), n));
              if (d !== 0) goTo(Math.round(pos.get()) + d);
              else window.location.assign(`/${p.categorySlug}`);
            }}
          />
        ))}
      </motion.div>

      {/* Autoplay progress */}
      <div className="mx-auto mt-6 h-0.5 w-40 overflow-hidden rounded-full bg-cream-50/10">
        <motion.div
          key={`${active}-${paused}-${visible}`}
          className="h-full origin-left bg-caramel-400"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: paused || !visible || reduce ? 0 : 1 }}
          transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
        />
      </div>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={cur.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="text-center sm:text-left"
            aria-live="polite"
          >
            <p className="eyebrow">{cur.categoryName}</p>
            <p className="mt-1 font-display text-3xl">{cur.name}</p>
          </motion.div>
        </AnimatePresence>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous cake"
            className="grid size-12 place-items-center rounded-full border border-cream-50/20 transition-all hover:-translate-x-0.5 hover:bg-cream-50 hover:text-cocoa-950 active:scale-90"
          >
            <IconArrowLeft size={20} />
          </button>
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label="Choose a cake"
          >
            {items.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Show ${p.name}`}
                aria-current={i === active}
                onClick={() => {
                  const d = Math.round(wrapDist(i, pos.get(), n));
                  goTo(Math.round(pos.get()) + d);
                }}
                className="relative grid h-6 w-3 place-items-center"
              >
                <span className="size-1.5 rounded-full bg-cream-50/25" />
                {i === active && (
                  <motion.span
                    layoutId="featured-dot"
                    className="absolute h-1.5 w-5 rounded-full bg-caramel-400"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next cake"
            className="grid size-12 place-items-center rounded-full border border-cream-50/20 transition-all hover:translate-x-0.5 hover:bg-cream-50 hover:text-cocoa-950 active:scale-90"
          >
            <IconArrowRight size={20} />
          </button>
          <Link
            href={`/build?sponge=${cur.sponge}`}
            className="btn-primary ml-1"
          >
            <IconSparkles size={18} /> Customise this
          </Link>
        </div>
      </div>
    </div>
  );
}

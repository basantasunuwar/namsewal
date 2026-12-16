"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import type { Category, Product } from "@/data/catalog";
import { haptic, sfx } from "@/lib/fx";
import { PipingLine } from "../illustrations";
import { RevealText } from "../ui/motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type FeaturedItem = Pick<
  Product,
  "id" | "name" | "categoryName" | "categorySlug" | "price" | "unit" | "image"
> & {
  sponge: string;
};

function FeaturedCarousel({ items }: { items: FeaturedItem[] }) {
  const [active, setActive] = useState(Math.min(2, items.length - 1));
  const go = useCallback(
    (d: number) => {
      setActive((a) => (a + d + items.length) % items.length);
      sfx("tick");
      haptic(8);
    },
    [items.length],
  );
  const cur = items[active];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured cakes"
      className="relative rounded-3xl"
    >
      <motion.div
        className="relative h-[58svh] max-h-[620px] min-h-[380px] touch-pan-y select-none"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.18}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60 || info.velocity.x < -400) go(1);
          else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
        }}
      >
        {items.map((p, i) => {
          let d = i - active;
          if (d > items.length / 2) d -= items.length;
          if (d < -items.length / 2) d += items.length;
          const abs = Math.abs(d);
          return (
            <div
              key={p.id}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              style={{ zIndex: 10 - abs }}
            >
              <motion.button
                type="button"
                aria-label={`${p.name}${d === 0 ? " (current)" : ""}`}
                aria-hidden={abs > 2}
                tabIndex={-1}
                onClick={() => d !== 0 && go(d)}
                className="pointer-events-auto relative aspect-[4/5] h-full overflow-hidden rounded-[2rem] bg-cocoa-900 shadow-2xl shadow-black/60"
                animate={{
                  x: `${d * 72}%`,
                  scale: d === 0 ? 1 : 0.74,
                  rotateY: d * -14,
                  opacity: abs > 2 ? 0 : d === 0 ? 1 : 0.55,
                  filter: `blur(${abs * 2.5}px)`,
                }}
                transition={{ type: "spring", stiffness: 170, damping: 24 }}
                style={{ transformPerspective: 1200 }}
              >
                <Image
                  src={p.image.src}
                  alt={p.image.alt}
                  fill
                  sizes="(min-width:1024px) 480px, 80vw"
                  placeholder={p.image.blur ? "blur" : "empty"}
                  blurDataURL={p.image.blur}
                  className="pointer-events-none object-cover"
                  draggable={false}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              </motion.button>
            </div>
          );
        })}
      </motion.div>

      <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={cur.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="text-center sm:text-left"
            aria-live="polite"
          >
            <p className="eyebrow">{cur.categoryName}</p>
            <p className="mt-1 font-display text-3xl">{cur.name}</p>
            <p className="mt-1 text-cream-50/60">
              NRS {cur.price} {cur.unit === "per_lb" ? "per lb" : "per piece"}
            </p>
          </motion.div>
        </AnimatePresence>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous cake"
            className="grid size-12 place-items-center rounded-full border border-cream-50/20 transition-colors hover:bg-cream-50 hover:text-cocoa-950"
          >
            <IconArrowLeft size={20} />
          </button>
          <span className="w-16 text-center text-sm tabular-nums text-cream-50/60">
            {String(active + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next cake"
            className="grid size-12 place-items-center rounded-full border border-cream-50/20 transition-colors hover:bg-cream-50 hover:text-cocoa-950"
          >
            <IconArrowRight size={20} />
          </button>
          <Link
            href={`/build?sponge=${cur.sponge}`}
            className="btn-primary ml-2"
          >
            Customise this
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Drag the knife across the photo to reveal what's inside. */
export function SliceReveal({
  category,
}: {
  category: Pick<Category, "name" | "slug" | "hero" | "layers">;
}) {
  const [pos, setPos] = useState(58);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const weights = category.layers.map((l) =>
    /sponge/i.test(l.label)
      ? 3
      : /topping|cherr|shaving|design|glaze|ganache/i.test(l.label)
        ? 1.4
        : 1,
  );
  const total = weights.reduce((a, b) => a + b, 0);

  const fromPointer = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    setPos(Math.max(4, Math.min(96, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
      <div
        ref={box}
        className="relative aspect-[4/3] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[2rem] bg-cocoa-900"
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as Element).setPointerCapture?.(e.pointerId);
          fromPointer(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        data-cursor
      >
        <Image
          src={category.hero.src}
          alt={category.hero.alt}
          fill
          sizes="(min-width:1024px) 55vw, 100vw"
          placeholder={category.hero.blur ? "blur" : "empty"}
          blurDataURL={category.hero.blur}
          className="pointer-events-none object-cover"
          draggable={false}
        />
        <div
          className="absolute inset-0 flex flex-col bg-[radial-gradient(circle_at_70%_40%,#3A2418,#1A0F0A)] py-[9%] pr-[7%]"
          style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
          aria-hidden
        >
          {category.layers.map((l, i) => (
            <div
              key={i}
              className="relative w-full"
              style={{
                flex: weights[i] / total,
                background: l.color,
                borderRadius:
                  i === 0
                    ? "0 28px 4px 0"
                    : i === category.layers.length - 1
                      ? "0 4px 20px 0"
                      : "0 3px 3px 0",
                boxShadow:
                  "inset 0 -6px 12px rgba(0,0,0,0.18), inset 0 4px 8px rgba(255,255,255,0.08)",
              }}
            />
          ))}
        </div>
        <div
          className="pointer-events-none absolute inset-y-0"
          style={{ left: `${pos}%` }}
          aria-hidden
        >
          <div className="absolute inset-y-0 -left-px w-0.5 bg-cream-50 shadow-[0_0_20px_rgba(255,248,240,0.8)]" />
          <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <svg
              width="44"
              height="120"
              viewBox="0 0 44 120"
              className="drop-shadow-xl"
            >
              <rect x="14" y="2" width="16" height="40" rx="6" fill="#3A2418" />
              <rect
                x="18"
                y="10"
                width="2"
                height="24"
                fill="#D4A373"
                opacity="0.6"
              />
              <path d="M16 44h12v72c-6 2-12 0-12-6Z" fill="#E8E8E8" />
              <path d="M26 44h2v72c-1 0-2 0-2-1Z" fill="#fff" />
            </svg>
          </div>
        </div>
        <label className="sr-only" htmlFor="slice">
          Slice position
        </label>
        <input
          id="slice"
          type="range"
          min={4}
          max={96}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="absolute inset-x-0 bottom-3 mx-auto w-1/2 opacity-0 focus:opacity-100"
        />
        <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-cocoa-950/70 px-3 py-1 text-xs backdrop-blur">
          ← drag the knife →
        </span>
      </div>

      <div>
        <p className="eyebrow">What&apos;s inside</p>
        <h3 className="mt-3 font-display text-fluid-lg">
          {category.name}, layer by layer
        </h3>
        <ol className="mt-8 space-y-3">
          {category.layers.map((l, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.6, ease: EASE }}
              className="flex items-center gap-4 border-b border-cream-50/10 pb-3"
            >
              <span
                className="size-5 shrink-0 rounded-full ring-1 ring-cream-50/30"
                style={{ background: l.color }}
              />
              <span className="text-cream-50/80">{l.label}</span>
            </motion.li>
          ))}
        </ol>
        <Link href={`/${category.slug}`} className="btn-ghost mt-8">
          See all {category.name} cakes
        </Link>
      </div>
    </div>
  );
}

export default function ChapterDecorate({
  featured,
  signature,
}: {
  featured: FeaturedItem[];
  signature: Pick<Category, "name" | "slug" | "hero" | "layers">;
}) {
  return (
    <section
      className="relative overflow-hidden bg-cocoa-900 py-28 sm:py-36"
      aria-labelledby="ch4-title"
    >
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Chapter 04 · Decorate</p>
          <RevealText
            text="Piped, dusted and dressed to impress."
            className="mt-4 font-display text-fluid-xl"
          />
          <PipingLine className="mx-auto mt-4 w-64 text-caramel-400" />
          <p id="ch4-title" className="mt-6 text-lg text-cream-50/70">
            Swipe through some of our favourite creations. Every one can be made
            your way.
          </p>
        </div>
        <div className="mt-16">
          <FeaturedCarousel items={featured} />
        </div>
        <div className="mt-32">
          <SliceReveal category={signature} />
        </div>
      </div>
    </section>
  );
}

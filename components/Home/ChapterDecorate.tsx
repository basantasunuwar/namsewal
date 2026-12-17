"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Category } from "@/data/catalog";
import { PipingLine } from "../illustrations";
import { RevealText } from "../ui/motion";
import FeaturedCarousel, { type FeaturedItem } from "./FeaturedCarousel";

export type { FeaturedItem };

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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

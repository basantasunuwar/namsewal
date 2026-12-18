"use client";

import type { BranchPrice } from "@/data/prices";
import { FromPrice } from "../product/BranchPrice";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowUpRight,
} from "@tabler/icons-react";
import type { Img, Unit } from "@/data/catalog";
import { ScrubText, TiltCard } from "../ui/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type CategoryCardData = {
  slug: string;
  name: string;
  price: number;
  prices: BranchPrice;
  unit: Unit;
  short: string;
  hero: Img;
  count: number;
  accent: string;
};

function Oven() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const temp = { v: 20 };
        const label = root.current!.querySelector("[data-temp]")!;
        label.textContent = "20°C";
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=120%",
            pin: true,
            scrub: 0.6,
          },
        });
        tl.fromTo(
          "[data-glow]",
          { opacity: 0.1 },
          { opacity: 1, ease: "none" },
          0,
        )
          .fromTo(
            "[data-sponge]",
            { scaleY: 0.25 },
            { scaleY: 1, ease: "elastic.out(1, 0.6)" },
            0.1,
          )
          .fromTo(
            "[data-dome]",
            { scaleY: 0, opacity: 0 },
            { scaleY: 1, opacity: 1, ease: "power2.out" },
            0.55,
          )
          .to(
            temp,
            {
              v: 180,
              ease: "none",
              onUpdate: () => (label.textContent = `${Math.round(temp.v)}°C`),
            },
            0,
          )
          .fromTo(
            "[data-heat]",
            { opacity: 0, y: 20 },
            { opacity: 0.7, y: -40, stagger: 0.1 },
            0.3,
          );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="relative flex h-svh items-center overflow-hidden bg-cocoa-950"
      aria-labelledby="ch3-title"
    >
      <div className="container-x grid items-center gap-12 lg:grid-cols-2">
        <div className="relative z-10">
          <p className="eyebrow">Chapter 03 · Bake</p>
          <h2 id="ch3-title" className="mt-4 font-display text-fluid-xl">
            Into the oven, <br />
            <em className="text-shine text-caramel-300">until it rises.</em>
          </h2>
          <ScrubText
            className="mt-6 max-w-md text-lg text-cream-50/70"
            text="Low and slow at 180°C. Our sponges bake until golden, springy and perfectly level, ready for cream, fruit and chocolate."
          />
        </div>

        <div className="relative mx-auto w-full max-w-[460px]">
          <div className="relative aspect-[4/3.4] rounded-[2rem] border-[10px] border-cocoa-800 bg-cocoa-900 p-6 shadow-[0_40px_80px_rgba(0,0,0,0.6)]">
            <div className="absolute inset-x-0 -top-14 flex items-center justify-between px-2">
              <div className="flex gap-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="size-7 rounded-full border-4 border-cocoa-700 bg-cocoa-800"
                  />
                ))}
              </div>
              <span
                data-temp
                className="font-display text-3xl tabular-nums text-caramel-300"
              >
                180°C
              </span>
            </div>
            <div className="relative size-full overflow-hidden rounded-2xl border-4 border-cocoa-700 bg-black/60">
              <div
                data-glow
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 70%, rgba(255,166,77,0.85), rgba(179,38,30,0.35) 45%, transparent 75%)",
                }}
              />
              {[20, 45, 70].map((l) => (
                <span
                  key={l}
                  data-heat
                  className="absolute bottom-1/3 h-10 w-px bg-gradient-to-t from-transparent via-cream-50/60 to-transparent opacity-0"
                  style={{ left: `${l}%` }}
                />
              ))}
              <div className="absolute inset-x-[12%] bottom-[18%] h-2 rounded bg-cocoa-500/70" />
              <div className="absolute inset-x-[18%] bottom-[20%] flex flex-col items-center">
                <div
                  data-dome
                  className="h-6 w-[92%] origin-bottom rounded-t-[100%] bg-gradient-to-b from-caramel-400 to-caramel-500"
                />
                <div
                  data-sponge
                  className="h-24 w-full origin-bottom rounded-b-md bg-gradient-to-b from-caramel-300 via-caramel-400 to-cocoa-600 shadow-inner"
                />
              </div>
            </div>
          </div>
          <div className="mx-auto mt-3 h-3 w-[96%] rounded-full bg-black/40 blur-md" />
        </div>
      </div>
    </div>
  );
}

function CategoryCard({ c, i }: { c: CategoryCardData; i: number }) {
  return (
    <Link
      href={`/${c.slug}`}
      data-card
      className="group/card relative block w-[80vw] shrink-0 snap-center outline-none sm:w-[46vw] md:w-[34vw] lg:w-[26vw]"
      aria-label={`${c.name}: ${c.count} designs`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      {/* accent glow behind the card */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-6 -bottom-4 top-1/2 rounded-full opacity-0 blur-2xl transition-opacity duration-700 group-hover/card:opacity-70 group-focus-visible/card:opacity-70"
        style={{ background: c.accent }}
      />
      <div data-scale className="will-change-transform">
        <div className="transition-transform duration-500 ease-out-expo group-hover/card:-translate-y-2">
          <TiltCard
            max={7}
            className="overflow-hidden rounded-[1.75rem] border border-cream-50/10 bg-cocoa-900 shadow-xl shadow-black/40 transition-[border-color] duration-500 group-hover/card:border-cream-50/25 group-focus-visible/card:ring-2 group-focus-visible/card:ring-caramel-400"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <div data-par className="absolute inset-x-[-8%] inset-y-0">
                <Image
                  src={c.hero.src}
                  alt={c.hero.alt}
                  fill
                  sizes="(min-width:1024px) 30vw, (min-width:768px) 38vw, 86vw"
                  placeholder={c.hero.blur ? "blur" : "empty"}
                  blurDataURL={c.hero.blur}
                  className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover/card:scale-110"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950 via-cocoa-950/20 to-transparent transition-opacity duration-500 group-hover/card:opacity-90" />
              {/* soft light that follows the pointer */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
                style={{
                  background:
                    "radial-gradient(320px circle at var(--mx, 50%) var(--my, 30%), rgba(255,236,214,0.16), transparent 60%)",
                }}
              />
              {/* light sweep */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-[-60%] w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-cream-50/20 to-transparent transition-transform duration-[1.1s] ease-out-expo group-hover/card:translate-x-[420%]"
              />

              <span className="absolute left-5 top-5 font-display text-sm text-cream-50/70">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="absolute right-4 top-4 rounded-full bg-cocoa-950/50 px-3 py-1.5 text-xs backdrop-blur-md">
                <span className="text-cream-50/60">
                  <FromPrice
                    prices={c.prices}
                    unit={c.unit === "per_lb" ? "/ lb" : "/ pc"}
                    priceClassName="font-semibold text-caramel-300"
                  />
                </span>
              </span>

              <div className="absolute inset-x-0 bottom-0 p-6 [transform:translateZ(40px)]">
                <p className="font-display text-3xl leading-tight transition-transform duration-500 group-hover/card:-translate-y-1">
                  {c.name}
                </p>
                <p className="mt-1 line-clamp-2 text-sm text-cream-50/65">
                  {c.short}
                </p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="rounded-full border border-cream-50/15 px-3 py-1 text-xs text-cream-50/70">
                    {c.count} designs
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full bg-caramel-400 py-2 pl-3 pr-2.5 text-sm font-semibold text-cocoa-950 transition-all duration-500 md:bg-cream-50/10 md:pl-2.5 md:text-cream-50 md:backdrop-blur md:group-hover/card:bg-caramel-400 md:group-hover/card:pl-3 md:group-hover/card:text-cocoa-950">
                    <span className="max-w-24 overflow-hidden whitespace-nowrap transition-all duration-500 md:max-w-0 md:group-hover/card:max-w-24">
                      Explore
                    </span>
                    <IconArrowUpRight
                      size={18}
                      className="transition-transform duration-500 group-hover/card:rotate-45"
                    />
                  </span>
                </div>
              </div>
            </div>
          </TiltCard>
        </div>
      </div>
    </Link>
  );
}

function Strip({ categories }: { categories: CategoryCardData[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const n = categories.length;

  const setProgress = useCallback(
    (p: number) => {
      if (bar.current)
        bar.current.style.transform = `scaleX(${Math.max(0.04, p)})`;
      if (counter.current)
        counter.current.textContent = String(
          Math.min(n, Math.round(p * (n - 1)) + 1),
        ).padStart(2, "0");
    },
    [n],
  );

  // Desktop: pinned horizontal scroll with velocity lean and image parallax.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const cards = gsap.utils.toArray<HTMLElement>("[data-scale]");
          const distance = () =>
            track.current!.scrollWidth - window.innerWidth + 48;
          const tween = gsap.to(track.current, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
              onUpdate: (self) => setProgress(self.progress),
            },
          });
          gsap.utils.toArray<HTMLElement>("[data-par]").forEach((el) => {
            gsap.fromTo(
              el,
              { xPercent: 5 },
              {
                xPercent: -5,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  containerAnimation: tween,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              },
            );
          });
          // Focus: the card crossing the middle of the screen is full size and
          // bright; cards further out ease back a little.
          cards.forEach((el) => {
            gsap
              .timeline({
                scrollTrigger: {
                  trigger: el,
                  containerAnimation: tween,
                  start: "left right",
                  end: "right left",
                  scrub: true,
                },
              })
              .fromTo(
                el,
                { scale: 0.9, opacity: 0.55, rotateY: -8 },
                { scale: 1, opacity: 1, rotateY: 0, ease: "power1.out" },
              )
              .to(el, {
                scale: 0.9,
                opacity: 0.55,
                rotateY: 8,
                ease: "power1.in",
              });
          });
          return () => gsap.set(cards, { clearProps: "all" });
        },
      );
      // Entrance (all sizes): cards rise in one after another.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-card]", {
          y: 70,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.08,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: root.current,
            start: "top 75%",
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Mobile: native swipe + scroll-driven scale/parallax of each card.
  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el || window.matchMedia("(min-width: 768px)").matches) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    el.querySelectorAll<HTMLElement>("[data-card]").forEach((card) => {
      const d =
        (card.offsetLeft + card.offsetWidth / 2 - mid) / card.offsetWidth;
      const a = Math.min(Math.abs(d), 1);
      const s = card.querySelector<HTMLElement>("[data-scale]");
      const par = card.querySelector<HTMLElement>("[data-par]");
      if (s) {
        s.style.transform = `scale(${1 - a * 0.07})`;
        s.style.opacity = String(1 - a * 0.35);
      }
      if (par)
        par.style.transform = `translateX(${Math.max(-1, Math.min(1, d)) * -6}%)`;
    });
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
  }, [setProgress]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const handler = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(onScroll);
    };
    handler();
    el.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", handler);
      window.removeEventListener("resize", handler);
    };
  }, [onScroll]);

  const nudge = (dir: number) => {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>("[data-card]");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: "smooth" });
  };

  return (
    <div
      ref={root}
      className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-cocoa-950 py-20"
    >
      <div className="container-x mb-10 flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Fresh out of the oven</p>
          <h3 className="mt-3 font-display text-fluid-lg">
            Our signature collections
          </h3>
        </div>
        <Link href="/menu" className="btn-ghost hidden shrink-0 sm:inline-flex">
          Full menu
        </Link>
      </div>
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain scroll-smooth px-[10vw] py-6 [perspective:1600px] sm:px-8 md:overflow-visible md:py-4 md:pl-[max(3rem,calc((100vw-1400px)/2+3rem))]"
      >
        {categories.map((c, i) => (
          <CategoryCard key={c.slug} c={c} i={i} />
        ))}
      </div>

      <div className="container-x mt-8 flex items-center gap-5">
        <span className="font-display text-sm tabular-nums text-cream-50/70">
          <span ref={counter}>01</span>
          <span className="text-cream-50/35">
            {" "}
            / {String(n).padStart(2, "0")}
          </span>
        </span>
        <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-cream-50/10 md:max-w-sm">
          <div
            ref={bar}
            className="h-full origin-left bg-caramel-400 transition-transform duration-150"
            style={{ transform: "scaleX(0.04)" }}
          />
        </div>
        <div className="flex gap-2 md:hidden">
          <button
            type="button"
            onClick={() => nudge(-1)}
            aria-label="Previous collection"
            className="grid size-10 place-items-center rounded-full border border-cream-50/20 active:scale-90"
          >
            <IconArrowLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => nudge(1)}
            aria-label="Next collection"
            className="grid size-10 place-items-center rounded-full border border-cream-50/20 active:scale-90"
          >
            <IconArrowRight size={18} />
          </button>
        </div>
        <span className="hidden text-xs uppercase tracking-[0.25em] text-cream-50/40 md:block">
          Keep scrolling
        </span>
      </div>
    </div>
  );
}

export default function ChapterBake({
  categories,
}: {
  categories: CategoryCardData[];
}) {
  return (
    <section>
      <Oven />
      <Strip categories={categories} />
    </section>
  );
}

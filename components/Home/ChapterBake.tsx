"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { IconArrowUpRight } from "@tabler/icons-react";
import type { Img, Unit } from "@/data/catalog";
import { TiltCard } from "../ui/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type CategoryCardData = {
  slug: string;
  name: string;
  price: number;
  unit: Unit;
  short: string;
  hero: Img;
  count: number;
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
            <em className="text-caramel-300">until it rises.</em>
          </h2>
          <p className="mt-6 max-w-md text-lg text-cream-50/70">
            Low and slow at 180°C. Our sponges bake until golden, springy and
            perfectly level, ready for cream, fruit and chocolate.
          </p>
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

function Strip({ categories }: { categories: CategoryCardData[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const distance = () =>
            track.current!.scrollWidth - window.innerWidth + 48;
          gsap.to(track.current, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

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
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 sm:px-8 md:overflow-visible md:pl-[max(3rem,calc((100vw-1400px)/2+3rem))]"
      >
        {categories.map((c, i) => (
          <Link
            key={c.slug}
            href={`/${c.slug}`}
            className="w-[78vw] shrink-0 snap-center sm:w-[46vw] md:w-[34vw] lg:w-[26vw]"
          >
            <TiltCard className="overflow-hidden rounded-3xl bg-cocoa-900">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={c.hero.src}
                  alt={c.hero.alt}
                  fill
                  sizes="(min-width:1024px) 26vw, (min-width:768px) 34vw, 78vw"
                  placeholder={c.hero.blur ? "blur" : "empty"}
                  blurDataURL={c.hero.blur}
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950 via-cocoa-950/10 to-transparent" />
                <span className="absolute left-5 top-5 font-display text-sm text-cream-50/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-cream-50/10 backdrop-blur transition-all duration-500 group-hover:rotate-45 group-hover:bg-caramel-400 group-hover:text-cocoa-950">
                  <IconArrowUpRight size={18} />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-6 [transform:translateZ(40px)]">
                  <p className="font-display text-3xl">{c.name}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-cream-50/60">
                    {c.short}
                  </p>
                  <p className="mt-3 text-sm">
                    <span className="text-cream-50/50">from</span>{" "}
                    <span className="font-semibold text-caramel-300">
                      NRS {c.price}
                    </span>{" "}
                    <span className="text-cream-50/50">
                      {c.unit === "per_lb" ? "/ lb" : "/ piece"}
                    </span>
                    <span className="ml-2 text-cream-50/40">
                      · {c.count} designs
                    </span>
                  </p>
                </div>
              </div>
            </TiltCard>
          </Link>
        ))}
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

"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  IconArrowRight,
  IconBrandWhatsapp,
  IconBrush,
  IconCake,
  IconCheck,
  IconDice5,
  IconHandFinger,
  IconScale,
  IconSparkles,
  IconWriting,
} from "@tabler/icons-react";
import { useBranch } from "@/components/product/BranchPrice";
import {
  FILLINGS,
  FROSTINGS,
  SPONGES,
  defaultConfig,
  priceOf,
  scatter,
  type CakeConfig,
} from "@/data/builder";
import { branches } from "@/data/branches";
import { haptic, sfx } from "@/lib/fx";
import { useInView } from "@/lib/hooks";
import { npr } from "@/lib/time";
import { cn } from "@/lib/utils";
import PromoCake, { type PromoLook, type PromoTopping } from "./PromoCake";

/** Looks the showcase cycles through until the visitor takes over. */
const LOOKS: PromoLook[] = [
  {
    sponge: "chocolate",
    filling: "ganache",
    frosting: "#FBF3E6",
    toppings: ["cherries", "shavings"],
  },
  {
    sponge: "red-velvet",
    filling: "whipped",
    frosting: "#F2C4D0",
    toppings: ["macarons", "sprinkles"],
  },
  {
    sponge: "vanilla",
    filling: "compote",
    frosting: "#BFD8F0",
    toppings: ["fruits"],
  },
  {
    sponge: "chocolate",
    filling: "ganache",
    frosting: "#D4A373",
    toppings: ["candles", "shavings"],
  },
  {
    sponge: "fruit",
    filling: "compote",
    frosting: "#B5C99A",
    toppings: ["fruits", "macarons"],
  },
];

const SWATCHES = [
  "#FBF3E6",
  "#F2C4D0",
  "#BFD8F0",
  "#B5C99A",
  "#D4A373",
  "#3A2418",
  "#C8B6E2",
];
const TOPS: { id: PromoTopping; label: string }[] = [
  { id: "cherries", label: "Cherries" },
  { id: "fruits", label: "Berries" },
  { id: "macarons", label: "Macarons" },
  { id: "candles", label: "Candles" },
  { id: "sprinkles", label: "Sprinkles" },
  { id: "shavings", label: "Choc curls" },
];
const label = (list: { id: string; label: string }[], id: string) =>
  list.find((x) => x.id === id)?.label ?? "";

/** The Studio config this look stands for (for the price and the hand-off). */
const toConfig = (l: PromoLook, branch: CakeConfig["branch"]): CakeConfig => ({
  ...defaultConfig(),
  branch,
  sponge: l.sponge,
  filling: l.filling,
  frosting: l.frosting,
  toppings: l.toppings.flatMap((t) => scatter(t, () => 0.5)),
});
const studioHref = (l: PromoLook) =>
  `/build?${new URLSearchParams({
    sponge: l.sponge,
    filling: l.filling,
    frosting: l.frosting,
    toppings: l.toppings.join(","),
  })}`;

/** Cycles through LOOKS while on screen, until `stop` (static with reduced motion). */
function useCycle(ref: React.RefObject<Element>, stop = false) {
  const seen = useInView(ref, { rootMargin: "0px" });
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!seen || stop || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const id = window.setInterval(
      () => setI((n) => (n + 1) % LOOKS.length),
      3600,
    );
    return () => window.clearInterval(id);
  }, [seen, stop]);
  return [LOOKS[i], i] as const;
}

function useFrom() {
  const branch = useBranch();
  const mini = priceOf({ ...defaultConfig(), weight: 0.5, branch }).total;
  const city = branches.find((b) => b.id === branch)?.city;
  return { branch, mini: mini ? npr(mini) : null, city };
}

const STEPS = [
  { icon: IconScale, label: "Shape & size" },
  { icon: IconCake, label: "Sponge & filling" },
  { icon: IconBrush, label: "Frosting & toppings" },
  { icon: IconWriting, label: "Your message" },
];

// staggered entrance for the feature section (whileInView on the parent)
const LIST: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const RISE: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

/** Small labelled row of choices in the try-it panel. */
function Row({
  title,
  value,
  children,
}: {
  title: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-2 flex items-baseline justify-between text-[11px] uppercase tracking-[0.18em] text-cream-50/45">
        {title}
        <span className="normal-case tracking-normal text-cream-50/75">
          {value}
        </span>
      </p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

const pill = (on: boolean) =>
  cn(
    "rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition-colors",
    on
      ? "bg-caramel-400 text-cocoa-950 ring-caramel-400"
      : "bg-cream-50/5 text-cream-50/80 ring-cream-50/15 hover:bg-cream-50/10",
  );

/**
 * The Cake Studio, advertised as the site's signature feature.
 * - "feature": a full section with a live mini designer (home, menu, categories)
 * - "strip":   a slim bar (top of the menu)
 * - "tile":    a card that sits first in a product grid
 */
export default function StudioPromo({
  variant = "feature",
  sponge,
  className,
}: {
  variant?: "feature" | "strip" | "tile";
  /** Start with this sponge (category pages). */
  sponge?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mine, setMine] = useState<PromoLook | null>(null);
  const [auto, idx] = useCycle(ref, !!mine);
  const start = SPONGES.some((s) => s.id === sponge)
    ? { ...auto, sponge: sponge as PromoLook["sponge"] }
    : auto;
  const look = mine ?? start;
  const { branch, mini, city } = useFrom();
  const price = priceOf({ ...toConfig(look, branch), weight: 1 }).total;

  const change = (patch: Partial<PromoLook>) => {
    setMine((m) => ({ ...(m ?? look), ...patch }));
    sfx("pop");
    haptic(8);
  };
  const toggle = (t: PromoTopping) => {
    setMine((m) => {
      const cur = (m ?? look).toppings;
      return {
        ...(m ?? look),
        toppings: cur.includes(t)
          ? cur.filter((x) => x !== t)
          : [...cur, t].slice(-3),
      };
    });
    sfx("pop");
    haptic(8);
  };

  if (variant === "strip")
    return (
      <Link
        href="/build"
        ref={ref as unknown as React.RefObject<HTMLAnchorElement>}
        className={cn(
          "group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-caramel-400/25 bg-gradient-to-r from-caramel-400/[0.14] via-cocoa-900 to-cocoa-900 p-3 pr-4 transition-colors hover:border-caramel-400/60 sm:gap-5 sm:p-4",
          className,
        )}
      >
        <div className="w-20 shrink-0 sm:w-24">
          <PromoCake look={look} slice={false} className="w-full" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-caramel-300">
            <IconSparkles size={13} /> Cake Studio
          </p>
          <p className="mt-0.5 font-display text-lg leading-tight sm:text-xl">
            Can&apos;t find the one? Design your own.
          </p>
          <p className="hidden text-sm text-cream-50/60 sm:block">
            Choose the sponge, frosting and toppings, see it in 3D, and order in
            a tap
            {mini ? ` · from ${mini}` : ""}.
          </p>
        </div>
        <span className="btn-primary shrink-0 !px-4 !py-2.5 text-sm">
          <span className="hidden sm:inline">Start designing</span>
          <span className="sm:hidden">Design</span>
          <IconArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </Link>
    );

  if (variant === "tile")
    return (
      <Link
        href="/build"
        ref={ref as unknown as React.RefObject<HTMLAnchorElement>}
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-caramel-400/40 bg-cocoa-900 text-left shadow-lg shadow-black/30 outline-none transition duration-500 hover:-translate-y-1.5 hover:border-caramel-300 hover:shadow-[0_24px_60px_-24px_rgba(212,163,115,0.6)] focus-visible:ring-2 focus-visible:ring-caramel-400",
          className,
        )}
      >
        <div className="relative aspect-square overflow-hidden bg-[radial-gradient(ellipse_at_50%_70%,rgba(212,163,115,0.28),transparent_70%)]">
          <span className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-full bg-caramel-400 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cocoa-950">
            <IconSparkles size={12} /> Design your own
          </span>
          <PromoCake
            look={look}
            className="absolute inset-x-[4%] bottom-[2%] w-[92%] transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </div>
        <div className="flex flex-1 flex-col gap-1 p-3 sm:p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-caramel-300 sm:text-[11px]">
            Cake Studio
          </p>
          <p className="font-display text-base leading-tight sm:text-xl">
            Your cake, your way
          </p>
          <div className="mt-auto flex items-end justify-between gap-2 pt-2 sm:pt-3">
            <p className="text-xs text-cream-50/70 sm:text-sm">
              {mini ? (
                <>
                  from <span className="text-caramel-300">{mini}</span>
                </>
              ) : (
                "Made to order"
              )}
            </p>
            <span className="grid size-8 place-items-center rounded-full bg-caramel-400 text-cocoa-950 transition-transform duration-500 group-hover:translate-x-1 sm:size-9">
              <IconArrowRight size={16} />
            </span>
          </div>
        </div>
      </Link>
    );

  return (
    <section
      className={cn(
        "border-t border-cream-50/10 bg-cocoa-950 py-20 sm:py-28",
        className,
      )}
      aria-labelledby="studio-promo-title"
    >
      <div className="container-x">
        <motion.div
          ref={ref}
          variants={LIST}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-15% 0px" }}
          className="relative grid gap-10 overflow-hidden rounded-[2rem] border border-caramel-400/20 bg-cocoa-900/60 bg-[radial-gradient(ellipse_at_80%_40%,rgba(212,163,115,0.16),transparent_60%)] p-6 sm:p-10 lg:grid-cols-[1fr_1.05fr] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-0 lg:p-14"
        >
          {/* copy */}
          <div className="flex flex-col lg:col-start-1 lg:row-start-1 lg:self-end">
            <motion.p
              variants={RISE}
              className="eyebrow flex items-center gap-2"
            >
              <IconSparkles size={14} /> Cake Studio · our signature
            </motion.p>
            <motion.h2
              variants={RISE}
              id="studio-promo-title"
              className="mt-4 font-display text-fluid-lg"
            >
              Design your own cake. We&apos;ll bake it.
            </motion.h2>
            <motion.p
              variants={RISE}
              className="mt-4 max-w-lg text-lg text-cream-50/70"
            >
              Build it layer by layer, see it come to life in 3D, and watch the
              price as you go. Then send it to your branch in a tap.
            </motion.p>
          </div>

          {/* live mini designer: on phones right under the heading */}
          <motion.div
            variants={RISE}
            className="relative flex flex-col lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            <div className="relative">
              <PromoCake look={look} className="mx-auto w-full max-w-[460px]" />
              <div className="absolute right-0 top-2 rounded-2xl bg-cocoa-950/80 px-4 py-2.5 text-right ring-1 ring-cream-50/10 backdrop-blur">
                <p className="text-[10px] uppercase tracking-[0.18em] text-cream-50/45">
                  This cake · 1 lb
                </p>
                <motion.p
                  key={price}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-display text-2xl text-caramel-300"
                >
                  {price ? npr(price) : "Ask us"}
                </motion.p>
              </div>
              {!mine && (
                <p className="absolute left-0 top-3 flex items-center gap-1.5 rounded-full bg-cream-50/10 px-3 py-1.5 text-xs text-cream-50/80 backdrop-blur">
                  <IconHandFinger size={14} className="animate-bounce" /> Try
                  it: tap below
                </p>
              )}
              {!mine && (
                <div className="mx-auto mt-1 flex w-fit gap-1.5" aria-hidden>
                  {LOOKS.map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-1 rounded-full transition-all duration-500",
                        i === idx
                          ? "w-6 bg-caramel-400"
                          : "w-1.5 bg-cream-50/20",
                      )}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 grid gap-4 rounded-2xl bg-cocoa-950/60 p-4 ring-1 ring-cream-50/10 sm:p-5">
              <Row title="Sponge" value={label(SPONGES, look.sponge)}>
                {SPONGES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={look.sponge === s.id}
                    onClick={() => change({ sponge: s.id })}
                    className={cn(
                      pill(look.sponge === s.id),
                      "flex items-center gap-1.5",
                    )}
                  >
                    <span
                      className="size-3 rounded-full ring-1 ring-black/20"
                      style={{ background: s.color }}
                    />
                    {s.label}
                  </button>
                ))}
              </Row>
              <Row title="Frosting" value={label(FROSTINGS, look.frosting)}>
                {SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={label(FROSTINGS, c)}
                    aria-pressed={look.frosting === c}
                    onClick={() => change({ frosting: c })}
                    className={cn(
                      "grid size-8 place-items-center rounded-full ring-2 ring-offset-2 ring-offset-cocoa-950 transition-transform hover:scale-110",
                      look.frosting === c
                        ? "ring-caramel-400"
                        : "ring-transparent",
                    )}
                    style={{ background: c }}
                  >
                    {look.frosting === c && (
                      <IconCheck
                        size={14}
                        className={
                          c === "#3A2418" ? "text-cream-50" : "text-cocoa-950"
                        }
                      />
                    )}
                  </button>
                ))}
              </Row>
              <Row title="Filling & drip" value={label(FILLINGS, look.filling)}>
                {FILLINGS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={look.filling === f.id}
                    onClick={() => change({ filling: f.id })}
                    className={pill(look.filling === f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </Row>
              <Row title="Toppings" value={`${look.toppings.length} of 3`}>
                {TOPS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={look.toppings.includes(t.id)}
                    onClick={() => toggle(t.id)}
                    className={pill(look.toppings.includes(t.id))}
                  >
                    {t.label}
                  </button>
                ))}
              </Row>
            </div>
          </motion.div>

          <div className="flex flex-col lg:col-start-1 lg:row-start-2">
            <motion.ol
              variants={LIST}
              className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
            >
              {STEPS.map((s, i) => (
                <motion.li
                  key={s.label}
                  variants={RISE}
                  className="group/s flex flex-col gap-2 rounded-2xl bg-cream-50/[0.04] p-3 ring-1 ring-cream-50/10 transition-colors hover:bg-cream-50/[0.07] hover:ring-caramel-400/40"
                >
                  <span className="flex items-center justify-between">
                    <span className="grid size-8 place-items-center rounded-full bg-caramel-400/15 text-caramel-300 transition-transform duration-500 group-hover/s:rotate-[-8deg] group-hover/s:scale-110">
                      <s.icon size={17} />
                    </span>
                    <span className="text-xs tabular-nums text-cream-50/35">
                      0{i + 1}
                    </span>
                  </span>
                  <span className="text-sm leading-tight">{s.label}</span>
                </motion.li>
              ))}
            </motion.ol>
            <motion.p
              variants={RISE}
              className="mt-3 flex items-center gap-2 text-sm text-cream-50/60"
            >
              <IconBrandWhatsapp size={16} className="text-pistachio-300" />
              Pick pickup or delivery and send your order to the bakery.
            </motion.p>

            <motion.div
              variants={RISE}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                href={
                  mine
                    ? studioHref(look)
                    : sponge
                      ? `/build?sponge=${sponge}`
                      : "/build"
                }
                className="btn-primary px-7 py-3.5 text-base"
              >
                {mine ? "Continue with this cake" : "Start designing"}{" "}
                <IconArrowRight size={18} />
              </Link>
              <Link
                href="/build?surprise=1"
                className="btn-ghost px-5 py-3.5 text-base"
              >
                <IconDice5 size={18} /> Surprise me
              </Link>
            </motion.div>
            {mini && (
              <motion.p
                variants={RISE}
                className="mt-4 text-sm text-cream-50/50"
              >
                Mini cakes from <span className="text-caramel-300">{mini}</span>
                {city ? ` in ${city}` : ""}. The bakery confirms the final
                price.
              </motion.p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

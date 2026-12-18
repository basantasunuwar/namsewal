"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useScroll,
  useTransform,
} from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Variants } from "framer-motion";
import { IconArrowRight } from "@tabler/icons-react";
import { branchCities } from "@/data/branches";
import { GREETING, MILESTONES, plus } from "@/data/brand";
import { BLACK_FOREST } from "@/data/builder";
import { priceOfDesign } from "@/data/prices";
import { burst, haptic, sfx } from "@/lib/fx";
import { useMounted } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useAchievements } from "@/lib/store/achievements";
import { useIntro } from "@/lib/store/intro";
import { timeGreeting } from "@/lib/time";
import CakeStage from "../cake/CakeStage";
import { FlourDust } from "../illustrations";
import { Price } from "../product/BranchPrice";
import JoinedHands from "../ui/JoinedHands";
import { Magnetic } from "../ui/motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Entrance: the column staggers its children in once the opening lifts. */
const COLUMN: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.35 } },
};
const RISE: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};
const LINE: Variants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 1.1, ease: EASE } },
};

/** One headline line rising out of a mask; letters still lift on hover. */
function Line({ text, className }: { text: string; className?: string }) {
  return (
    <span
      className={cn(
        "mt-[-0.1em] block overflow-hidden pb-[0.04em] pt-[0.1em]",
        className,
      )}
      aria-hidden
    >
      <motion.span className="block" variants={LINE}>
        {Array.from(text).map((ch, i) => (
          <span
            key={i}
            className="inline-block transition-[transform,color] duration-300 ease-out hover:translate-y-[-0.08em] hover:text-caramel-200"
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/**
 * "Say Namsewal back": the greeting itself. Press and hold, and the two
 * hands come together exactly as far as you have held; when they meet, a
 * halo blooms, a ring ripples out and the bakery greets you back. At rest
 * the hands drift gently; on hover they lean in. Enter/Space greets at once.
 */
const HOLD_MS = 1000;

function GreetBack() {
  const [said, setSaid] = useState(false);
  const [holding, setHolding] = useState(false);
  const [hover, setHover] = useState(false);
  const progress = useMotionValue(0);
  const anim = useRef<ReturnType<typeof animate> | null>(null);
  const idle = useRef<ReturnType<typeof animate> | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const unlock = useAchievements((s) => s.unlock);

  // Idle breathing and hover lean, only while nothing else drives the hands.
  useEffect(() => {
    if (said || holding) return;
    idle.current = hover
      ? animate(progress, 0.3, { type: "spring", stiffness: 180, damping: 18 })
      : animate(progress, [progress.get(), 0.14, 0], {
          duration: 3.2,
          ease: "easeInOut",
          repeat: Infinity,
          repeatDelay: 1.2,
        });
    return () => idle.current?.stop();
  }, [hover, holding, said, progress]);

  const greet = () => {
    idle.current?.stop();
    anim.current?.stop();
    progress.set(1);
    const r = btn.current?.getBoundingClientRect();
    if (r)
      burst(
        {
          x: (r.left + 32) / window.innerWidth,
          y: (r.top + r.height / 2) / window.innerHeight,
        },
        0.6,
      );
    haptic([14, 40, 22]);
    sfx("shopbell");
    setHolding(false);
    setSaid(true);
    unlock("warm-welcome");
  };

  const start = (e: React.PointerEvent) => {
    if (said || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    idle.current?.stop();
    anim.current?.stop();
    setHolding(true);
    anim.current = animate(progress, 1, {
      duration: (HOLD_MS / 1000) * (1 - progress.get()),
      ease: [0.33, 0, 0.2, 1],
      onComplete: greet,
    });
  };
  const cancel = () => {
    if (said || !holding) return;
    setHolding(false);
    anim.current?.stop();
    anim.current = animate(progress, 0, {
      type: "spring",
      stiffness: 200,
      damping: 16,
    });
  };

  return (
    <div className="mt-8 flex min-h-14 items-center" aria-live="polite">
      <motion.button
        ref={btn}
        type="button"
        layout
        disabled={said}
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onPointerLeave={cancel}
        onHoverStart={() => setHover(true)}
        onHoverEnd={() => setHover(false)}
        onContextMenu={(e) => e.preventDefault()}
        data-cursor="hide"
        onKeyDown={(e) => {
          if (!said && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            greet();
          }
        }}
        aria-label={
          said
            ? `${GREETING.word}! Welcome to our kitchen.`
            : `Say ${GREETING.word} back: press and hold, or press Enter`
        }
        transition={{ layout: { duration: 0.5, ease: EASE } }}
        className={cn(
          "group relative flex touch-none select-none items-center gap-3.5 overflow-hidden rounded-full border py-1.5 pl-1.5 pr-6 text-left backdrop-blur-md transition-colors duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel-400",
          said
            ? "cursor-default border-caramel-400/50 bg-caramel-400/10"
            : "border-cream-50/15 bg-cocoa-900/60 hover:border-caramel-400/50",
        )}
      >
        {/* warm fill that follows the hold */}
        <motion.span
          aria-hidden
          style={{ scaleX: progress }}
          className="absolute inset-0 origin-left bg-gradient-to-r from-caramel-400/0 via-caramel-400/10 to-caramel-400/20"
        />
        <span
          aria-hidden
          className="pill-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-cream-50/10 to-transparent group-disabled:hidden motion-reduce:hidden"
        />

        {/* the hands, on a small lit stage with a progress ring */}
        <motion.span
          layout="position"
          className="relative grid size-12 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_35%,#4a2c1c,#1a0f0a_70%)] shadow-inner"
        >
          <svg
            viewBox="0 0 48 48"
            className="absolute inset-0 size-full -rotate-90"
            aria-hidden
          >
            <circle
              cx="24"
              cy="24"
              r="22.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-cream-50/10"
            />
            <motion.circle
              cx="24"
              cy="24"
              r="22.5"
              fill="none"
              stroke="#D4A373"
              strokeWidth="2"
              strokeLinecap="round"
              style={{ pathLength: progress }}
              animate={{ opacity: holding || said ? 1 : 0 }}
              transition={{ duration: 0.2 }}
            />
          </svg>
          {/* ripple when the hands meet */}
          <AnimatePresence>
            {said && (
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-full border-2 border-caramel-300"
                initial={{ scale: 1, opacity: 0.9 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              />
            )}
          </AnimatePresence>
          <motion.span
            animate={
              said
                ? { y: [0, 2.5, 0], scale: [1, 0.94, 1] } // a small bow
                : { y: 0, scale: holding ? 1.06 : 1 }
            }
            transition={
              said
                ? { duration: 0.9, ease: EASE, delay: 0.15 }
                : { type: "spring", stiffness: 300, damping: 18 }
            }
          >
            <JoinedHands progress={progress} glow={said} className="size-10" />
          </motion.span>
        </motion.span>

        <span className="relative min-w-0 leading-tight">
          <AnimatePresence mode="popLayout" initial={false}>
            {said ? (
              <motion.span
                key="said"
                className="block"
                initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.2 }}
              >
                <span className="block font-display text-lg italic text-caramel-200">
                  {GREETING.word}!
                </span>
                <span className="block text-[13px] text-cream-50/80">
                  Welcome to our kitchen. The oven is warm.
                </span>
              </motion.span>
            ) : (
              <motion.span
                key="ask"
                className="block"
                exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.3 }}
              >
                <span className="block text-[14px] font-medium text-cream-50/90">
                  Say{" "}
                  <span className="font-display text-[15px] italic text-caramel-300">
                    {GREETING.word}
                  </span>{" "}
                  back
                </span>
                <span className="mt-0.5 block text-[10px] uppercase tracking-[0.2em] text-cream-50/45 transition-colors group-hover:text-caramel-300/80">
                  {holding
                    ? "Bring your hands together…"
                    : "Press & hold to greet"}
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </motion.button>
    </div>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const mounted = useMounted();
  const ready = useIntro((s) => s.done);
  const stage = ready ? "show" : "hidden";
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const cakeY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-svh items-center overflow-hidden bg-cocoa-950 pt-20"
      aria-labelledby="hero-title"
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 60% at 70% 55%, rgba(122,82,54,0.55) 0%, rgba(26,15,10,0) 70%), radial-gradient(40% 40% at 15% 20%, rgba(179,38,30,0.18) 0%, rgba(26,15,10,0) 70%)",
        }}
      />
      <FlourDust className="absolute inset-0 size-full" density={70} />

      <div className="container-x relative grid items-center gap-6 lg:grid-cols-[1.05fr_1fr]">
        <motion.div
          style={{ y: textY, opacity: fade }}
          className="relative z-10 order-2 lg:order-1"
          variants={COLUMN}
          initial="hidden"
          animate={stage}
        >
          <motion.p className="eyebrow mb-6" variants={RISE}>
            <span className="font-display text-base normal-case italic tracking-normal text-caramel-300">
              {GREETING.word}
            </span>
            {mounted
              ? ` · ${timeGreeting()} from ${branchCities()}`
              : ` · ${branchCities()}`}
          </motion.p>
          <h1
            id="hero-title"
            className="font-display text-fluid-hero tracking-tight"
            aria-label="We bake happiness."
          >
            <Line text="We bake" />
            <Line text="happiness." className="italic text-caramel-300" />
          </h1>
          <motion.p
            className="mt-8 max-w-md text-lg text-cream-50/70"
            variants={RISE}
          >
            Black Forest, red velvet, designer cakes, cupcakes and pastries,
            made by hand in our kitchen. Or design your own cake, layer by
            layer.
          </motion.p>
          <motion.div
            className="mt-10 flex flex-wrap items-center gap-4"
            variants={RISE}
          >
            <Magnetic>
              <Link href="/build" className="btn-primary px-8 py-4 text-base">
                Design your cake <IconArrowRight size={18} />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/menu" className="btn-ghost px-8 py-4 text-base">
                Explore the menu
              </Link>
            </Magnetic>
          </motion.div>
          <motion.div variants={RISE}>
            <GreetBack />
          </motion.div>
          <motion.p
            className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-cream-50/60"
            variants={RISE}
          >
            <span>
              Serving happiness for{" "}
              <strong className="font-semibold text-caramel-300">
                {plus(MILESTONES.years)} years
              </strong>
            </span>
            <span aria-hidden className="size-1 rounded-full bg-cream-50/30" />
            <span>
              <strong className="font-semibold text-caramel-300">
                {plus(MILESTONES.happyCustomers)}
              </strong>{" "}
              happy customers
            </span>
          </motion.p>
        </motion.div>

        <motion.div
          style={{ y: cakeY }}
          className="relative order-1 -mx-5 h-[52svh] sm:mx-0 lg:order-2 lg:h-[78svh]"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={
            ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }
          }
          transition={{ duration: 1.4, ease: EASE, delay: 0.25 }}
        >
          <div data-cursor="hide" className="size-full">
            <CakeStage config={BLACK_FOREST} showpiece className="size-full" />
          </div>
          <p
            aria-hidden
            className="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-2 whitespace-nowrap text-[11px] uppercase tracking-[0.25em] text-cream-50/40 motion-reduce:hidden sm:bottom-10 sm:flex lg:left-1/3"
          >
            <span className="inline-block animate-bob">↻</span> Drag to spin
            360°
          </p>
          <Link
            href="/black-forest"
            className="absolute bottom-4 right-4 rounded-full border border-cream-50/15 bg-cocoa-950/60 px-4 py-2 text-xs backdrop-blur-md transition-colors hover:border-caramel-400 sm:bottom-10 sm:right-0"
          >
            <span className="text-cream-50/60">Signature</span>{" "}
            <span className="font-semibold">Black Forest</span>{" "}
            <span className="text-caramel-400">
              from <Price prices={priceOfDesign("black-forest")} />
              /lb →
            </span>
          </Link>
        </motion.div>
      </div>

      <motion.div
        style={{ opacity: fade }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-cream-50/50 md:flex"
        aria-hidden
      >
        <svg
          width="22"
          height="40"
          viewBox="0 0 32 60"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="animate-bob"
        >
          <path d="M16 58V30" />
          <path d="M16 30C6 26 3 12 7 5c2-4 16-4 18 0 4 7 1 21-9 25Z" />
          <path d="M16 30c-4-5-5-17-2-26M16 30c4-5 5-17 2-26" />
        </svg>
        <span className="text-[10px] uppercase tracking-[0.3em]">
          Scroll to bake
        </span>
      </motion.div>
    </section>
  );
}

"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import { IconArrowRight } from "@tabler/icons-react";
import { BLACK_FOREST } from "@/data/builder";
import CakeStage from "../cake/CakeStage";
import { FlourDust } from "../illustrations";
import { Magnetic } from "../ui/motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function Letters({
  text,
  delay = 0,
  className,
}: {
  text: string;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={className} aria-hidden>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "105%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 1, ease: EASE, delay: delay + i * 0.035 }}
          >
            {ch === " " ? " " : ch}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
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
        >
          <motion.p
            className="eyebrow mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            Itahari · Kathmandu · Baked fresh daily
          </motion.p>
          <h1
            id="hero-title"
            className="font-display text-fluid-hero font-light tracking-tight"
            aria-label="We bake happiness."
          >
            <Letters text="We bake" delay={0.3} className="block" />
            <Letters
              text="happiness."
              delay={0.55}
              className="block italic text-caramel-300"
            />
          </h1>
          <motion.p
            className="mt-8 max-w-md text-lg text-cream-50/70"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.9, ease: EASE }}
          >
            Black Forest, red velvet, designer cakes, cupcakes and pastries,
            made by hand in our kitchen. Or design your own cake, layer by
            layer.
          </motion.p>
          <motion.div
            className="mt-10 flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.9, ease: EASE }}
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
        </motion.div>

        <motion.div
          style={{ y: cakeY }}
          className="relative order-1 -mx-5 h-[52svh] sm:mx-0 lg:order-2 lg:h-[78svh]"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
        >
          <CakeStage
            config={BLACK_FOREST}
            hero
            dropAll
            cut
            className="size-full"
          />
          <Link
            href="/black-forest"
            className="absolute bottom-4 right-4 rounded-full border border-cream-50/15 bg-cocoa-950/60 px-4 py-2 text-xs backdrop-blur-md transition-colors hover:border-caramel-400 sm:bottom-10 sm:right-0"
          >
            <span className="text-cream-50/60">Signature</span>{" "}
            <span className="font-semibold">Black Forest</span>{" "}
            <span className="text-caramel-400">from NRS 550/lb →</span>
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

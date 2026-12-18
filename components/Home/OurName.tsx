"use client";

import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { ScrubText } from "../ui/motion";
import Link from "next/link";
import { useRef } from "react";
import {
  IconArrowRight,
  IconDoor,
  IconGift,
  IconPencilHeart,
} from "@tabler/icons-react";
import { GREETING } from "@/data/brand";
import JoinedHands, { JOIN_LOOP_S } from "../ui/JoinedHands";
import { branchCities } from "@/data/branches";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const PILLARS = [
  {
    icon: IconDoor,
    title: "A greeting at the door",
    body: `Whoever walks into any of our bakeries, in ${branchCities()}, is greeted with joined hands and welcomed like family.`,
  },
  {
    icon: IconGift,
    title: "A greeting in every box",
    body: "Birthdays, anniversaries, festivals: each cake carries your hello to someone you love.",
  },
  {
    icon: IconPencilHeart,
    title: "A greeting you design",
    body: "Pick the sponge, the colours and the message yourself in our Cake Studio.",
    href: "/build",
  },
];

/**
 * Circular badge with the greeting running round it. Once in view the hands
 * greet again and again: they come together, press with a small bow and a
 * glow, stay joined for most of the beat, then open briefly.
 */
function Seal({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const met = useInView(ref, { once: true, margin: "-20% 0px" });
  const text =
    "NAMSEWAL · TWO HANDS, ONE WARM WELCOME · FROM OUR OVEN TO YOUR TABLE · ";
  return (
    <div ref={ref} className={className} aria-hidden>
      <motion.svg
        viewBox="0 0 200 200"
        className="size-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 28, ease: "linear", repeat: Infinity }}
      >
        <defs>
          <path
            id="seal-circle"
            d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"
          />
        </defs>
        <text className="fill-caramel-300 text-[11px] font-semibold uppercase">
          <textPath href="#seal-circle" textLength={486} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </motion.svg>
      <div className="absolute inset-[26%] flex items-center justify-center rounded-full bg-caramel-400 text-cocoa-950 shadow-[0_20px_50px_-15px_rgba(212,163,115,0.6)]">
        {/* a small bow each time the palms meet (same rhythm as the hands) */}
        <motion.div
          className="grid size-[62%] place-items-center"
          animate={
            met
              ? { scale: [1, 1, 0.94, 1.03, 1, 1], y: [0, 0, 2, 0, 0, 0] }
              : { scale: 1, y: 0 }
          }
          transition={{
            duration: JOIN_LOOP_S,
            times: [0, 0.19, 0.25, 0.33, 0.42, 1],
            ease: "easeInOut",
            repeat: Infinity,
          }}
        >
          <JoinedHands
            loop={met}
            joined={false}
            glow
            className="size-full"
            fill="#F6DDBF"
            line="#2A140B"
            sleeve="#2A140B"
          />
        </motion.div>
      </div>
    </div>
  );
}

export default function OurName() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const wordX = useTransform(scrollYProgress, [0, 1], ["6%", "-10%"]);

  return (
    <section
      ref={ref}
      aria-labelledby="our-name-title"
      className="relative overflow-hidden bg-cocoa-950 pb-10 pt-24 md:pb-12 md:pt-36"
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 50% at 20% 40%, rgba(212,163,115,0.14), transparent 70%)",
        }}
      />

      {/* Giant drifting word behind the content */}
      <motion.p
        aria-hidden
        style={{ x: wordX, fontSize: "min(24vw, 26rem)" }}
        className="pointer-events-none absolute -top-4 left-0 select-none whitespace-nowrap font-display italic leading-none text-cream-50/[0.04]"
      >
        {GREETING.word}
      </motion.p>

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="eyebrow mb-6">What&apos;s in a name</p>
          <h2
            id="our-name-title"
            className="font-display text-fluid-xl leading-[1.02] tracking-tight"
          >
            <span className="sr-only">
              {GREETING.word} means {GREETING.meaning}.
            </span>
            <motion.span
              aria-hidden
              className="block"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-15% 0px" }}
              transition={{ staggerChildren: 0.05 }}
            >
              {Array.from(GREETING.word).map((ch, i) => (
                <span
                  key={i}
                  className="mr-[-0.08em] inline-block overflow-hidden pr-[0.08em] align-bottom"
                >
                  <motion.span
                    className="text-shine inline-block italic text-caramel-300"
                    variants={{ hidden: { y: "105%" }, show: { y: "0%" } }}
                    transition={{ duration: 0.9, ease: EASE }}
                  >
                    {ch}
                  </motion.span>
                </span>
              ))}
            </motion.span>
            <motion.span
              aria-hidden
              className="mt-2 block text-cream-50"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-15% 0px" }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
            >
              is a greeting of joined hands.
            </motion.span>
          </h2>

          <ScrubText
            className="mt-8 max-w-xl text-lg leading-relaxed text-cream-50/70"
            text={`${GREETING.word} is ${GREETING.meaning}${GREETING.language ? ` (${GREETING.language})` : ""}${GREETING.translation ? `: “${GREETING.translation}”` : ""}. It is more than a hello: two palms meet and are offered to the person in front of you, with respect and a warm welcome. We named our bakery after it, and we hope every cake we hand over carries that same feeling.`}
          />
        </div>

        <Seal className="relative mx-auto size-48 sm:size-60 lg:size-72" />
      </div>

      <ul className="container-x relative mt-16 grid gap-4 md:mt-24 md:grid-cols-3">
        {PILLARS.map((p, i) => {
          const Icon = p.icon;
          const inner = (
            <>
              <span className="flex size-12 items-center justify-center rounded-full bg-caramel-400/15 text-caramel-300 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110">
                <Icon size={24} stroke={1.6} />
              </span>
              <h3 className="mt-6 font-display text-2xl">{p.title}</h3>
              <p className="mt-3 text-cream-50/60">{p.body}</p>
              {p.href && (
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-caramel-300">
                  Open the Cake Studio
                  <IconArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              )}
            </>
          );
          const cls =
            "group block h-full rounded-3xl border border-cream-50/10 bg-cocoa-900/60 p-7 backdrop-blur-sm transition-colors hover:border-caramel-400/50";
          return (
            <motion.li
              key={p.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.12 }}
            >
              {p.href ? (
                <Link href={p.href} className={cls}>
                  {inner}
                </Link>
              ) : (
                <div className={cls}>{inner}</div>
              )}
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

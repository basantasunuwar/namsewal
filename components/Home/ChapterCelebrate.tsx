"use client";

import { useGSAP } from "@gsap/react";
import { motion, useMotionValue } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useRef } from "react";
import {
  IconBabyCarriage,
  IconBriefcase,
  IconCake,
  IconHeart,
  IconRings,
  IconSparkles,
} from "@tabler/icons-react";
import { useAchievements } from "@/lib/store/achievements";
import { Magnetic, RevealText } from "../ui/motion";
import WishCake from "./WishCake";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const OCCASIONS = [
  {
    Icon: IconCake,
    title: "Birthdays",
    text: "Candles, names and the flavour they love most.",
  },
  {
    Icon: IconHeart,
    title: "Anniversaries",
    text: "Heart-shaped, two-tier or simply elegant.",
  },
  {
    Icon: IconRings,
    title: "Weddings",
    text: "Tiered showpieces for the biggest day.",
  },
  {
    Icon: IconBabyCarriage,
    title: "Kids' parties",
    text: "Doll cakes and cartoon designs they'll remember.",
  },
  {
    Icon: IconSparkles,
    title: "Festivals",
    text: "Dashain, Tihar and every family get-together.",
  },
  {
    Icon: IconBriefcase,
    title: "Office treats",
    text: "Cupcakes and pastries for the whole team.",
  },
];

export default function ChapterCelebrate() {
  const unlock = useAchievements((s) => s.unlock);
  const pin = useRef<HTMLDivElement>(null);
  // 0→1 while the cake is pinned: a match lights the candles one by one, so
  // nobody scrolls past the moment.
  const light = useMotionValue(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        ScrollTrigger.create({
          trigger: pin.current,
          start: "top top",
          end: "+=160%",
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (st) => light.set(st.progress),
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => light.set(1));
      return () => mm.revert();
    },
    { scope: pin },
  );

  return (
    <section
      className="relative overflow-hidden bg-cocoa-950 pb-28 text-cream-50 sm:pb-36"
      aria-labelledby="ch5-title"
    >
      <motion.div
        className="absolute inset-x-0 top-1/2 h-px"
        viewport={{ once: true }}
        onViewportEnter={() => unlock("master-mixer")}
      />
      <div
        ref={pin}
        className="container-x flex min-h-svh items-center pb-6 pt-20 lg:py-10"
      >
        <div className="grid w-full items-center gap-4 sm:gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="text-center lg:text-left">
            <p className="eyebrow">Chapter 05 · Celebrate</p>
            <RevealText
              text="Made for the moments that matter."
              className="mt-4 font-display text-fluid-xl"
            />
            <p
              id="ch5-title"
              className="mt-3 text-base text-cream-50/70 sm:mt-6 sm:text-lg"
            >
              Whatever you&apos;re celebrating, we&apos;ll bake the centrepiece.
              Keep scrolling: we&apos;ll light the candles for you.
            </p>
          </div>
          <WishCake progress={light} />
        </div>
      </div>

      <div className="container-x">
        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {OCCASIONS.map(({ Icon, title, text }, i) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: "-5% 0px" }}
              transition={{
                delay: (i % 3) * 0.1,
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -6 }}
              className="group relative overflow-hidden rounded-3xl border border-cream-50/10 bg-cocoa-900/60 p-8 transition-colors hover:border-caramel-400 hover:bg-cocoa-900"
            >
              {/* Cake-box ribbon that ties itself on hover */}
              <span
                aria-hidden
                className="absolute inset-y-0 right-10 w-3 origin-top scale-y-0 bg-cherry-500/80 transition-transform duration-500 ease-out group-hover:scale-y-100"
              />
              <span
                aria-hidden
                className="absolute inset-x-0 top-10 h-3 origin-right scale-x-0 bg-cherry-500/80 transition-transform delay-150 duration-500 ease-out group-hover:scale-x-100"
              />
              <span
                aria-hidden
                className="absolute right-[1.6rem] top-[1.6rem] size-7 scale-0 rounded-full border-[6px] border-cherry-500 opacity-0 transition-all delay-300 duration-300 group-hover:scale-100 group-hover:opacity-100"
              />
              <span className="grid size-14 place-items-center rounded-2xl bg-caramel-400/10 text-caramel-300 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110">
                <Icon size={26} stroke={1.5} />
              </span>
              <p className="mt-6 font-display text-2xl">{title}</p>
              <p className="mt-2 text-cream-50/60">{text}</p>
            </motion.li>
          ))}
        </ul>

        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <p className="font-display text-2xl">
            Ready to make one that&apos;s all yours?
          </p>
          <Magnetic>
            <Link
              href="/build"
              className="btn bg-caramel-400 px-10 py-4 text-base text-cocoa-950 hover:bg-cherry-500 hover:text-cream-50"
            >
              Open the Cake Studio
            </Link>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

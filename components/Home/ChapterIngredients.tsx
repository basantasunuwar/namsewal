"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { useRef } from "react";
import { useAchievements } from "@/lib/store/achievements";
import { sfx } from "@/lib/fx";
import {
  Bowl,
  Butter,
  Cherry,
  Cocoa,
  Egg,
  Flour,
  Sugar,
} from "../illustrations";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ITEMS = [
  {
    C: Flour,
    label: "Flour",
    pos: "left-[5%] top-[50%] w-16 sm:top-[18%] sm:w-28 lg:w-36",
  },
  {
    C: Egg,
    label: "Eggs",
    pos: "right-[7%] top-[49%] w-12 sm:top-[14%] sm:w-20 lg:w-24",
  },
  {
    C: Cocoa,
    label: "Cocoa",
    pos: "left-[30%] top-[58%] w-12 sm:left-[10%] sm:top-[50%] sm:w-24 lg:w-28",
  },
  {
    C: Sugar,
    label: "Sugar",
    pos: "right-[28%] top-[57%] w-14 sm:right-[4%] sm:top-[44%] sm:w-24 lg:w-28",
  },
  {
    C: Butter,
    label: "Butter",
    pos: "left-[22%] top-[30%] hidden w-24 sm:block lg:w-32",
  },
  {
    C: Cherry,
    label: "Cherries",
    pos: "right-[22%] top-[26%] hidden w-16 sm:block lg:w-24",
  },
];

const LINES = [
  "Fine flour, sifted twice.",
  "Fresh eggs, cracked by hand.",
  "Real butter, cocoa and sugar.",
  "Ripe cherries for the Black Forest.",
];

export default function ChapterIngredients() {
  const root = useRef<HTMLElement>(null);
  const unlock = useAchievements((s) => s.unlock);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const bowl = root.current!.querySelector<HTMLElement>("[data-bowl]")!;
        const items = gsap.utils.toArray<HTMLElement>("[data-ing]");
        const lines = gsap.utils.toArray<HTMLElement>("[data-line]");
        gsap.set(lines, { opacity: 0.15, y: 20 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=180%",
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });

        const delta = (el: HTMLElement) => {
          const a = el.getBoundingClientRect();
          const b = bowl.getBoundingClientRect();
          return {
            x: b.left + b.width / 2 - (a.left + a.width / 2),
            y: b.top + b.height * 0.25 - (a.top + a.height / 2),
          };
        };

        items.forEach((el, i) => {
          const at = i * 0.32;
          tl.to(
            el,
            {
              x: () => delta(el).x,
              y: () => delta(el).y,
              rotate: i % 2 ? -220 : 260,
              scale: 0.3,
              duration: 1,
            },
            at,
          )
            .to(el, { opacity: 0, duration: 0.12 }, at + 0.9)
            .to(
              bowl,
              {
                y: 6,
                duration: 0.06,
                yoyo: true,
                repeat: 1,
                ease: "power1.inOut",
              },
              at + 0.95,
            );
        });
        lines.forEach((el, i) => {
          tl.to(
            el,
            { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
            i * 0.45,
          );
        });
        tl.to(
          "[data-batter]",
          { scaleY: 1, duration: 0.8, ease: "power1.out" },
          1.2,
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative h-svh overflow-hidden bg-gradient-to-b from-cocoa-950 to-cocoa-900"
      aria-labelledby="ch1-title"
    >
      <motion.div
        className="absolute inset-x-0 top-1/3 h-px"
        onViewportEnter={() => {
          unlock("first-crack");
          sfx("pop");
        }}
        viewport={{ once: true }}
      />
      <div className="container-x relative z-10 pt-28 text-center">
        <p className="eyebrow">Chapter 01 · Ingredients</p>
        <h2
          id="ch1-title"
          className="mx-auto mt-4 max-w-3xl font-display text-fluid-xl"
        >
          It starts with the <em className="text-caramel-300">good stuff.</em>
        </h2>
        <ul className="mx-auto mt-6 max-w-md space-y-1 text-base text-cream-50/75 sm:text-lg">
          {LINES.map((l) => (
            <li key={l} data-line>
              {l}
            </li>
          ))}
        </ul>
      </div>

      {ITEMS.map(({ C, label, pos }) => (
        <div key={label} data-ing className={`absolute ${pos}`}>
          <C className="w-full drop-shadow-[0_20px_30px_rgba(0,0,0,0.45)]" />
          <span className="mt-1 block text-center text-[10px] uppercase tracking-[0.25em] text-cream-50/50">
            {label}
          </span>
        </div>
      ))}

      <div
        data-bowl
        className="absolute bottom-[4%] left-1/2 w-[78vw] max-w-[420px] -translate-x-1/2"
      >
        <div className="relative">
          <Bowl className="relative w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)]" />
          <div
            data-batter
            className="absolute left-[7%] top-[11%] h-[26%] w-[86%] scale-y-0 rounded-[50%] bg-[radial-gradient(ellipse_at_40%_40%,#F3E0C7,#D4A373_60%,#C08552)]"
          />
        </div>
      </div>
    </section>
  );
}

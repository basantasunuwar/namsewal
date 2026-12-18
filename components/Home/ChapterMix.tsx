"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { WhiskArt, WheatArt } from "../illustrations";
import { CountUp, RevealText } from "../ui/motion";
import { branchCities, branches } from "@/data/branches";

export default function ChapterMix({
  categories,
  designs,
  from,
}: {
  categories: number;
  designs: number;
  from: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 540]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.7, 1.05, 0.9]);
  const hue = useTransform(scrollYProgress, [0, 1], ["#E2BD94", "#7A5236"]);

  const stats = [
    { n: categories, suffix: "", label: "Cake categories" },
    { n: designs, suffix: "+", label: "Designs to choose from" },
    {
      n: branches.length,
      suffix: "",
      label: `Branches: ${branchCities()}`,
    },
    { n: from, prefix: "NRS ", suffix: "", label: "Treats starting from" },
  ];

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-cream-50 py-28 text-cocoa-950 sm:py-36"
      aria-labelledby="ch2-title"
    >
      <WhiskArt className="absolute -left-4 top-10 hidden h-64 text-cocoa-700/30 md:block" />
      <WheatArt className="absolute -right-2 bottom-10 hidden h-64 text-cocoa-700/30 md:block" />

      <div className="container-x grid items-center gap-16 lg:grid-cols-2">
        <div>
          <p className="eyebrow !text-cocoa-600">Chapter 02 · Mix</p>
          <RevealText
            text="Whisked slowly, folded gently, never rushed."
            className="mt-4 font-display text-fluid-xl"
          />
          <p className="mt-6 max-w-lg text-lg text-cocoa-800/80">
            Every batter is mixed by hand in small batches, so each sponge comes
            out light, moist and full of flavour.
          </p>
          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10">
            {stats.map((s) => (
              <div key={s.label} className="border-t border-cocoa-950/15 pt-4">
                <dt className="text-sm text-cocoa-800/70">{s.label}</dt>
                <dd className="mt-1 font-display text-5xl text-cocoa-700">
                  <CountUp to={s.n} prefix={s.prefix} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[520px]">
          <motion.div
            className="absolute inset-0 rounded-full shadow-[inset_0_30px_60px_rgba(0,0,0,0.25),0_40px_80px_rgba(96,63,38,0.35)]"
            style={{ background: hue, scale }}
          />
          <motion.svg
            viewBox="0 0 200 200"
            className="absolute inset-0 size-full"
            style={{ rotate, scale }}
            aria-hidden
          >
            {Array.from({ length: 5 }, (_, i) => (
              <path
                key={i}
                d={`M100 100 m0 -${14 + i * 16} a${14 + i * 16} ${14 + i * 16} 0 1 1 -${(14 + i * 16) * 0.9} ${(14 + i * 16) * 0.6}`}
                stroke="#FFF8F0"
                strokeOpacity={0.45 - i * 0.06}
                strokeWidth={6 - i * 0.6}
                strokeLinecap="round"
                fill="none"
                transform={`rotate(${i * 72} 100 100)`}
              />
            ))}
            <circle cx="100" cy="100" r="6" fill="#FFF8F0" opacity="0.6" />
          </motion.svg>
        </div>
      </div>
    </section>
  );
}

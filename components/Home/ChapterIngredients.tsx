"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { useRef } from "react";
import { useAchievements } from "@/lib/store/achievements";
import { sfx, type Sfx } from "@/lib/fx";
import { ART, BOX, type ArtKey } from "./ingredientArt";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Chapter 01: each ingredient floats around the heading, then on scroll it
 * flies to the bowl and does its own thing: the flour sack tips and pours, an
 * egg taps the rim, cracks and splits, butter plops in and melts, sugar cubes
 * tumble, cocoa is shaken through a sieve and the cherries are crushed with a
 * muddler. Everything ends in one chocolate-cherry batter.
 *
 * The flyers are HTML; their twins inside the stage SVG take over when they
 * arrive (same art, same box, so the swap is seamless).
 */

const W = 400;
const HH = 460;
// Where each ingredient lands inside the stage (stage units, top-left).
const SLOT: Record<ArtKey, { x: number; y: number }> = {
  flour: { x: 212, y: 40 },
  egg: { x: 172, y: 140 },
  butter: { x: 158, y: 150 },
  sugar: { x: 164, y: 150 },
  cocoa: { x: 138, y: 120 },
  cherry: { x: 160, y: 150 },
};

const ITEMS: { key: ArtKey; label: string; pos: string }[] = [
  {
    key: "flour",
    label: "Flour",
    pos: "left-[5%] top-[48%] w-16 sm:top-[18%] sm:w-28 lg:w-32",
  },
  {
    key: "egg",
    label: "Eggs",
    pos: "right-[7%] top-[48%] w-10 sm:top-[15%] sm:w-16 lg:w-20",
  },
  {
    key: "butter",
    label: "Butter",
    pos: "left-[24%] top-[30%] hidden w-24 sm:block lg:w-28",
  },
  {
    key: "sugar",
    label: "Sugar",
    pos: "right-[27%] top-[57%] w-14 sm:right-[5%] sm:top-[44%] sm:w-20 lg:w-24",
  },
  {
    key: "cocoa",
    label: "Cocoa",
    pos: "left-[26%] top-[58%] w-20 sm:left-[7%] sm:top-[50%] sm:w-28 lg:w-36",
  },
  {
    key: "cherry",
    label: "Cherries",
    pos: "right-[22%] top-[27%] hidden w-16 sm:block lg:w-20",
  },
];

const LINES = [
  "Fine flour, sifted twice.",
  "Fresh eggs, cracked by hand.",
  "Real butter, sugar and cocoa.",
  "Ripe cherries, crushed for the Black Forest.",
];

// Deterministic scatter (same on server and client).
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const r = rng(42);
const DUST = Array.from({ length: 44 }, () => ({
  x: 150 + r() * 72,
  y: 168 + r() * 10,
  r: 1 + r() * 2,
}));
const GRAINS = Array.from({ length: 70 }, () => {
  const a = r() * Math.PI * 2;
  const d = Math.sqrt(r());
  return {
    x: 200 + Math.cos(a) * d * 120,
    y: 302 + Math.sin(a) * d * 20,
    s: 1 + r() * 1.6,
  };
});
const SPARKS = Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI * (0.1 + (0.8 * i) / 9);
  return {
    dx: Math.cos(a) * (30 + r() * 30),
    dy: Math.sin(a) * (24 + r() * 26),
  };
});
const JUICE = Array.from({ length: 14 }, (_, i) => {
  const a = -Math.PI * (0.05 + (0.9 * i) / 13);
  const v = 40 + r() * 50;
  return { dx: Math.cos(a) * v * 1.3, up: Math.sin(a) * v, s: 1.6 + r() * 2.4 };
});

const BOWL_FRONT =
  "M28 300A172 36 0 0 0 372 300C372 392 300 452 200 452S28 392 28 300Z";

function Stage() {
  return (
    <svg
      viewBox={`0 0 ${W} ${HH}`}
      className="size-full overflow-visible"
      aria-hidden
    >
      <defs>
        <radialGradient id="ch1-inner" cx="0.5" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#F4E9DA" />
          <stop offset="1" stopColor="#B89D7C" />
        </radialGradient>
        <linearGradient id="ch1-glaze" x1="0" x2="1">
          <stop offset="0" stopColor="#A88C6B" />
          <stop offset="0.28" stopColor="#FFF8EE" />
          <stop offset="0.55" stopColor="#F1E4D2" />
          <stop offset="1" stopColor="#8E7458" />
        </linearGradient>
        <linearGradient id="ch1-band" x1="0" x2="1">
          <stop offset="0" stopColor="#7A3E22" />
          <stop offset="0.3" stopColor="#C0683E" />
          <stop offset="1" stopColor="#6A331B" />
        </linearGradient>
        <linearGradient id="ch1-stream" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#F1E6D6" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="ch1-yolk" cx="0.38" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#FFE07A" />
          <stop offset="0.55" stopColor="#FFB81C" />
          <stop offset="1" stopColor="#E0820A" />
        </radialGradient>
        <radialGradient id="ch1-cocoa" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#4A2716" />
          <stop offset="0.65" stopColor="#5E3420" stopOpacity="0.95" />
          <stop offset="1" stopColor="#6B3D26" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ch1-batter" cx="0.42" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#7E4A2E" />
          <stop offset="0.6" stopColor="#5A2E1A" />
          <stop offset="1" stopColor="#3C1C0F" />
        </radialGradient>
        <radialGradient id="ch1-berry" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#D9323B" />
          <stop offset="1" stopColor="#5A050C" />
        </radialGradient>
        <linearGradient id="ch1-wood" x1="0" x2="1">
          <stop offset="0" stopColor="#7A4B2A" />
          <stop offset="0.4" stopColor="#C68B57" />
          <stop offset="1" stopColor="#6A3E22" />
        </linearGradient>
        <clipPath id="ch1-clip">
          <ellipse cx="200" cy="300" rx="165" ry="31" />
        </clipPath>
      </defs>

      {/* hidden landing boxes the flyers aim for */}
      {ITEMS.map(({ key }) => (
        <rect
          key={key}
          data-slot={key}
          x={SLOT[key].x}
          y={SLOT[key].y}
          width={BOX[key].w}
          height={BOX[key].h}
          fill="none"
        />
      ))}

      <ellipse cx="200" cy="452" rx="150" ry="10" fill="#000" opacity="0.35" />

      <g data-bowlg>
        {/* inside of the bowl */}
        <ellipse cx="200" cy="300" rx="172" ry="36" fill="url(#ch1-inner)" />

        {/* what's in the bowl, layer by layer */}
        <g clipPath="url(#ch1-clip)">
          <path
            data-l="flour"
            opacity="0"
            d="M104 310Q150 284 196 278Q246 284 296 310Q200 326 104 310Z"
            fill="#FBF6EE"
          />
          <g data-l="egg" opacity="0">
            <path
              d="M156 304q8-14 44-14t44 14q-10 12-44 12t-44-12Z"
              fill="#FFF5DA"
              stroke="#E6D3A8"
              opacity="0.95"
            />
            <ellipse cx="200" cy="300" rx="13" ry="8" fill="url(#ch1-yolk)" />
            <ellipse
              cx="196"
              cy="297"
              rx="4"
              ry="2"
              fill="#fff"
              opacity="0.7"
            />
          </g>
          <g data-l="butter" opacity="0">
            <ellipse cx="248" cy="306" rx="34" ry="8" fill="#F7D56A" />
            <ellipse cx="242" cy="304" rx="14" ry="2.5" fill="#FFF3C4" />
          </g>
          <g data-l="sugar" opacity="0">
            {GRAINS.map((g, i) => (
              <rect
                key={i}
                x={g.x.toFixed(2)}
                y={g.y.toFixed(2)}
                width={g.s.toFixed(2)}
                height={g.s.toFixed(2)}
                fill="#fff"
                opacity="0.9"
              />
            ))}
          </g>
          <ellipse
            data-l="cocoa"
            opacity="0"
            cx="190"
            cy="302"
            rx="120"
            ry="24"
            fill="url(#ch1-cocoa)"
          />
          <path
            data-l="juice"
            opacity="0"
            d="M80 306C120 290 160 318 200 302S280 290 320 306"
            stroke="#9B1420"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="1"
          />
          <g data-l="splat" opacity="0">
            <path
              d="M176 300q6-10 18-6 10-8 18 2 14 0 10 9-4 9-18 6-10 6-18-2-14 0-10-9Z"
              fill="#7A0A14"
            />
            <path
              d="M186 299q6-4 12 0 6-3 10 2-4 4-12 3-8 1-10-5Z"
              fill="#C0202B"
              opacity="0.8"
            />
          </g>
          {/* the finished batter (the resting state without motion) */}
          <g data-l="batter">
            <ellipse
              cx="200"
              cy="301"
              rx="166"
              ry="32"
              fill="url(#ch1-batter)"
            />
            <path
              data-swirl
              d="M200 302c-14-6 4-14 22-8s18 16-10 18-58-6-44-18 70-14 92 0 6 26-52 26-108-10-84-26 110-18 150 0"
              stroke="#9A6240"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="0"
            />
            <path
              d="M120 296q30-8 60 0M232 306q24-6 48 0"
              stroke="#A3121C"
              strokeWidth="3"
              opacity="0.65"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse
              cx="150"
              cy="292"
              rx="40"
              ry="4"
              fill="#fff"
              opacity="0.12"
            />
          </g>
        </g>
      </g>

      {/* ---------------- actors (above the bowl, behind its front wall) */}
      <path
        data-a="stream"
        opacity="0"
        d="M199 126Q197 210 193 304H207Q206 210 211 126Z"
        fill="url(#ch1-stream)"
      />
      <g data-a="puff" opacity="0">
        {[
          [170, 292, 16],
          [200, 286, 22],
          [232, 292, 15],
          [186, 280, 12],
          [218, 280, 13],
        ].map(([x, y, rr], i) => (
          <circle key={i} cx={x} cy={y} r={rr} fill="#FFF8EE" opacity="0.5" />
        ))}
      </g>

      <g data-a="flour" opacity="0">
        <ART.flour p="st-" />
      </g>
      <g data-a="egg" opacity="0">
        <ART.egg p="st-" />
      </g>
      <path
        data-a="white"
        opacity="0"
        d="M-15 0C-15-9 15-9 15 0 15 11-15 11-15 0Z"
        fill="#FFF7E0"
        fillOpacity="0.9"
        stroke="#E6D3A8"
        strokeWidth="1"
      />
      <g data-a="yolk" opacity="0">
        <circle r="10" fill="url(#ch1-yolk)" />
        <ellipse cx="-3" cy="-4" rx="3" ry="2" fill="#fff" opacity="0.8" />
      </g>
      <g data-a="butter" opacity="0">
        <ART.butter p="st-" />
      </g>
      <g data-a="sugar" opacity="0">
        <ART.sugar p="st-" />
      </g>
      <g data-a="sparks" opacity="0">
        {SPARKS.map((_, i) => (
          <path key={i} data-spark d="M200 292l2 4-2 4-2-4Z" fill="#fff" />
        ))}
      </g>
      <g data-a="cocoa" opacity="0">
        <ART.cocoa p="st-" />
      </g>
      <g>
        {DUST.map((d, i) => (
          <circle
            key={i}
            data-dust
            cx={d.x.toFixed(2)}
            cy={d.y.toFixed(2)}
            r={d.r.toFixed(2)}
            fill="#6B3D26"
            opacity="0"
          />
        ))}
      </g>
      <g data-a="cherry" opacity="0">
        <ART.cherry p="st-" />
      </g>
      <g>
        {JUICE.map((j, i) => (
          <circle
            key={i}
            data-drop
            cx="200"
            cy="288"
            r={j.s.toFixed(2)}
            fill="url(#ch1-berry)"
            opacity="0"
          />
        ))}
      </g>
      {/* wooden muddler that crushes the cherries */}
      <g data-a="pestle" opacity="0">
        <rect
          x="191"
          y="80"
          width="18"
          height="170"
          rx="9"
          fill="url(#ch1-wood)"
        />
        <path d="M184 246h32q6 22-2 40h-28q-8-18-2-40Z" fill="url(#ch1-wood)" />
        <rect x="186" y="242" width="28" height="7" rx="3.5" fill="#5A321B" />
        <path
          d="M196 96v140"
          stroke="#fff"
          strokeWidth="2"
          opacity="0.25"
          strokeLinecap="round"
        />
      </g>

      {/* bowl front wall, drawn last so things drop *into* the bowl */}
      <g data-bowlg>
        <path d={BOWL_FRONT} fill="url(#ch1-glaze)" />
        <path
          d="M44 350Q120 392 200 392T356 350"
          stroke="url(#ch1-band)"
          strokeWidth="9"
          fill="none"
          opacity="0.9"
        />
        <path
          d="M60 330C80 384 130 420 190 428"
          stroke="#fff"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.35"
          fill="none"
        />
        <ellipse
          cx="200"
          cy="300"
          rx="172"
          ry="36"
          fill="none"
          stroke="#FFF8EE"
          strokeWidth="6"
        />
        <ellipse
          cx="200"
          cy="302"
          rx="168"
          ry="33"
          fill="none"
          stroke="#8E7458"
          strokeWidth="1.5"
          opacity="0.5"
        />
      </g>
    </svg>
  );
}

export default function ChapterIngredients() {
  const root = useRef<HTMLElement>(null);
  const unlock = useAchievements((s) => s.unlock);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current!;
        const q = <T extends Element = SVGGElement>(s: string) =>
          el.querySelector<T>(s)!;
        const qa = (s: string) => gsap.utils.toArray<Element>(s, el);
        const a = (k: string) => q(`[data-a="${k}"]`);
        const layer = (k: string) => q(`[data-l="${k}"]`);
        const bowl = qa("[data-bowlg]");
        const lines = qa("[data-line]");

        // ---- starting state
        gsap.set(lines, { opacity: 0.15, y: 20 });
        (Object.keys(SLOT) as ArtKey[]).forEach((k) =>
          gsap.set(a(k), { x: SLOT[k].x, y: SLOT[k].y, opacity: 0 }),
        );
        gsap.set(layer("batter"), {
          scale: 0.25,
          opacity: 0,
          transformOrigin: "50% 50%",
        });
        gsap.set(q("[data-swirl]"), { strokeDashoffset: 1 });
        gsap.set([a("white"), a("yolk")], { x: 200, y: 182, scale: 0 });
        gsap.set(a("pestle"), { y: -380 });
        gsap.set(a("stream"), { scaleY: 0, transformOrigin: "50% 0%" });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=560%",
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        // Foley on cue: only while scrolling forward at a normal pace, so
        // scrolling back, flinging or a Back-button jump stays quiet.
        const cue = (k: Sfx, at: number) =>
          tl.call(
            () => {
              const st = tl.scrollTrigger;
              if (!st || st.direction !== 1) return;
              if (Math.abs(st.getVelocity()) > 3500) return;
              sfx(k);
            },
            [],
            at,
          );

        const bump = (at: number, d = 5) =>
          tl.to(
            bowl,
            { y: d, duration: 0.07, yoyo: true, repeat: 1, ease: "sine.inOut" },
            at,
          );

        // ---- fly an ingredient to its slot with a little toss, then swap
        const fly = (k: ArtKey, at: number) => {
          const f = q<HTMLElement>(`[data-fly="${k}"]`);
          const slot = q<SVGRectElement>(`[data-slot="${k}"]`);
          const d = () => {
            const A = f.getBoundingClientRect();
            const B = slot.getBoundingClientRect();
            return {
              x: B.left + B.width / 2 - (A.left + A.width / 2),
              y: B.top + B.height / 2 - (A.top + A.height / 2),
              s: A.width ? B.width / A.width : 1,
            };
          };
          tl.to(f, { x: () => d().x, duration: 0.7, ease: "power1.inOut" }, at)
            .to(f, { y: () => d().y, duration: 0.7, ease: "back.in(1.6)" }, at)
            .to(
              f,
              {
                scale: () => d().s,
                rotate: 0,
                duration: 0.7,
                ease: "power2.inOut",
              },
              at,
            )
            .to(f, { opacity: 0, duration: 0.04 }, at + 0.69)
            .to(a(k), { opacity: 1, duration: 0.04 }, at + 0.67);
        };

        // ---- 1. flour: tip the sack and pour
        fly("flour", 0);
        tl.to(
          a("flour"),
          {
            rotation: -140,
            x: SLOT.flour.x - 30,
            y: SLOT.flour.y + 3,
            transformOrigin: "50% 50%",
            duration: 0.35,
            ease: "back.out(1.6)",
          },
          0.72,
        )
          .to(a("stream"), { opacity: 1, duration: 0.05 }, 1.0)
          .to(
            a("stream"),
            { scaleY: 1, duration: 0.18, ease: "power2.in" },
            1.0,
          )
          .fromTo(
            layer("flour"),
            { opacity: 0, scaleY: 0.2, transformOrigin: "50% 100%" },
            { opacity: 1, scaleY: 1, duration: 0.45, ease: "power2.out" },
            1.12,
          )
          .fromTo(
            a("puff"),
            { opacity: 0, scale: 0.5, transformOrigin: "50% 100%" },
            {
              keyframes: { opacity: [0, 0.9, 0], scale: [0.5, 1.1, 1.5] },
              duration: 0.55,
              ease: "none",
            },
            1.12,
          )
          .to(
            a("stream"),
            { opacity: 0, y: 60, duration: 0.18, ease: "power2.in" },
            1.5,
          )
          .to(
            a("flour"),
            {
              y: "-=120",
              rotation: -100,
              opacity: 0,
              duration: 0.3,
              ease: "power2.in",
            },
            1.58,
          );
        bump(1.15, 3);

        // ---- 2. egg: tap on the rim twice, crack, split
        fly("egg", 1.9);
        const crack = q("[data-a='egg'] [data-egg-crack]");
        const top = q("[data-a='egg'] [data-egg-top]");
        const bot = q("[data-a='egg'] [data-egg-bottom]");
        tl.to(
          a("egg"),
          {
            x: 34,
            y: 196,
            rotation: -24,
            transformOrigin: "50% 50%",
            duration: 0.25,
            ease: "power2.out",
          },
          2.6,
        )
          .to(
            a("egg"),
            {
              y: 208,
              duration: 0.05,
              yoyo: true,
              repeat: 1,
              ease: "power3.in",
            },
            2.86,
          )
          .to(crack, { strokeDashoffset: 0.55, duration: 0.03 }, 2.9)

          .to(
            a("egg"),
            {
              y: 209,
              duration: 0.05,
              yoyo: true,
              repeat: 1,
              ease: "power3.in",
            },
            3.0,
          )
          .to(crack, { strokeDashoffset: 0, duration: 0.04 }, 3.04)
          .to(
            a("egg"),
            {
              x: SLOT.egg.x,
              y: SLOT.egg.y,
              rotation: 0,
              duration: 0.22,
              ease: "power2.inOut",
            },
            3.12,
          )
          .to(crack, { opacity: 0, duration: 0.03 }, 3.36)
          .to(
            top,
            {
              x: -24,
              y: -22,
              rotation: -55,
              transformOrigin: "50% 100%",
              duration: 0.3,
              ease: "back.out(1.4)",
            },
            3.36,
          )
          .to(
            bot,
            {
              x: 24,
              y: 10,
              rotation: 45,
              transformOrigin: "50% 0%",
              duration: 0.3,
              ease: "back.out(1.4)",
            },
            3.36,
          )
          .to(
            [a("white"), a("yolk")],
            { opacity: 1, scale: 1, duration: 0.08 },
            3.38,
          )
          .to(
            a("white"),
            { y: 296, scaleY: 1.4, duration: 0.34, ease: "power2.in" },
            3.42,
          )
          .to(a("yolk"), { y: 294, duration: 0.36, ease: "power2.in" }, 3.42)
          .to(
            a("yolk"),
            {
              keyframes: {
                scaleY: [1, 0.6, 1.08, 1],
                scaleX: [1, 1.3, 0.95, 1],
              },
              duration: 0.22,
              ease: "none",
            },
            3.78,
          )
          .to(layer("egg"), { opacity: 1, duration: 0.12 }, 3.8)
          .to([a("white"), a("yolk")], { opacity: 0, duration: 0.1 }, 3.9)
          .to(a("egg"), { opacity: 0, y: "-=30", duration: 0.25 }, 3.66);
        bump(3.8, 4);

        // ---- 3. butter: drop, squash, melt
        fly("butter", 4.0);
        tl.to(a("butter"), { y: 246, duration: 0.3, ease: "power2.in" }, 4.7)
          .to(
            a("butter"),
            {
              keyframes: {
                scaleY: [1, 0.62, 1.1, 1],
                scaleX: [1, 1.2, 0.96, 1],
              },
              transformOrigin: "50% 100%",
              duration: 0.24,
              ease: "none",
            },
            5.0,
          )
          .to(
            a("butter"),
            {
              scaleY: 0.2,
              y: 262,
              opacity: 0,
              duration: 0.35,
              ease: "power1.in",
            },
            5.24,
          )
          .fromTo(
            layer("butter"),
            { opacity: 0, scale: 0.3, transformOrigin: "50% 50%" },
            { opacity: 1, scale: 1, duration: 0.4, ease: "power2.out" },
            5.24,
          );
        bump(5.0, 6);

        // ---- 4. sugar: cubes tumble in one by one, sparkle
        fly("sugar", 5.6);
        const cubes = qa("[data-a='sugar'] [data-cube]");
        const sparks = qa("[data-spark]");
        tl.to(
          cubes,
          {
            y: "+=125",
            rotation: (i: number) => [120, -150, 200][i % 3],
            transformOrigin: "50% 50%",
            duration: 0.3,
            ease: "power2.in",
            stagger: 0.09,
          },
          6.3,
        )
          .to(cubes, { opacity: 0, duration: 0.06, stagger: 0.09 }, 6.58)
          .fromTo(
            sparks,
            { x: 0, y: 0, scale: 0.3, transformOrigin: "50% 50%" },
            {
              x: (i: number) => SPARKS[i].dx,
              y: (i: number) => SPARKS[i].dy,
              scale: 1.2,
              duration: 0.3,
              ease: "power2.out",
            },
            6.6,
          )
          .to(
            a("sparks"),
            { keyframes: { opacity: [0, 1, 0] }, duration: 0.34, ease: "none" },
            6.6,
          )
          .to(layer("sugar"), { opacity: 1, duration: 0.3 }, 6.62)
          .to(a("sugar"), { opacity: 0, duration: 0.02 }, 6.9);
        [6.6, 6.69, 6.78].forEach((t) => bump(t, 2));

        // ---- 5. cocoa: shake the sieve, powder falls
        fly("cocoa", 7.0);
        tl.to(
          a("cocoa"),
          {
            x: SLOT.cocoa.x + 9,
            rotation: 3,
            transformOrigin: "50% 50%",
            duration: 0.06,
            yoyo: true,
            repeat: 9,
            ease: "sine.inOut",
          },
          7.72,
        )
          .fromTo(
            qa("[data-dust]"),
            { y: 0, opacity: 0 },
            {
              y: 128,
              keyframes: { opacity: [0, 0.95, 0.9, 0] },
              duration: 0.32,
              ease: "power1.in",
              stagger: { each: 0.018, from: "random" },
            },
            7.74,
          )
          .fromTo(
            layer("cocoa"),
            { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" },
            { opacity: 1, scale: 1, duration: 0.5, ease: "power1.out" },
            7.9,
          )
          .to(
            a("cocoa"),
            { y: "-=110", opacity: 0, duration: 0.25, ease: "power2.in" },
            8.4,
          );

        // ---- 6. cherries: drop, get crushed, juice splashes
        fly("cherry", 8.6);
        tl.to(a("cherry"), { y: 210, duration: 0.22, ease: "power2.in" }, 9.3)
          .to(
            a("cherry"),
            { y: 200, duration: 0.06, yoyo: true, repeat: 1, ease: "sine.out" },
            9.52,
          )
          .to(a("pestle"), { opacity: 1, duration: 0.02 }, 9.6)
          .to(a("pestle"), { y: 0, duration: 0.24, ease: "power3.in" }, 9.6)
          .to(
            a("cherry"),
            {
              scaleY: 0.22,
              scaleX: 1.35,
              transformOrigin: "50% 100%",
              opacity: 0,
              duration: 0.1,
              ease: "power2.out",
            },
            9.83,
          )

          .fromTo(
            layer("splat"),
            { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" },
            { opacity: 1, scale: 1, duration: 0.12, ease: "back.out(2)" },
            9.84,
          );
        // juice drops: burst up and out, then fall back with gravity
        qa("[data-drop]").forEach((d, i) => {
          tl.to(d, { opacity: 1, duration: 0.02 }, 9.84)
            .to(d, { x: JUICE[i].dx, duration: 0.45, ease: "none" }, 9.84)
            .to(d, { y: JUICE[i].up, duration: 0.2, ease: "power2.out" }, 9.84)
            .to(d, { y: 30, duration: 0.25, ease: "power2.in" }, 10.04)
            .to(d, { opacity: 0, duration: 0.06 }, 10.24);
        });
        tl.to(
          a("pestle"),
          { y: -24, duration: 0.12, ease: "back.out(2)" },
          9.86,
        )
          .to(
            a("pestle"),
            { y: -400, opacity: 0, duration: 0.3, ease: "power2.in" },
            10.05,
          )
          .to(
            layer("juice"),
            {
              strokeDashoffset: 0,
              opacity: 1,
              duration: 0.4,
              ease: "power1.out",
            },
            10.0,
          );
        bump(9.84, 7);

        // ---- 7. it all comes together
        tl.to(
          layer("batter"),
          { opacity: 1, scale: 1, duration: 0.7, ease: "back.out(1.2)" },
          10.45,
        ).to(
          q("[data-swirl]"),
          { strokeDashoffset: 0, duration: 0.8, ease: "power1.inOut" },
          10.7,
        );

        // ---- the sounds of it all
        [0, 1.9, 4.0, 5.6, 7.0, 8.6].forEach((at) => cue("whoosh", at + 0.08));
        cue("flour", 0.86);
        cue("eggtap", 2.82);
        cue("eggcrack", 2.9);
        cue("eggplop", 3.72);
        cue("butter", 4.98);
        cue("melt", 5.24);
        [6.58, 6.67, 6.76].forEach((at) => cue("cube", at));
        cue("sieve", 7.72);
        cue("cherry", 9.5);
        cue("crush", 9.83);
        cue("whisk", 10.5);

        // ---- copy lines follow the story
        [0, 1.9, 4.0, 8.6].forEach((t, i) =>
          tl.to(
            lines[i],
            { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
            t,
          ),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative h-svh overflow-hidden bg-cocoa-950"
      aria-labelledby="ch1-title"
    >
      <motion.div
        className="absolute inset-x-0 top-1/3 h-px"
        onViewportEnter={() => unlock("first-crack")}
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

      {ITEMS.map(({ key, label, pos }, i) => {
        const Art = ART[key];
        return (
          <div
            key={key}
            data-fly={key}
            className={`absolute z-20 will-change-transform ${pos}`}
          >
            <svg
              viewBox={`0 0 ${BOX[key].w} ${BOX[key].h}`}
              className="block w-full animate-float overflow-visible drop-shadow-[0_18px_26px_rgba(0,0,0,0.45)] motion-reduce:animate-none"
              style={{ animationDelay: `${-i * 0.7}s` }}
              aria-hidden
            >
              <Art p={`fl-${key}-`} />
            </svg>
            <span className="absolute inset-x-0 top-full mt-1 block text-center text-[10px] uppercase tracking-[0.25em] text-cream-50/50">
              {label}
            </span>
          </div>
        );
      })}

      <div className="absolute bottom-[3%] left-1/2 z-10 aspect-[400/460] w-[min(88vw,440px,50svh)] -translate-x-1/2">
        <Stage />
      </div>
    </section>
  );
}

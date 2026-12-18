"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { IconFlame } from "@tabler/icons-react";
import { ambience, sfx } from "@/lib/fx";
import { ScrubText } from "../ui/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Chapter 03: a proper oven, driven by scroll. The knob turns, the display
 * counts up to 180°C, the elements glow red-hot, the batter rises and browns
 * behind the glass with heat shimmer, the timer fills and dings, then the door
 * swings open with steam and warm light. The static markup is the finished
 * state (used with reduced motion).
 */

const STEPS = ["Preheat", "Rise", "Golden", "Ding!"];
const STEP_AT = [0, 0.22, 0.5, 0.8];

// Raw batter → golden → crust.
const CRUMB = ["#EFD7A8", "#E2B06A"];
const CRUST = ["#F2DDB2", "#D99A4E", "#A8622E"];

/** Heating element: a tube bent back on itself. */
const ELEMENT = (y: number) =>
  `M84 ${y}H392a7 7 0 0 1 0 14H92a7 7 0 0 0 0 14H392`;

function OvenArt() {
  return (
    <svg
      viewBox="0 0 480 420"
      className="absolute inset-0 size-full"
      aria-hidden
    >
      <defs>
        <linearGradient id="ov-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3D2C22" />
          <stop offset="1" stopColor="#1C130E" />
        </linearGradient>
        <linearGradient id="ov-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3D9A4" />
          <stop offset="0.5" stopColor="#C9A26B" />
          <stop offset="1" stopColor="#7E5B32" />
        </linearGradient>
        <radialGradient id="ov-cavity" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0" stopColor="#2A1A12" />
          <stop offset="1" stopColor="#0B0604" />
        </radialGradient>
        <radialGradient id="ov-glow" cx="0.5" cy="0.75" r="0.75">
          <stop offset="0" stopColor="#FFB45E" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#E0521E" stopOpacity="0.45" />
          <stop offset="1" stopColor="#7A1A0A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ov-tin" x1="0" x2="1">
          <stop offset="0" stopColor="#6E6A66" />
          <stop offset="0.35" stopColor="#E4E0DA" />
          <stop offset="0.6" stopColor="#A9A49E" />
          <stop offset="1" stopColor="#5E5A56" />
        </linearGradient>
        <filter id="ov-blur" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <clipPath id="ov-in">
          <rect x="52" y="132" width="376" height="240" rx="12" />
        </clipPath>
      </defs>

      {/* feet + body */}
      <rect x="56" y="392" width="40" height="18" rx="5" fill="#140D09" />
      <rect x="384" y="392" width="40" height="18" rx="5" fill="#140D09" />
      <rect
        x="20"
        y="20"
        width="440"
        height="380"
        rx="26"
        fill="url(#ov-body)"
        stroke="#4E3A2D"
        strokeWidth="2"
      />
      <rect
        x="26"
        y="26"
        width="428"
        height="368"
        rx="22"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.06"
      />

      {/* control panel */}
      <rect
        x="36"
        y="36"
        width="408"
        height="72"
        rx="14"
        fill="#130C08"
        stroke="#3A2A21"
      />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = ((-135 + i * 45) * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={(88 + Math.sin(a) * 27).toFixed(2)}
            y1={(72 - Math.cos(a) * 27).toFixed(2)}
            x2={(88 + Math.sin(a) * 31).toFixed(2)}
            y2={(72 - Math.cos(a) * 31).toFixed(2)}
            stroke="#C9A26B"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
        );
      })}
      <circle cx="88" cy="72" r="24" fill="url(#ov-brass)" />
      <circle cx="88" cy="72" r="18" fill="#2A1D16" />
      <g data-knob>
        <circle cx="88" cy="72" r="18" fill="none" />
        <line
          x1="88"
          y1="72"
          x2="88"
          y2="57"
          stroke="#F3D9A4"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      <rect
        x="150"
        y="48"
        width="180"
        height="48"
        rx="9"
        fill="#060302"
        stroke="#2A1D16"
      />
      <text
        x="166"
        y="62"
        fontSize="8"
        letterSpacing="2"
        fill="#FFB35C"
        opacity="0.7"
        fontFamily="ui-monospace, monospace"
      >
        BAKE
      </text>
      <text
        data-temp
        x="240"
        y="85"
        textAnchor="middle"
        fontSize="26"
        fill="#FFB35C"
        fontFamily="ui-monospace, monospace"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        180°C
      </text>
      <circle data-led cx="314" cy="60" r="3.5" fill="#FF7A1A" />

      <circle
        cx="392"
        cy="72"
        r="20"
        fill="#2A1D16"
        stroke="#3A2A21"
        strokeWidth="4"
      />
      <circle
        data-timer
        cx="392"
        cy="72"
        r="20"
        fill="none"
        stroke="#F4A340"
        strokeWidth="4"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="0"
        transform="rotate(-90 392 72)"
      />
      <g data-hand>
        <circle cx="392" cy="72" r="14" fill="none" />
        <line
          x1="392"
          y1="72"
          x2="392"
          y2="60"
          stroke="#F3D9A4"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <circle cx="392" cy="72" r="2.5" fill="#F3D9A4" />

      {/* the cavity behind the door */}
      <rect
        x="52"
        y="132"
        width="376"
        height="240"
        rx="12"
        fill="url(#ov-cavity)"
      />
      <g clipPath="url(#ov-in)">
        {[100, 160, 220, 280, 340, 400].map((x) => (
          <line
            key={x}
            x1={x}
            y1="132"
            x2={x}
            y2="372"
            stroke="#fff"
            strokeOpacity="0.025"
            strokeWidth="2"
          />
        ))}
        <rect
          data-glow
          x="52"
          y="132"
          width="376"
          height="240"
          fill="url(#ov-glow)"
        />

        {/* heating elements: dull metal, plus a blurred hot copy */}
        {[146, 330].map((y) => (
          <g key={y}>
            <path
              d={ELEMENT(y)}
              stroke="#4A3B33"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              data-hot
              d={ELEMENT(y)}
              stroke="#FF5A1F"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              data-hot
              d={ELEMENT(y)}
              stroke="#FF8A3D"
              strokeWidth="12"
              fill="none"
              filter="url(#ov-blur)"
            />
          </g>
        ))}

        {/* rack */}
        <rect x="64" y="306" width="352" height="4" rx="2" fill="#7A6A5C" />
        <rect x="64" y="314" width="352" height="2" rx="1" fill="#5A4C40" />

        {/* the cake: batter rises out of the tin and browns */}
        <g data-cake>
          <g data-rise>
            <rect
              data-crumb
              x="184"
              y="232"
              width="112"
              height="58"
              fill={CRUMB[1]}
            />
            <path data-crust d="M184 236Q240 196 296 236Z" fill={CRUST[2]} />
            <path
              data-crust2
              d="M184 236Q240 204 296 236V242H184Z"
              fill={CRUST[2]}
            />
            <path
              data-cracks
              d="M212 224l7-3 5 3 7-2M238 216l6 2 5-2 6 2M254 226l6-2 5 2 6-1"
              stroke="#6E3A1A"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse
              cx="224"
              cy="222"
              rx="18"
              ry="4"
              fill="#fff"
              opacity="0.18"
            />
          </g>
          <path d="M176 262H304L296 306H184Z" fill="url(#ov-tin)" />
          <path d="M176 262H304" stroke="#F4F1EC" strokeWidth="2" />
        </g>

        {/* heat shimmer */}
        {[130, 240, 350].map((x, i) => (
          <path
            key={x}
            data-wave
            d={`M${x} 300q7-10 0-20t0-20 0-20 0-20`}
            stroke="#FFE2BC"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0"
            style={{ animationDelay: `${i * 0.4}s` }}
          />
        ))}
      </g>
    </svg>
  );
}

/** The door: a frame with a glass window, hinged at the bottom. */
function Door() {
  return (
    <svg viewBox="0 0 392 256" className="size-full" aria-hidden>
      <defs>
        <linearGradient id="ov-door" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A2A20" />
          <stop offset="1" stopColor="#21160F" />
        </linearGradient>
        <linearGradient id="ov-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0.07" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ov-handle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6E2B8" />
          <stop offset="0.5" stopColor="#C9A26B" />
          <stop offset="1" stopColor="#7E5B32" />
        </linearGradient>
      </defs>
      <path
        fillRule="evenodd"
        d="M18 0H374a18 18 0 0 1 18 18V238a18 18 0 0 1-18 18H18A18 18 0 0 1 0 238V18A18 18 0 0 1 18 0ZM52 44a12 12 0 0 0-12 12V200a12 12 0 0 0 12 12H340a12 12 0 0 0 12-12V56a12 12 0 0 0-12-12Z"
        fill="url(#ov-door)"
        stroke="#4E3A2D"
        strokeWidth="2"
      />
      <rect
        x="40"
        y="44"
        width="312"
        height="168"
        rx="12"
        fill="#FFB06A"
        fillOpacity="0.05"
        stroke="#0B0604"
        strokeWidth="4"
      />
      <rect
        x="40"
        y="44"
        width="312"
        height="168"
        rx="12"
        fill="url(#ov-glass)"
      />
      <rect x="70" y="20" width="10" height="12" rx="2" fill="#7E5B32" />
      <rect x="312" y="20" width="10" height="12" rx="2" fill="#7E5B32" />
      <rect
        x="56"
        y="10"
        width="280"
        height="12"
        rx="6"
        fill="url(#ov-handle)"
      />
      <text
        x="196"
        y="238"
        textAnchor="middle"
        fontSize="9"
        letterSpacing="5"
        fill="#C9A26B"
        opacity="0.55"
        fontFamily="Georgia, serif"
      >
        NAMSEWAL
      </text>
    </svg>
  );
}

export default function Oven() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = (s: string) => gsap.utils.toArray<Element>(s, el);
        const temp = { v: 20 };
        const label = el.querySelector("[data-temp]")!;
        const big = el.querySelector("[data-temp-big]")!;
        const haze = el.querySelector("[data-haze]")!;
        const hazed = el.querySelector<HTMLElement>("[data-hazed]")!;
        // Heat (0 cold → 1 at 180°C) drives the text: colour, glow,
        // shimmer and the thermometer all read --heat.
        // The oven is heard as well as seen: gas catches, the burner and
        // fan rise with the heat (only while the chapter is on screen).
        const sound = ambience("oven");
        let active = false;
        let heat = 0;
        const hear = () => sound.set(active ? heat : 0);
        const show = () => {
          const t = `${Math.round(temp.v)}°C`;
          label.textContent = t;
          big.textContent = t;
          const h = Math.max(0, Math.min(1, (temp.v - 20) / 160));
          el.style.setProperty("--heat", h.toFixed(3));
          heat = h;
          hear();
          haze.setAttribute("scale", (h * 7).toFixed(2));
          hazed.style.filter = h > 0.04 ? "url(#oven-haze)" : "none";
        };
        show();

        // ---- cold oven
        gsap.set(q("[data-glow]"), { opacity: 0.05 });
        gsap.set(q("[data-hot]"), { opacity: 0 });
        gsap.set(q("[data-led]"), { opacity: 0.15 });
        gsap.set(q("[data-knob]"), {
          rotation: -135,
          transformOrigin: "50% 50%",
        });
        gsap.set(q("[data-hand]"), { rotation: 0, transformOrigin: "50% 50%" });
        gsap.set(q("[data-cake]"), { transformOrigin: "50% 100%" });
        gsap.set(q("[data-timer]"), { strokeDashoffset: 1 });
        gsap.set(q("[data-rise]"), {
          scaleY: 0.42,
          transformOrigin: "50% 100%",
        });
        gsap.set(q("[data-crust]"), {
          scaleY: 0,
          transformOrigin: "50% 100%",
          fill: CRUST[0],
        });
        gsap.set(q("[data-crust2]"), { fill: CRUST[0] });
        gsap.set(q("[data-crumb]"), { fill: CRUMB[0] });
        gsap.set(q("[data-cracks]"), { opacity: 0 });
        gsap.set(q("[data-door]"), { rotateX: 0 });
        gsap.set(q("[data-steam]"), { opacity: 0, y: 0, scale: 0.4 });
        gsap.set(q("[data-flood]"), { opacity: 0 });
        gsap.set(q("[data-ding]"), { opacity: 0, scale: 0.6, y: 10 });
        gsap.set(q("[data-step]"), {
          opacity: 0.35,
          scale: 1,
          backgroundColor: "rgba(212,163,115,0.08)",
          color: "#FBEEDD",
        });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=230%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onToggle: (self) => {
              active = self.isActive;
              hear();
            },
          },
        });

        // preheat
        tl.to(
          q("[data-knob]"),
          { rotation: 90, duration: 0.15, ease: "back.out(1.6)" },
          0,
        )
          .to(q("[data-led]"), { opacity: 1, duration: 0.04 }, 0.02)
          .to(
            temp,
            { v: 180, duration: 0.55, ease: "power1.out", onUpdate: show },
            0.02,
          )
          .to(
            q("[data-hot]"),
            { opacity: 1, duration: 0.4, ease: "power1.in" },
            0.05,
          )
          .to(
            q("[data-glow]"),
            { opacity: 1, duration: 0.5, ease: "power1.inOut" },
            0.08,
          )
          .to(q("[data-timer]"), { strokeDashoffset: 0, duration: 0.62 }, 0.18)
          .to(q("[data-hand]"), { rotation: 360, duration: 0.62 }, 0.18);

        // heat shimmer pulses
        q("[data-wave]").forEach((w, i) => {
          for (let k = 0; k < 3; k++) {
            const at = 0.2 + k * 0.18 + i * 0.05;
            tl.fromTo(
              w,
              { y: 10, opacity: 0 },
              { y: -50, keyframes: { opacity: [0, 0.55, 0] }, duration: 0.2 },
              at,
            );
          }
        });

        // rise + brown
        tl.to(
          q("[data-rise]"),
          { scaleY: 1, duration: 0.42, ease: "power2.out" },
          0.22,
        )
          .to(
            q("[data-crust]"),
            { scaleY: 1, duration: 0.3, ease: "back.out(1.4)" },
            0.4,
          )
          .to(q("[data-crumb]"), { fill: CRUMB[1], duration: 0.35 }, 0.4)
          .to(
            q("[data-crust], [data-crust2]"),
            { fill: CRUST[1], duration: 0.2 },
            0.45,
          )
          .to(
            q("[data-crust], [data-crust2]"),
            { fill: CRUST[2], duration: 0.2 },
            0.65,
          )
          .to(q("[data-cracks]"), { opacity: 1, duration: 0.1 }, 0.7);

        // ding!
        tl.call(() => sfx("ding"), [], 0.8)
          .to(
            q("[data-led]"),
            { keyframes: { opacity: [1, 0.2, 1, 0.2, 1] }, duration: 0.1 },
            0.8,
          )
          .to(
            q("[data-ding]"),
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.1,
              ease: "back.out(2.5)",
            },
            0.8,
          )
          .to(q("[data-hot]"), { opacity: 0.25, duration: 0.15 }, 0.82)

          // door opens, steam + warm light pour out, cake moves forward
          .to(
            q("[data-door]"),
            { rotateX: -82, duration: 0.2, ease: "power2.inOut" },
            0.86,
          )
          .to(
            q("[data-flood]"),
            { keyframes: { opacity: [0, 1, 0.55] }, duration: 0.3 },
            0.88,
          )
          .to(
            q("[data-steam]"),
            {
              keyframes: { opacity: [0, 0.75, 0] },
              y: -140,
              scale: 1.6,
              duration: 0.3,
              stagger: 0.025,
              ease: "power1.out",
            },
            0.9,
          )
          .to(
            q("[data-cake]"),
            { scale: 1.12, y: 14, duration: 0.18, ease: "back.out(1.6)" },
            0.95,
          );

        // step chips: the current one lights up, finished ones stay ticked
        const chips = q("[data-step]");
        chips.forEach((s, i) => {
          tl.to(
            s,
            {
              opacity: 1,
              scale: 1.08,
              backgroundColor: "#D4A373",
              color: "#1A0F0A",
              boxShadow: "0 0 24px rgba(255,150,60,0.55)",
              duration: 0.04,
            },
            STEP_AT[i],
          );
          if (i < chips.length - 1)
            tl.to(
              s,
              {
                opacity: 0.85,
                scale: 1,
                backgroundColor: "rgba(212,163,115,0.2)",
                color: "#FBEEDD",
                boxShadow: "0 0 0px rgba(255,150,60,0)",
                duration: 0.04,
              },
              STEP_AT[i + 1],
            );
        });
        return () => sound.stop();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="relative flex h-svh items-center overflow-hidden bg-cocoa-950 pt-16 sm:pt-0"
      style={{ "--heat": 1 } as React.CSSProperties}
      aria-labelledby="ch3-title"
    >
      {/* heat shimmer for the heading (scale set from the oven's heat) */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id="oven-haze" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.07"
            numOctaves="2"
            seed="4"
          >
            <animate
              attributeName="baseFrequency"
              dur="2.4s"
              values="0.012 0.07;0.016 0.1;0.012 0.07"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap data-haze in="SourceGraphic" scale="0" />
        </filter>
      </svg>
      <div className="container-x grid w-full items-center gap-6 sm:gap-10 lg:grid-cols-2 lg:gap-12">
        <div className="relative z-10 text-center lg:text-left">
          <p className="eyebrow">Chapter 03 · Bake</p>
          <h2
            id="ch3-title"
            className="mt-3 font-display text-fluid-xl sm:mt-4"
            style={{
              color:
                "color-mix(in oklab, #FBEEDD, #FFC48A calc(var(--heat) * 45%))",
            }}
          >
            Into the oven, <br />
            <em
              data-hazed
              className="inline-block not-italic"
              style={{
                color:
                  "color-mix(in oklab, #E2BD94, #FF7A2E calc(var(--heat) * 100%))",
                textShadow:
                  "0 0 calc(var(--heat) * 28px) rgba(255, 110, 30, calc(var(--heat) * 0.85)), 0 0 calc(var(--heat) * 6px) rgba(255, 200, 120, calc(var(--heat) * 0.6))",
              }}
            >
              <span className="italic">until it rises.</span>
            </em>
          </h2>
          <ScrubText
            className="mx-auto mt-4 max-w-md text-base text-cream-50/70 sm:mt-6 sm:text-lg lg:mx-0"
            text="Low and slow at 180°C. Our sponges bake until golden, springy and perfectly level, ready for cream, fruit and chocolate."
          />
          {/* live oven temperature + thermometer */}
          <div className="mx-auto mt-4 flex max-w-sm items-center gap-3 sm:mt-6 lg:mx-0">
            <IconFlame
              size={22}
              className="shrink-0"
              style={{
                color:
                  "color-mix(in oklab, #8C7A6A, #FF7A2E calc(var(--heat) * 100%))",
                filter:
                  "drop-shadow(0 0 calc(var(--heat) * 8px) rgba(255,120,40,0.9))",
              }}
            />
            <span
              data-temp-big
              className="w-[4.5ch] font-display text-3xl tabular-nums sm:text-4xl"
              style={{
                color:
                  "color-mix(in oklab, #BFD3E6, #FF8A3D calc(var(--heat) * 100%))",
                textShadow:
                  "0 0 calc(var(--heat) * 18px) rgba(255, 120, 40, calc(var(--heat) * 0.7))",
              }}
            >
              180°C
            </span>
            <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-cream-50/10">
              <span
                className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-[#FFD27A] via-[#FF8A3D] to-[#E0362B]"
                style={{
                  transform: "scaleX(var(--heat))",
                  boxShadow: "0 0 12px rgba(255,120,40,0.6)",
                }}
              />
            </span>
          </div>
          <ol className="mt-4 flex flex-wrap justify-center gap-2 sm:mt-5 lg:justify-start">
            {STEPS.map((s, i) => (
              <li
                key={s}
                data-step
                className="flex items-center gap-2 rounded-full border border-caramel-400/40 bg-caramel-400/10 px-3 py-1.5 text-xs font-medium text-cream-50 sm:text-sm"
              >
                <span className="font-display opacity-60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>

        <div className="relative mx-auto w-[min(92vw,520px,calc(48svh*480/420))] lg:w-full lg:max-w-[540px]">
          {/* warm light flooding out when the door opens */}
          <div
            data-flood
            aria-hidden
            className="pointer-events-none absolute inset-[-20%] opacity-0"
            style={{
              background:
                "radial-gradient(closest-side at 50% 62%, rgba(255,170,90,0.45), rgba(255,120,50,0.12) 55%, transparent)",
            }}
          />
          <span
            data-ding
            className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-caramel-400 px-4 py-1.5 text-sm font-semibold text-cocoa-950 opacity-0 shadow-lg shadow-black/40"
          >
            Ding! Golden &amp; springy
          </span>
          <div className="relative aspect-[480/420] [perspective:1100px]">
            <OvenArt />
            {/* steam escaping the open door */}
            {[30, 42, 52, 62, 72, 46, 58].map((l, i) => (
              <span
                key={i}
                data-steam
                aria-hidden
                className="pointer-events-none absolute top-[38%] size-[18%] rounded-full opacity-0"
                style={{
                  left: `${l - 9}%`,
                  background:
                    "radial-gradient(closest-side, rgba(255,246,236,0.55), transparent)",
                }}
              />
            ))}
            <div
              data-door
              className="absolute left-[9.17%] top-[29.52%] h-[60.95%] w-[81.67%] origin-bottom will-change-transform [backface-visibility:visible]"
            >
              <Door />
            </div>
          </div>
          <div className="mx-auto mt-1 h-3 w-[90%] rounded-full bg-black/50 blur-md" />
        </div>
      </div>
    </div>
  );
}

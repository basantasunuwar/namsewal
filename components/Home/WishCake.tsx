"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { IconRefresh, IconSparkles } from "@tabler/icons-react";
import { ambience, burst, haptic, sfx } from "@/lib/fx";
import { useInView } from "@/lib/hooks";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const CANDLES: [number, number][] = [
  [172, 199],
  [197, 190],
  [222, 186],
  [247, 190],
  [272, 199],
];
// Scroll progress at which each candle catches (the match arrives a little
// before and hovers while the wick takes).
const LIGHT_AT = CANDLES.map((_, i) => 0.17 + i * 0.15);
const ARRIVE_AT = LIGHT_AT.map((t) => t - 0.06);
const wickOf = (base: number) => base - 64;

const CANDLE_COLORS = ["#F6E7D3", "#E9C46A", "#F2C4D0", "#E9C46A", "#F6E7D3"];
const f = (n: number) => n.toFixed(2);

// ---- geometry (computed once, rounded so server and client match)

/** Side of a cylinder: left edge, front-bottom arc, right edge, front-top arc. */
const side = (cx: number, rx: number, ry: number, top: number, bot: number) =>
  `M${cx - rx} ${top}V${bot}A${rx} ${ry} 0 0 0 ${cx + rx} ${bot}V${top}A${rx} ${ry} 0 0 1 ${cx - rx} ${top}Z`;

/** Ganache poured over a tier top, with rounded drips down the front. */
function dripPath(cx: number, rx: number, ry: number, cy: number) {
  const drips = [
    [-0.86, 0.09, 16],
    [-0.62, 0.08, 34],
    [-0.4, 0.07, 20],
    [-0.18, 0.09, 44],
    [0.06, 0.07, 26],
    [0.27, 0.08, 38],
    [0.48, 0.07, 18],
    [0.68, 0.08, 30],
    [0.88, 0.07, 14],
  ];
  const pts: string[] = [];
  for (let x = cx - rx - 1; x <= cx + rx + 1; x += 1.5) {
    const t = Math.max(-1, Math.min(1, (x - cx) / (rx + 1)));
    const front = cy + ry * Math.sqrt(1 - t * t);
    let d = 4;
    for (const [c, w, len] of drips) {
      const u = (t - c) / w;
      if (Math.abs(u) < 1)
        d = Math.max(d, len * Math.pow(1 - u * u, 0.3) * Math.sqrt(1 - t * t));
    }
    pts.push(`${f(x)} ${f(front + d)}`);
  }
  return `M${cx - rx - 1} ${cy}L${pts.join("L")}A${rx + 1} ${ry} 0 0 0 ${cx - rx - 1} ${cy}Z`;
}

const arc = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  step: number,
) => {
  const out: [number, number][] = [];
  for (let x = from; x <= to; x += step) {
    const t = (x - cx) / rx;
    out.push([x, cy + ry * Math.sqrt(Math.max(0, 1 - t * t))]);
  }
  return out;
};

const BASE_ROSES = arc(220, 386, 150, 24, 78, 362, 25.8);
const TOP_ROSES = arc(220, 292, 122, 19, 104, 336, 23.2);
const PEARLS = arc(220, 292, 149, 24, 76, 364, 12);

function Rosette({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <ellipse
        cx={f(x)}
        cy={f(y)}
        rx={f(r)}
        ry={f(r * 0.86)}
        fill="url(#wc-rose)"
      />
      {Array.from({ length: 8 }, (_, k) => {
        const a = ((k * 45 + 15) * Math.PI) / 180;
        const b = a + 0.7;
        return (
          <path
            key={k}
            d={`M${f(x)} ${f(y - r * 0.1)}Q${f(x + Math.cos(b) * r * 0.75)} ${f(y + Math.sin(b) * r * 0.62)} ${f(x + Math.cos(a) * r * 0.95)} ${f(y + Math.sin(a) * r * 0.8)}`}
            stroke="#DCC3A4"
            strokeWidth="1.1"
            fill="none"
          />
        );
      })}
      <circle
        cx={f(x - r * 0.1)}
        cy={f(y - r * 0.2)}
        r={f(r * 0.22)}
        fill="#FFFDF8"
      />
    </g>
  );
}

function Strawberry({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d="M0 -13C9 -13 13 -6 11 1 9 8 3 12 0 14-3 12-9 8-11 1-13-6-9-13 0-13Z"
        fill="url(#wc-straw)"
      />
      <path
        d="M0 -8C5 -8 7 -3 6 1 4 6 1 8 0 9-1 8-4 6-6 1-7-3-5-8 0-8Z"
        fill="#F7B5B8"
      />
      <path d="M0 -6V7" stroke="#FCE0E0" strokeWidth="1.5" />
      {[
        [-7, -4],
        [7, -4],
        [-8, 3],
        [8, 3],
        [-4, 9],
        [4, 9],
      ].map(([a, b], i) => (
        <ellipse key={i} cx={a} cy={b} rx="0.8" ry="1.2" fill="#FBE7A1" />
      ))}
      <path d="M-6 -12Q0 -17 6 -12Q2 -14 0 -18Q-2 -14-6 -12Z" fill="#5E8A3A" />
    </g>
  );
}

function Raspberry({ x, y }: { x: number; y: number }) {
  const d = [
    [0, -5],
    [-4, -2],
    [4, -2],
    [-4, 3],
    [4, 3],
    [0, 0],
    [0, 6],
  ];
  return (
    <g>
      {d.map(([a, b], i) => (
        <circle key={i} cx={x + a} cy={y + b} r="3.4" fill="url(#wc-rasp)" />
      ))}
    </g>
  );
}

function Blueberry({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="5" fill="url(#wc-blue)" />
      <path
        d={`M${x - 1.6} ${y - 2.4}l1.6 1 1.6-1-0.6 1.8 1.2 1.2h-4.4l1.2-1.2Z`}
        fill="#1B2140"
      />
      <circle cx={x - 2} cy={y + 1} r="1" fill="#fff" opacity="0.35" />
    </g>
  );
}

function Candle({ x, base, i }: { x: number; base: number; i: number }) {
  const h = 58;
  const top = base - h;
  return (
    <g>
      <clipPath id={`wc-c${i}`}>
        <rect x={x - 3.5} y={top} width="7" height={h} rx="2" />
      </clipPath>
      <rect
        x={x - 3.5}
        y={top}
        width="7"
        height={h}
        rx="2"
        fill={CANDLE_COLORS[i]}
      />
      <g clipPath={`url(#wc-c${i})`}>
        {Array.from({ length: 9 }, (_, k) => (
          <path
            key={k}
            d={`M${x - 4} ${top + k * 8 + 6}l8 -5`}
            stroke={i % 2 ? "#FFF8EC" : "#D9A85A"}
            strokeWidth="2.2"
            opacity="0.85"
          />
        ))}
        <rect
          x={x - 3.5}
          y={top}
          width="2.5"
          height={h}
          fill="#fff"
          opacity="0.3"
        />
        <rect
          x={x + 1.5}
          y={top}
          width="2"
          height={h}
          fill="#000"
          opacity="0.12"
        />
      </g>
      <path
        d={`M${x - 3.5} ${top + 2}q0 6 2 6t1.5-4 2 7 1.5-9 1.5 2V${top + 1}Z`}
        fill={CANDLE_COLORS[i]}
      />
      <line
        x1={x}
        y1={top}
        x2={x}
        y2={top - 6}
        stroke="#2A1A10"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </g>
  );
}

/** A lit match that travels from wick to wick with the scroll. */
function Match({ progress }: { progress: MotionValue<number> }) {
  const input = [
    0,
    0.05,
    ...ARRIVE_AT.flatMap((a, i) => [a, LIGHT_AT[i]]),
    0.97,
  ];
  const xs = CANDLES.map(([x]) => x + 4);
  const ys = CANDLES.map(([, b]) => wickOf(b) - 10);
  const x = useTransform(progress, input, [
    350,
    330,
    ...xs.flatMap((v) => [v, v]),
    360,
  ]);
  const y = useTransform(progress, input, [
    60,
    90,
    ...ys.flatMap((v, i) => [v - (i ? 6 : 0), v]),
    70,
  ]);
  const opacity = useTransform(progress, [0, 0.04, 0.88, 0.96], [0, 1, 1, 0]);
  const flame = useTransform(progress, [0.03, 0.08], [0, 1]);
  return (
    <motion.g style={{ x, y, opacity }} pointerEvents="none">
      {/* stick, held from the lower right */}
      <path
        d="M2 4L52 66"
        stroke="#D9B58A"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M2 4L52 66"
        stroke="#B88C5E"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
        transform="translate(1.5 -1)"
      />
      <ellipse
        cx="0"
        cy="0"
        rx="5"
        ry="6.5"
        fill="#8E1B15"
        transform="rotate(-39)"
      />
      <ellipse
        cx="-1.5"
        cy="-2"
        rx="1.6"
        ry="2.4"
        fill="#fff"
        opacity="0.25"
        transform="rotate(-39)"
      />
      <motion.g style={{ scale: flame, originX: "0px", originY: "0px" }}>
        <circle cx="0" cy="-10" r="22" fill="url(#wc-halo)" />
        <motion.path
          d="M0 -28C4 -18 8 -10 6 -4C4 1 -4 1 -6 -4C-8 -10 -4 -18 0 -28Z"
          fill="url(#wc-flame)"
          animate={{
            scaleY: [1, 1.12, 0.94, 1.06, 1],
            rotate: [0, -4, 3, -2, 0],
          }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
          style={{ originX: "0px", originY: "0px" }}
        />
        <path d="M0 -15C2 -9 3 -5 0 -2C-3 -5 -2 -9 0 -15Z" fill="#FFFBEA" />
      </motion.g>
    </motion.g>
  );
}

/**
 * Celebration centrepiece: a birthday cake whose candles light one by one
 * when it scrolls into view. "Make a wish" blows them out (smoke wisps and a
 * sprinkle burst); they can be lit again.
 */
export default function WishCake({
  progress,
}: {
  /** 0→1 scroll progress from the pinned chapter; a match lights the
   * candles one by one along it. Without it they light on view. */
  progress?: MotionValue<number>;
}) {
  const [count, setCount] = useState(0);
  const [blown, setBlown] = useState(false);
  const lit = count >= CANDLES.length;

  const idle = useMotionValue(0);
  useMotionValueEvent(progress ?? idle, "change", (p) => {
    if (!progress) return;
    const n = LIGHT_AT.filter((t) => p >= t).length;
    if (n !== count) {
      if (n > count) sfx("strike");
      setCount(n);
    }
  });

  // The flames softly crackle while they burn and the cake is on screen.
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { rootMargin: "0px" });
  const flame = useRef<ReturnType<typeof ambience> | null>(null);
  const shown = blown ? 0 : Math.min(count, CANDLES.length);
  useEffect(() => {
    flame.current ??= ambience("flame");
    flame.current.set(seen ? shown / CANDLES.length : 0);
  }, [seen, shown]);
  useEffect(() => () => flame.current?.stop(), []);

  const blow = () => {
    setBlown(true);
    haptic([10, 40, 10]);
    sfx("blow");
    window.setTimeout(() => {
      burst({ x: 0.5, y: 0.45 }, 1.3);
      sfx("fanfare");
    }, 450);
  };

  return (
    <div ref={box} className="flex flex-col items-center">
      <motion.svg
        viewBox="0 0 440 470"
        role="img"
        aria-label={
          blown
            ? "A chocolate drip birthday cake with its candles blown out"
            : "A chocolate drip birthday cake with five lit candles"
        }
        className="w-[min(100%,28rem,calc(50svh*440/470))] overflow-visible"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-15% 0px" }}
        transition={{ duration: 1, ease: EASE }}
        onViewportEnter={() => {
          if (progress) return;
          CANDLES.forEach((_, i) =>
            window.setTimeout(() => setCount(i + 1), 500 + i * 450),
          );
        }}
      >
        <defs>
          <linearGradient id="wc-choc" x1="0" x2="1">
            <stop offset="0" stopColor="#1E0D06" />
            <stop offset="0.22" stopColor="#5C301C" />
            <stop offset="0.34" stopColor="#8A5236" />
            <stop offset="0.48" stopColor="#4A2414" />
            <stop offset="1" stopColor="#170903" />
          </linearGradient>
          <radialGradient id="wc-choctop" cx="0.4" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#6B3A22" />
            <stop offset="1" stopColor="#3A1C0E" />
          </radialGradient>
          <linearGradient id="wc-cream" x1="0" x2="1">
            <stop offset="0" stopColor="#CDB397" />
            <stop offset="0.3" stopColor="#FFF9F1" />
            <stop offset="0.6" stopColor="#F5E9DA" />
            <stop offset="1" stopColor="#BFA283" />
          </linearGradient>
          <radialGradient id="wc-creamtop" cx="0.45" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#FFFDF9" />
            <stop offset="1" stopColor="#EFE1CF" />
          </radialGradient>
          <linearGradient id="wc-gan" x1="0" x2="1">
            <stop offset="0" stopColor="#1A0804" />
            <stop offset="0.3" stopColor="#5A2E1A" />
            <stop offset="0.42" stopColor="#7A4528" />
            <stop offset="0.55" stopColor="#3A1A0E" />
            <stop offset="1" stopColor="#1A0804" />
          </linearGradient>
          <radialGradient id="wc-rose" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#FFFDF8" />
            <stop offset="1" stopColor="#E9D6BE" />
          </radialGradient>
          <radialGradient id="wc-straw" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#FF5A5F" />
            <stop offset="1" stopColor="#A3121C" />
          </radialGradient>
          <radialGradient id="wc-rasp" cx="0.35" cy="0.3" r="0.7">
            <stop offset="0" stopColor="#F06A8A" />
            <stop offset="1" stopColor="#A01842" />
          </radialGradient>
          <radialGradient id="wc-blue" cx="0.35" cy="0.3" r="0.7">
            <stop offset="0" stopColor="#6A7BB8" />
            <stop offset="1" stopColor="#222A55" />
          </radialGradient>
          <linearGradient id="wc-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFF1B8" />
            <stop offset="0.5" stopColor="#E0B04F" />
            <stop offset="1" stopColor="#9C6F22" />
          </linearGradient>
          <linearGradient id="wc-porc" x1="0" x2="1">
            <stop offset="0" stopColor="#BDB3A8" />
            <stop offset="0.35" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#A89D91" />
          </linearGradient>
          <radialGradient id="wc-glow">
            <stop offset="0" stopColor="#FFD27A" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFD27A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="wc-halo">
            <stop offset="0" stopColor="#FFC15A" stopOpacity="0.45" />
            <stop offset="1" stopColor="#FFC15A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="wc-flame" cx="0.5" cy="0.75" r="0.7">
            <stop offset="0" stopColor="#FFF6D0" />
            <stop offset="0.45" stopColor="#FFC24A" />
            <stop offset="1" stopColor="#FF7A1A" />
          </radialGradient>
        </defs>

        {/* warm candle light */}
        <motion.ellipse
          cx="220"
          cy="150"
          rx="190"
          ry="130"
          fill="url(#wc-glow)"
          animate={{ opacity: blown ? 0 : count / CANDLES.length }}
          transition={{ duration: 0.6 }}
        />

        {/* porcelain stand */}
        <ellipse cx="220" cy="458" rx="120" ry="9" fill="#000" opacity="0.35" />
        <path
          d="M168 452Q220 438 272 452Q272 460 220 462Q168 460 168 452Z"
          fill="url(#wc-porc)"
        />
        <path d="M206 404H234L230 446H210Z" fill="url(#wc-porc)" />
        <path
          d="M40 394A180 26 0 0 0 400 394V402A180 26 0 0 1 40 402Z"
          fill="url(#wc-porc)"
        />
        <ellipse cx="220" cy="394" rx="180" ry="26" fill="#FBF8F4" />
        <ellipse
          cx="220"
          cy="394"
          rx="180"
          ry="26"
          fill="none"
          stroke="#C9A26B"
          strokeWidth="1.5"
        />

        {/* bottom tier: glossy chocolate */}
        <path d={side(220, 150, 24, 292, 386)} fill="url(#wc-choc)" />
        <ellipse cx="220" cy="292" rx="150" ry="24" fill="url(#wc-choctop)" />
        <path
          d="M108 304V376"
          stroke="#fff"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.1"
        />
        {[
          [122, 330, 0],
          [286, 344, 40],
          [330, 318, -20],
          [176, 356, 70],
          [240, 322, 15],
        ].map(([x, y, r], i) => (
          <path
            key={i}
            d="M0 0l6-3 5 2 1 5-4 4-7-1-3-4Z"
            fill="url(#wc-gold)"
            transform={`translate(${x} ${y}) rotate(${r}) scale(0.55)`}
            opacity="0.9"
          />
        ))}
        {PEARLS.map(([x, y], i) => (
          <circle
            key={i}
            cx={f(x)}
            cy={f(y + 1)}
            r="2.6"
            fill="url(#wc-gold)"
          />
        ))}
        {BASE_ROSES.map(([x, y], i) => (
          <Rosette key={i} x={x} y={y - 3} r={12} />
        ))}

        {/* top tier: cream with a chocolate drip */}
        <path d={side(220, 88, 14, 196, 290)} fill="url(#wc-cream)" />
        <path d={dripPath(220, 88, 14, 196)} fill="url(#wc-gan)" />
        <ellipse cx="220" cy="196" rx="89" ry="14" fill="#2E140A" />
        <ellipse cx="206" cy="192" rx="46" ry="5" fill="#fff" opacity="0.12" />
        <path
          d="M160 214V280"
          stroke="#fff"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.25"
        />
        {TOP_ROSES.map(([x, y], i) => (
          <Rosette key={i} x={x} y={y - 2} r={9} />
        ))}

        {/* warm light on the top */}
        <motion.ellipse
          cx="220"
          cy="194"
          rx="80"
          ry="12"
          fill="#FFB547"
          animate={{ opacity: blown ? 0 : (0.2 * count) / CANDLES.length }}
          transition={{ duration: 0.6 }}
        />

        {/* chocolate shards at the back */}
        <path d="M184 186L196 146 206 186Z" fill="#3A1A0E" />
        <path d="M196 146 206 186 201 186Z" fill="#6B3A22" />
        <path d="M238 186L252 152 260 188Z" fill="#2A120A" />
        <path d="M252 152 260 188 255 188Z" fill="#5A2E1A" />

        {CANDLES.map(([x, base], i) => (
          <Candle key={x} x={x} base={base} i={i} />
        ))}

        {/* fruit */}
        <g transform="translate(220 204) scale(1.22) translate(-220 -204)">
          <path d="M190 206q-10-8-4-14 6 2 4 14Z" fill="#6E9B45" />
          <path d="M190 206q12-6 8-14-6 1-8 14Z" fill="#88B85A" />
          <Strawberry x={204} y={200} rot={-18} />
          <Raspberry x={178} y={204} />
          <Raspberry x={262} y={204} />
          <Strawberry x={240} y={202} rot={16} />
          <Blueberry x={222} y={208} />
          <Blueberry x={160} y={200} />
          <Blueberry x={282} y={199} />
        </g>

        {/* flames */}
        {CANDLES.map(([x, base], i) => {
          const wick = wickOf(base);
          const on = i < count;
          return (
            <g key={x}>
              {/* ignition flash as the wick catches */}
              <AnimatePresence>
                {on && !blown && (
                  <motion.circle
                    cx={x}
                    cy={wick - 8}
                    r="16"
                    fill="url(#wc-halo)"
                    initial={{ opacity: 0.95, scale: 0.4 }}
                    animate={{ opacity: 0, scale: 2.6 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    style={{ originX: `${x}px`, originY: `${wick - 8}px` }}
                  />
                )}
              </AnimatePresence>
              <motion.g
                style={{ originX: `${x}px`, originY: `${wick + 2}px` }}
                initial={{ scale: 0, opacity: 0 }}
                animate={
                  on && !blown
                    ? {
                        scale: [1, 1.1, 0.95, 1.06, 1],
                        opacity: 1,
                        rotate: [0, -3, 2, -1, 0],
                      }
                    : blown
                      ? {
                          rotate: [0, 35, 55],
                          scale: [1, 0.7, 0],
                          opacity: [1, 1, 0],
                        }
                      : { scale: 0, opacity: 0 }
                }
                transition={
                  on && !blown
                    ? {
                        scale: {
                          duration: 1.2 + i * 0.13,
                          repeat: Infinity,
                          ease: "easeInOut",
                        },
                        rotate: {
                          duration: 1.5 + i * 0.1,
                          repeat: Infinity,
                          ease: "easeInOut",
                        },
                        opacity: { duration: 0.25 },
                      }
                    : { duration: 0.4, delay: i * 0.06, ease: "easeOut" }
                }
              >
                <circle cx={x} cy={wick - 12} r="20" fill="url(#wc-halo)" />
                <path
                  d={`M${x} ${wick - 30}C${x + 4} ${wick - 18} ${x + 8} ${wick - 8} ${x + 6} ${wick - 2}C${x + 4} ${wick + 3} ${x - 4} ${wick + 3} ${x - 6} ${wick - 2}C${x - 8} ${wick - 8} ${x - 4} ${wick - 18} ${x} ${wick - 30}Z`}
                  fill="url(#wc-flame)"
                />
                <path
                  d={`M${x} ${wick - 16}C${x + 2.5} ${wick - 9} ${x + 3} ${wick - 4} ${x} ${wick - 1}C${x - 3} ${wick - 4} ${x - 2.5} ${wick - 9} ${x} ${wick - 16}Z`}
                  fill="#FFFBEA"
                />
                <ellipse
                  cx={x}
                  cy={wick}
                  rx="2.4"
                  ry="2"
                  fill="#5B8BD9"
                  opacity="0.8"
                />
              </motion.g>
              <AnimatePresence>
                {blown && (
                  <motion.path
                    d={`M${x} ${wick - 2}q-8 -14 0 -26 q8 -12 0 -26 q-6 -10 2 -20`}
                    stroke="#CFC4B8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                    initial={{ pathLength: 0, opacity: 0.8, y: 0 }}
                    animate={{ pathLength: 1, opacity: 0, y: -36 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 2.4,
                      delay: 0.25 + i * 0.06,
                      ease: "easeOut",
                    }}
                  />
                )}
              </AnimatePresence>
            </g>
          );
        })}
        {progress && <Match progress={progress} />}
      </motion.svg>

      {/* lighting progress, then the wish button */}
      <div className="mt-2 flex h-6 items-center gap-2" aria-hidden={lit}>
        {!lit && !blown && (
          <>
            <span className="flex gap-1.5">
              {CANDLES.map((_, i) => (
                <span
                  key={i}
                  className={`size-2 rounded-full transition-colors duration-300 ${
                    i < count
                      ? "bg-caramel-300 shadow-[0_0_10px_rgba(255,190,90,0.9)]"
                      : "bg-cream-50/15"
                  }`}
                />
              ))}
            </span>
            <span className="text-xs tabular-nums text-cream-50/55">
              {count === 0
                ? "Scroll to light the candles"
                : `Lighting candle ${Math.min(count + 1, CANDLES.length)} of ${CANDLES.length}`}
            </span>
          </>
        )}
      </div>

      <div className="mt-3 flex h-14 items-center">
        <AnimatePresence mode="wait">
          {!blown ? (
            <motion.button
              key="wish"
              type="button"
              onClick={blow}
              disabled={!lit}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: lit ? 1 : 0, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="btn bg-caramel-400 px-8 py-4 text-base text-cocoa-950 hover:bg-cherry-500 hover:text-cream-50"
            >
              <IconSparkles size={18} /> Make a wish &amp; blow
            </motion.button>
          ) : (
            <motion.div
              key="made"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-4"
            >
              <p className="font-display text-2xl">
                Wish made. We&apos;ll bake the rest.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBlown(false);
                  sfx("strike");
                }}
                aria-label="Light the candles again"
                className="grid size-10 place-items-center rounded-full border border-cream-50/20 hover:bg-cream-50 hover:text-cocoa-950"
              >
                <IconRefresh size={18} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

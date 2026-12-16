"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";

type P = { className?: string };

// ------------------------------------------------------------ ingredients

export const Flour = ({ className }: P) => (
  <svg viewBox="0 0 120 140" className={className} aria-hidden>
    <path d="M22 30c-4 30-6 70 0 100h76c6-30 4-70 0-100Z" fill="#F3E0C7" />
    <path d="M22 30c10-10 66-10 76 0-6 6-70 6-76 0Z" fill="#E2BD94" />
    <path
      d="M30 24c8-14 52-14 60 0"
      stroke="#C08552"
      strokeWidth="4"
      fill="none"
      strokeLinecap="round"
    />
    <rect x="34" y="62" width="52" height="34" rx="6" fill="#FFF8F0" />
    <text
      x="60"
      y="84"
      textAnchor="middle"
      fontSize="13"
      fontWeight="700"
      fill="#603F26"
      fontFamily="serif"
    >
      FLOUR
    </text>
    <path
      d="M60 104c-4 6 4 10 0 16M50 106c-3 5 3 8 0 12M70 106c3 5-3 8 0 12"
      stroke="#C08552"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

export const Egg = ({ className }: P) => (
  <svg viewBox="0 0 100 120" className={className} aria-hidden>
    <ellipse cx="50" cy="66" rx="36" ry="46" fill="#FBEEDD" />
    <ellipse cx="38" cy="48" rx="10" ry="16" fill="#fff" opacity="0.7" />
    <path
      d="M18 70c20 8 44 8 64 0"
      stroke="#E2BD94"
      strokeWidth="2"
      fill="none"
      opacity="0.6"
    />
  </svg>
);

export const Butter = ({ className }: P) => (
  <svg viewBox="0 0 140 100" className={className} aria-hidden>
    <path d="M10 40 60 20l70 20-50 22Z" fill="#FCE59A" />
    <path d="M10 40v30l70 20V62Z" fill="#F5D76E" />
    <path d="M80 62v28l50-22V40Z" fill="#E9C350" />
    <path
      d="M28 44 70 30"
      stroke="#fff"
      strokeWidth="4"
      opacity="0.5"
      strokeLinecap="round"
    />
  </svg>
);

export const Sugar = ({ className }: P) => (
  <svg viewBox="0 0 120 110" className={className} aria-hidden>
    {[
      [20, 50],
      [60, 50],
      [40, 18],
    ].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <path d="M0 12 20 0l20 12-20 12Z" fill="#FFFFFF" />
        <path d="M0 12v26l20 12V24Z" fill="#F3E0C7" />
        <path d="M20 24v26l20-12V12Z" fill="#E2BD94" />
      </g>
    ))}
  </svg>
);

export const Cocoa = ({ className }: P) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden>
    <ellipse
      cx="60"
      cy="60"
      rx="30"
      ry="50"
      fill="#7A5236"
      transform="rotate(-30 60 60)"
    />
    <path
      d="M38 22c10 30 14 56 6 84M60 12c8 32 8 64 0 96M82 18c-2 32-10 60-24 82"
      stroke="#3A2418"
      strokeWidth="3"
      fill="none"
      transform="rotate(-30 60 60)"
      opacity="0.6"
    />
    <ellipse
      cx="48"
      cy="40"
      rx="8"
      ry="16"
      fill="#fff"
      opacity="0.15"
      transform="rotate(-30 60 60)"
    />
  </svg>
);

export const Cherry = ({ className }: P) => (
  <svg viewBox="0 0 100 110" className={className} aria-hidden>
    <path
      d="M36 70C40 40 56 22 76 10M70 66c0-20 2-40 6-56"
      stroke="#4B5A2A"
      strokeWidth="3.5"
      fill="none"
      strokeLinecap="round"
    />
    <path d="M76 10c10-4 20 0 22 8-10 4-18 0-22-8Z" fill="#7E9A5B" />
    <circle cx="34" cy="80" r="20" fill="#B3261E" />
    <circle cx="70" cy="76" r="18" fill="#8E1B15" />
    <circle cx="27" cy="72" r="5" fill="#fff" opacity="0.5" />
    <circle cx="64" cy="69" r="4" fill="#fff" opacity="0.45" />
  </svg>
);

export const Bowl = ({ className }: P) => (
  <svg viewBox="0 0 320 180" className={className} aria-hidden>
    <ellipse cx="160" cy="40" rx="150" ry="30" fill="#3A2418" />
    <ellipse cx="160" cy="44" rx="138" ry="24" fill="#E2BD94" />
    <path d="M30 52c18 34 60 44 130 44s112-10 130-44" fill="#E2BD94" />
    <path
      d="M10 40c0 70 64 120 150 120s150-50 150-120c-10 18-60 34-150 34S20 58 10 40Z"
      fill="#FFF8F0"
    />
    <path
      d="M10 40c0 70 64 120 150 120s150-50 150-120c-10 18-60 34-150 34S20 58 10 40Z"
      fill="url(#bowlShade)"
    />
    <path
      d="M40 80c30 40 80 52 120 52"
      stroke="#fff"
      strokeWidth="8"
      opacity="0.5"
      strokeLinecap="round"
      fill="none"
    />
    <defs>
      <linearGradient id="bowlShade" x1="0" x2="1">
        <stop offset="0" stopColor="#603F26" stopOpacity="0.25" />
        <stop offset="0.5" stopColor="#603F26" stopOpacity="0" />
        <stop offset="1" stopColor="#603F26" stopOpacity="0.35" />
      </linearGradient>
    </defs>
  </svg>
);

// ------------------------------------------------------------ line art (draws on scroll)

const draw = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (i: number) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.6, ease: "easeInOut", delay: i * 0.15 },
      opacity: { duration: 0.2, delay: i * 0.15 },
    },
  }),
};

function LineArt({
  paths,
  viewBox,
  className,
}: {
  paths: string[];
  viewBox: string;
  className?: string;
}) {
  return (
    <motion.svg
      viewBox={viewBox}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10% 0px" }}
      aria-hidden
    >
      {paths.map((d, i) => (
        <motion.path key={i} d={d} variants={draw} custom={i} />
      ))}
    </motion.svg>
  );
}

export const WhiskArt = ({ className }: P) => (
  <LineArt
    className={className}
    viewBox="0 0 80 200"
    paths={[
      "M40 196V120",
      "M34 120h12v-8H34Z",
      "M40 112C14 100 8 40 22 16c6-10 30-10 36 0 14 24 8 84-18 96",
      "M40 112C26 96 24 40 32 10M40 112c14-16 16-72 8-102",
      "M40 112V6",
    ]}
  />
);

export const WheatArt = ({ className }: P) => (
  <LineArt
    className={className}
    viewBox="0 0 80 200"
    paths={[
      "M40 198C40 140 42 80 40 20",
      ...[0, 1, 2, 3, 4].flatMap((i) => {
        const y = 40 + i * 24;
        return [
          `M40 ${y + 10}c-16-4-22-16-20-28 12 2 20 12 20 28Z`,
          `M40 ${y + 10}c16-4 22-16 20-28-12 2-20 12-20 28Z`,
        ];
      }),
      "M40 30c-4-10-2-20 0-26 2 6 4 16 0 26Z",
    ]}
  />
);

export const RollingPinArt = ({ className }: P) => (
  <LineArt
    className={className}
    viewBox="0 0 240 60"
    paths={[
      "M50 14h140v32H50Z",
      "M50 30H14M190 30h36",
      "M8 24h12v12H8ZM220 24h12v12h-12Z",
      "M70 22h80",
    ]}
  />
);

/** Piped-frosting squiggle used as a headline underline. */
export const PipingLine = ({ className }: P) => (
  <LineArt
    className={className}
    viewBox="0 0 400 30"
    paths={[
      "M4 18c16-16 24 12 40 0s24-12 40 0 24 12 40 0 24-12 40 0 24 12 40 0 24-12 40 0 24 12 40 0 24-12 40 0 24 12 40 0",
    ]}
  />
);

// ------------------------------------------------------------ flour particles

/** Soft drifting flour dust on a canvas. Pauses off-screen; off with reduced motion. */
export function FlourDust({
  className,
  density = 60,
}: P & { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (
      !canvas ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio, 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const n = Math.round(density * Math.min(1, w / 1200 + 0.4));
    const ps = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.4,
      vx: Math.random() * 0.25 + 0.05,
      vy: Math.random() * 0.2 - 0.05,
      a: Math.random() * 0.5 + 0.15,
      p: Math.random() * Math.PI * 2,
    }));
    let raf = 0;
    let running = false;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.p += 0.01;
        p.x += p.vx + Math.sin(p.p) * 0.15;
        p.y += p.vy + Math.cos(p.p * 0.7) * 0.1;
        if (p.x > w + 5) p.x = -5;
        if (p.y > h + 5) p.y = -5;
        if (p.y < -5) p.y = h + 5;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,248,240,${p.a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        raf = requestAnimationFrame(tick);
      } else if (!e.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(canvas);
    window.addEventListener("resize", resize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [density]);
  return <canvas ref={ref} aria-hidden className={className} />;
}

"use client";

import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
  type Transition,
} from "framer-motion";
import { useId } from "react";

/**
 * The Namsewal greeting: two hands joined palm to palm, fingertips meeting,
 * thumbs resting in front, forearms opening into a soft V.
 *
 * Drawn on a 64×64 grid as the right hand; the left hand is its mirror.
 * Each hand pivots at its wrist, so the hands can part and come together.
 * Shading is done with transparent black/white overlays, so any skin tone
 * passed as `fill` keeps its depth.
 */

const mirror = (d: string) =>
  d.replace(
    /(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g,
    (_m, x: string, y: string) => `${+(64 - Number(x)).toFixed(2)} ${y}`,
  );

const HAND =
  "M32 3C34 3.4 35.4 5.2 36 7.8L38.2 16.2C38.7 18.2 39.6 20 40.6 22C42.4 25.4 43.6 29.4 43.6 33.4C43.6 37.8 42.2 41.6 39.8 44.6L38.6 49L32 49Z";
const THUMB =
  "M40.2 42.4C39.8 38.4 38.4 35.2 36.7 32.8L36.5 26C36.6 24.4 36 23.2 34.8 23C33.6 22.8 32.6 23.8 32.6 25.6L32.6 33";
const NAIL = "M33.5 24.9Q34.9 24.2 35.8 25.4";
const FINGERS = "M34.6 8.8Q36.4 12.4 37.1 16.8M37.3 19.2Q39.4 22.2 40.4 26";
const SLEEVE =
  "M32.8 48L38.9 47.2C40.8 50.8 43 55 45.4 59.6L37.2 61.4C36 57 34.6 52.4 32.8 48Z";
const CUFF = "M33.6 50.6L40.1 49.6";
const SEAM = "M32 4.5V24";
const RAYS = [-62, -38, -14, 14, 38, 62].map((deg) => {
  const r = (deg * Math.PI) / 180;
  const [x1, y1] = [32 + Math.sin(r) * 15, 22 - Math.cos(r) * 15];
  const [x2, y2] = [32 + Math.sin(r) * 21, 22 - Math.cos(r) * 21];
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`;
});

const SHAPES = {
  right: {
    hand: HAND,
    thumb: THUMB,
    nail: NAIL,
    fingers: FINGERS,
    sleeve: SLEEVE,
    cuff: CUFF,
  },
  left: {
    hand: mirror(HAND),
    thumb: mirror(THUMB),
    nail: mirror(NAIL),
    fingers: mirror(FINGERS),
    sleeve: mirror(SLEEVE),
    cuff: mirror(CUFF),
  },
};

const APART = 3; // how far each hand moves out
const TILT = 9; // degrees each hand opens at the wrist
const SPRING: Transition = { type: "spring", stiffness: 220, damping: 20 };
const LOOP: Transition = {
  duration: 3.8,
  times: [0, 0.18, 0.86, 1],
  ease: "easeInOut",
  repeat: Infinity,
};

type Props = {
  /** Hands pressed together (true) or held apart (false). */
  joined?: boolean;
  /** Repeat: apart → join → hold → part. Overrides `joined`. */
  loop?: boolean;
  /** 0 = apart, 1 = joined, followed continuously (e.g. a press-and-hold). */
  progress?: MotionValue<number>;
  /** A soft halo of light that blooms when the hands meet. */
  glow?: boolean;
  /** Skin tone. */
  fill?: string;
  /** Line colour. */
  line?: string;
  /** Sleeve colour. */
  sleeve?: string;
  className?: string;
  title?: string;
};

function Hand({
  side,
  ids,
  fill,
  line,
  sleeve,
  joined,
  loop,
  progress,
}: {
  side: -1 | 1;
  ids: { shade: string; hi: string };
  fill: string;
  line: string;
  sleeve: string;
  joined: boolean;
  loop: boolean;
  progress: MotionValue<number> | null;
}) {
  const p = side < 0 ? SHAPES.left : SHAPES.right;
  const fallback = useMotionValue(1);
  const src = progress ?? fallback;
  const x = useTransform(src, [0, 1], [side * APART, 0]);
  const rotate = useTransform(src, [0, 1], [side * TILT, 0]);
  const apart = { x: side * APART, rotate: side * TILT };

  return (
    <motion.g
      style={{
        transformBox: "fill-box",
        transformOrigin: side < 0 ? "70% 100%" : "30% 100%",
        ...(progress ? { x, rotate } : {}),
      }}
      initial={false}
      animate={
        progress
          ? undefined
          : loop
            ? {
                x: [apart.x, 0, 0, apart.x],
                rotate: [apart.rotate, 0, 0, apart.rotate],
              }
            : joined
              ? { x: 0, rotate: 0 }
              : apart
      }
      transition={loop ? LOOP : SPRING}
    >
      <path
        d={p.sleeve}
        fill={sleeve}
        stroke={line}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      <path
        d={p.cuff}
        stroke={line}
        strokeOpacity={0.45}
        strokeWidth={0.9}
        strokeLinecap="round"
      />
      <path d={p.hand} fill={fill} />
      <path d={p.hand} fill={`url(#${ids.shade})`} />
      <path d={p.hand} fill={`url(#${ids.hi})`} />
      <path
        d={p.hand}
        fill="none"
        stroke={line}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
      <path
        d={p.fingers}
        fill="none"
        stroke={line}
        strokeOpacity={0.4}
        strokeWidth={0.8}
        strokeLinecap="round"
      />
      {/* thumb: a soft contact shadow, then its edge */}
      <path
        d={p.thumb}
        fill="none"
        stroke="#000"
        strokeOpacity={0.14}
        strokeWidth={2.6}
        strokeLinecap="round"
        transform={`translate(${side * 0.7} 0.6)`}
      />
      <path
        d={p.thumb}
        fill="none"
        stroke={line}
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={p.nail}
        fill="none"
        stroke={line}
        strokeOpacity={0.5}
        strokeWidth={0.7}
        strokeLinecap="round"
      />
    </motion.g>
  );
}

export default function JoinedHands({
  joined = true,
  loop = false,
  progress,
  glow = false,
  fill = "#F2D3AE",
  line = "#2A140B",
  sleeve = "#D4A373",
  className,
  title,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const ids = { shade: `jh-s-${uid}`, hi: `jh-h-${uid}` };
  const fallback = useMotionValue(joined ? 1 : 0);
  const seam = useTransform(progress ?? fallback, [0.85, 1], [0, 0.6]);
  const shown = loop || joined;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      overflow="visible"
    >
      <defs>
        {/* darker toward each hand's outer edge */}
        <linearGradient
          id={ids.shade}
          x1="32"
          x2="44"
          y1="0"
          y2="0"
          gradientUnits="userSpaceOnUse"
          spreadMethod="reflect"
        >
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        {/* light falling on the fingertips */}
        <linearGradient
          id={ids.hi}
          x1="0"
          x2="0"
          y1="4"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {glow && (
        <motion.g
          initial={false}
          animate={
            loop
              ? { opacity: [0, 0, 1, 0], scale: [0.8, 0.8, 1, 1.1] }
              : shown
                ? { opacity: [0, 1, 0.55], scale: [0.7, 1.08, 1] }
                : { opacity: 0, scale: 0.7 }
          }
          transition={
            loop
              ? { ...LOOP, times: [0, 0.16, 0.3, 0.86] }
              : { duration: 0.9, ease: "easeOut" }
          }
          style={{ transformOrigin: "32px 22px" }}
          stroke="#E2BD94"
          strokeWidth={1.3}
          strokeLinecap="round"
        >
          {RAYS.map((d) => (
            <path key={d} d={d} />
          ))}
        </motion.g>
      )}

      <Hand
        side={-1}
        ids={ids}
        fill={fill}
        line={line}
        sleeve={sleeve}
        joined={joined}
        loop={loop}
        progress={progress ?? null}
      />
      <Hand
        side={1}
        ids={ids}
        fill={fill}
        line={line}
        sleeve={sleeve}
        joined={joined}
        loop={loop}
        progress={progress ?? null}
      />

      <motion.path
        d={SEAM}
        fill="none"
        stroke={line}
        strokeWidth={0.9}
        strokeLinecap="round"
        initial={false}
        style={progress ? { opacity: seam } : undefined}
        animate={
          progress
            ? undefined
            : loop
              ? { opacity: [0, 0.6, 0.6, 0] }
              : { opacity: joined ? 0.6 : 0 }
        }
        transition={
          loop
            ? { ...LOOP, times: [0.12, 0.18, 0.86, 0.9] }
            : { duration: 0.25 }
        }
      />
    </svg>
  );
}

/** Tabler-compatible icon (size/stroke props, currentColor) for medals. */
export function JoinedHandsIcon({
  size = 24,
  className,
}: {
  size?: number;
  stroke?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      aria-hidden
    >
      {[SHAPES.left, SHAPES.right].map((p, i) => (
        <g
          key={i}
          stroke="currentColor"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        >
          <path
            d={p.sleeve}
            fill="currentColor"
            fillOpacity={0.35}
            strokeWidth={2.4}
          />
          <path
            d={p.hand}
            fill="currentColor"
            fillOpacity={0.15}
            strokeWidth={2.6}
          />
          <path d={p.thumb} strokeWidth={2.2} />
        </g>
      ))}
      <path
        d={SEAM}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

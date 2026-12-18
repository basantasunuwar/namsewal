"use client";

import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
  type Transition,
} from "framer-motion";
import { useEffect, useId, useRef } from "react";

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

// Right hand, seen from the front: the index finger runs up the centre with
// the middle fingertip just peeking above it; the thumb rests beside the
// centre seam below it, nail facing out; the palm heel rounds into the wrist.
const HAND =
  "M32 1.8C33.6 1.8 34.9 3 35.4 4.8C36.9 7 37.7 10.6 38.1 14.6C38.5 18.6 39.2 22.4 40.3 26.2C41.6 30.6 42.4 35 41.9 39.2C41.5 42.4 40 45.2 39.2 48.6L32 48.6Z";
const INDEX =
  "M32 4.7C33.7 4.1 35.6 4.9 36.1 7C36.8 10.4 37.1 14.8 37.3 18.8C37.4 21 37.1 23 36.5 24.8L32 25.6Z";
const INDEX_EDGE =
  "M32 4.7C33.7 4.1 35.6 4.9 36.1 7C36.8 10.4 37.1 14.8 37.3 18.8C37.4 21 37.1 23 36.5 24.8";
const CREASES =
  "M32.6 11.1Q34.4 11.6 36.2 11.2M32.7 17.3Q34.7 17.9 36.6 17.4M33.2 6.2Q34.4 5.7 35.4 6.4";
const THUMB =
  "M32 25.6C32.3 24.1 34.9 23.8 35.5 25.6C36 28.5 36.1 31.8 36.7 35C37.3 38 38.6 40.6 40.4 42.6C39.4 44.4 39 46.4 39 48.6L32 48.6Z";
const THUMB_EDGE =
  "M32 25.6C32.3 24.1 34.9 23.8 35.5 25.6C36 28.5 36.1 31.8 36.7 35C37.3 38 38.6 40.6 40.4 42.6";
const NAIL =
  "M32.7 26.2C32.9 25 34.7 24.9 35 26.1L35 28.4C34.4 29 33.1 29 32.8 28.4Z";
const THUMB_CREASE = "M32.5 32.2Q34.3 32.7 36 32.1";
const PALM = "M38.2 30Q39.6 34 39.4 38";
const SLEEVE =
  "M32.8 48L38.9 47.2C40.8 50.8 43 55 45.4 59.6L37.2 61.4C36 57 34.6 52.4 32.8 48Z";
const CUFF = "M33.6 50.6L40.1 49.6";
const FOLD = "M36.2 52.4Q38.6 55.6 40 59.8";
const SEAM = "M32 2.6V47";
const RAYS = [-62, -38, -14, 14, 38, 62].map((deg) => {
  const r = (deg * Math.PI) / 180;
  const [x1, y1] = [32 + Math.sin(r) * 15, 22 - Math.cos(r) * 15];
  const [x2, y2] = [32 + Math.sin(r) * 21, 22 - Math.cos(r) * 21];
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`;
});

const RIGHT = {
  hand: HAND,
  index: INDEX,
  indexEdge: INDEX_EDGE,
  creases: CREASES,
  thumb: THUMB,
  thumbEdge: THUMB_EDGE,
  nail: NAIL,
  thumbCrease: THUMB_CREASE,
  palm: PALM,
  sleeve: SLEEVE,
  cuff: CUFF,
  fold: FOLD,
};
const SHAPES = {
  right: RIGHT,
  left: Object.fromEntries(
    Object.entries(RIGHT).map(([k, d]) => [k, mirror(d)]),
  ) as typeof RIGHT,
};

const APART = 3; // how far each hand moves out
const TILT = 9; // degrees each hand opens at the wrist
/** One repeat of the `loop` greeting: join quickly, press, hold, open briefly. */
export const JOIN_LOOP_S = 3.6;
const LOOP: Transition = {
  duration: JOIN_LOOP_S,
  times: [0, 0.2, 0.84, 1],
  ease: ["easeOut", "linear", "easeInOut"],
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
  const ref = useRef<SVGGElement>(null);
  // 0 = apart, 1 = joined. Driven by `progress`, the loop or `joined`.
  const own = useMotionValue(joined && !loop ? 1 : 0);
  const src = progress ?? own;

  useEffect(() => {
    if (progress) return;
    const c = loop
      ? animate(own, [0, 1, 1, 0], {
          duration: JOIN_LOOP_S,
          times: [0, 0.2, 0.84, 1],
          ease: ["easeOut", "linear", "easeInOut"],
          repeat: Infinity,
        })
      : animate(own, joined ? 1 : 0, {
          type: "spring",
          stiffness: 220,
          damping: 20,
        });
    return () => c.stop();
  }, [progress, loop, joined, own]);

  // Written straight to the transform attribute with an explicit wrist pivot
  // (framer's SVG transform-origin handling swung the two hands unevenly).
  const transformAt = (v: number) => {
    const k = 1 - v;
    return `translate(${(side * APART * k).toFixed(3)} 0) rotate(${(side * TILT * k).toFixed(3)} ${side < 0 ? 28 : 36} 61)`;
  };
  useEffect(() => {
    const g = ref.current;
    if (!g) return;
    const apply = (v: number) => g.setAttribute("transform", transformAt(v));
    apply(src.get());
    return src.on("change", apply);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, side]);

  return (
    <g ref={ref} transform={transformAt(src.get())}>
      <path
        d={p.sleeve}
        fill={sleeve}
        stroke={line}
        strokeWidth={0.7}
        strokeLinejoin="round"
      />
      <path d={p.sleeve} fill={`url(#${ids.shade})`} />
      <path
        d={p.fold}
        stroke="#000"
        strokeOpacity={0.18}
        strokeWidth={0.7}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={p.cuff}
        stroke={line}
        strokeOpacity={0.45}
        strokeWidth={0.8}
        strokeLinecap="round"
      />

      {/* palm + the fingers behind (a little darker, they sit further back) */}
      <path d={p.hand} fill={fill} />
      <path d={p.hand} fill={`url(#${ids.shade})`} />
      <path d={p.hand} fill="#7A3A1C" fillOpacity={0.14} />
      <path
        d={p.palm}
        fill="none"
        stroke={line}
        strokeOpacity={0.25}
        strokeWidth={0.5}
        strokeLinecap="round"
      />

      {/* index finger in front */}
      <path d={p.index} fill={fill} />
      <path d={p.index} fill={`url(#${ids.hi})`} />
      <path
        d={p.creases}
        fill="none"
        stroke={line}
        strokeOpacity={0.32}
        strokeWidth={0.45}
        strokeLinecap="round"
      />

      <path
        d={p.hand}
        fill="none"
        stroke={line}
        strokeOpacity={0.8}
        strokeWidth={0.65}
        strokeLinejoin="round"
      />
      <path
        d={p.indexEdge}
        fill="none"
        stroke={line}
        strokeOpacity={0.65}
        strokeWidth={0.55}
        strokeLinecap="round"
      />

      {/* thumb resting in front: contact shadow, skin, edge, nail */}
      <path
        d={p.thumbEdge}
        fill="none"
        stroke="#000"
        strokeOpacity={0.18}
        strokeWidth={1.6}
        transform={`translate(${side * 0.6} 0.5)`}
      />
      <path d={p.thumb} fill={fill} />
      <path d={p.thumb} fill={`url(#${ids.hi})`} opacity={0.6} />
      <path
        d={p.thumbEdge}
        fill="none"
        stroke={line}
        strokeOpacity={0.75}
        strokeWidth={0.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={p.nail}
        fill="#fff"
        fillOpacity={0.45}
        stroke={line}
        strokeOpacity={0.45}
        strokeWidth={0.4}
      />
      <path
        d={p.thumbCrease}
        fill="none"
        stroke={line}
        strokeOpacity={0.32}
        strokeWidth={0.45}
        strokeLinecap="round"
      />
    </g>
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
          <stop offset="0" stopColor="#5A2A12" stopOpacity="0" />
          <stop offset="1" stopColor="#5A2A12" stopOpacity="0.3" />
        </linearGradient>
        {/* light falling on the fingertips */}
        <linearGradient
          id={ids.hi}
          x1="0"
          x2="0"
          y1="4"
          y2="30"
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
              ? { opacity: [0, 0, 1, 0], scale: [0.7, 0.7, 1.08, 1.15] }
              : shown
                ? { opacity: [0, 1, 0.55], scale: [0.7, 1.08, 1] }
                : { opacity: 0, scale: 0.7 }
          }
          transition={
            loop
              ? { ...LOOP, times: [0, 0.18, 0.3, 0.72], ease: "easeOut" }
              : { duration: 0.9, ease: "easeOut" }
          }
          style={{ originX: 0.5, originY: 1 }}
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
            ? { ...LOOP, times: [0.15, 0.2, 0.84, 0.88], ease: "linear" }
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

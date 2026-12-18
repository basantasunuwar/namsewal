"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId } from "react";
import {
  FILLINGS,
  SPONGES,
  type FillingId,
  type SpongeId,
} from "@/data/builder";

/** The showcase cake's look (a subset of the Studio's choices). */
export type PromoLook = {
  sponge: SpongeId;
  filling: FillingId;
  frosting: string;
  toppings: PromoTopping[];
};
export type PromoTopping =
  | "cherries"
  | "macarons"
  | "fruits"
  | "candles"
  | "sprinkles"
  | "shavings";

// ---------------------------------------------------------------- colour

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** Mix toward white (amt > 0) or black (amt < 0). */
const shade = (h: string, amt: number) => {
  const t = amt > 0 ? 255 : 0;
  const a = Math.abs(amt);
  return (
    "#" +
    hex(h)
      .map((c) =>
        Math.round(c + (t - c) * a)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};
const light = (h: string) => {
  const [r, g, b] = hex(h);
  return 0.299 * r + 0.587 * g + 0.114 * b > 120;
};

// ---------------------------------------------------------------- geometry

const CX = 200;
const TOP = 150; // y of the top surface
const BOT = 286; // y of the bottom edge
const RX = 112;
const RY = 26;
const f2 = (n: number) => n.toFixed(2);
/** y on the front edge of an ellipse at x. */
const arcY = (x: number, y0 = TOP, rx = RX, ry = RY) =>
  y0 + ry * Math.sqrt(Math.max(0, 1 - ((x - CX) / rx) ** 2));

/** Ganache drips over the front edge: band along the rim + rounded drips. */
const DRIPS = [
  [96, 22],
  [116, 46],
  [136, 30],
  [156, 62],
  [176, 34],
  [198, 50],
  [220, 74],
  [242, 32],
  [262, 56],
  [282, 28],
  [300, 40],
] as const;
const dripPath = (() => {
  const band = 7;
  const h = 6.5;
  const pts: string[] = [];
  const x0 = CX - RX;
  pts.push(`M${f2(x0)} ${f2(TOP)}`);
  let x = x0;
  for (const [c, len] of DRIPS) {
    for (; x < c - h; x += 4) pts.push(`L${f2(x)} ${f2(arcY(x) + band)}`);
    const yb = arcY(c) + band;
    pts.push(
      `Q${f2(c - h)} ${f2(yb)} ${f2(c - h)} ${f2(yb + 6)}`,
      `L${f2(c - h)} ${f2(yb + len - h)}`,
      `A${h} ${h} 0 0 0 ${f2(c + h)} ${f2(yb + len - h)}`,
      `L${f2(c + h)} ${f2(yb + 6)}`,
      `Q${f2(c + h)} ${f2(yb)} ${f2(c + h + 3)} ${f2(arcY(c + h + 3) + band)}`,
    );
    x = c + h + 3;
  }
  for (; x <= CX + RX; x += 4) pts.push(`L${f2(x)} ${f2(arcY(x) + band)}`);
  pts.push(`L${f2(CX + RX)} ${f2(TOP)}`);
  for (let xr = CX + RX; xr >= x0; xr -= 4)
    pts.push(`L${f2(xr)} ${f2(arcY(xr))}`);
  return pts.join(" ") + "Z";
})();

/** Rosettes piped round the rim; back ones are drawn before the toppings. */
const ROSETTES = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2 + 0.26;
  return {
    x: CX + Math.cos(a) * (RX - 14),
    y: TOP + Math.sin(a) * (RY - 5),
    back: Math.sin(a) < 0,
    s: 0.82 + 0.18 * ((Math.sin(a) + 1) / 2), // nearer = bigger
    i,
  };
});

// ---------------------------------------------------------------- parts

function Rosette({
  x,
  y,
  s,
  color,
}: {
  x: number;
  y: number;
  s: number;
  color: string;
}) {
  const dark = shade(color, -0.22);
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) scale(${f2(s)})`}>
      <ellipse cx="0" cy="3" rx="13" ry="5" fill="#000" opacity="0.12" />
      <path d="M-12 2C-13-6-6-13 0-13S13-6 12 2C10 6-10 6-12 2Z" fill={color} />
      <path
        d="M-9 0C-9-7-3-10 1-9M-5 2C-6-4 0-8 5-6M0 2C1-3 6-4 8-1"
        stroke={dark}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M-4-9C-2-11 2-11 4-10"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.65"
        fill="none"
      />
      <circle cx="0" cy="-12" r="2.2" fill={color} />
    </g>
  );
}

function Cherry({ x, y, id }: { x: number; y: number; id: string }) {
  return (
    <g transform={`translate(${f2(x)} ${f2(y)})`}>
      <path
        d="M1-8C3-18 8-24 14-27"
        stroke="#5B3A1E"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="0" cy="-3" r="8.5" fill={`url(#${id}-cherry)`} />
      <ellipse cx="-3" cy="-6.5" rx="2.6" ry="1.8" fill="#fff" opacity="0.75" />
    </g>
  );
}

function Macaron({
  x,
  y,
  color,
  tilt,
}: {
  x: number;
  y: number;
  color: string;
  tilt: number;
}) {
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${tilt})`}>
      <ellipse cx="0" cy="-4" rx="14" ry="7" fill={shade(color, -0.12)} />
      <rect x="-13" y="-12" width="26" height="5" rx="2" fill="#FFF6EA" />
      <ellipse cx="0" cy="-14" rx="14" ry="7" fill={color} />
      <path
        d="M-13-10h26"
        stroke={shade(color, -0.2)}
        strokeWidth="1.4"
        strokeDasharray="1.5 1.5"
      />
      <ellipse cx="-4" cy="-17" rx="5" ry="2" fill="#fff" opacity="0.45" />
    </g>
  );
}

function Strawberry({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${f2(x)} ${f2(y)}) rotate(${r})`}>
      <path
        d="M0 8C-9 4-11-6-6-10C-3-12 3-12 6-10C11-6 9 4 0 8Z"
        fill="#D7263D"
      />
      <path
        d="M-3-6C-1-8 3-8 4-6"
        stroke="#fff"
        strokeWidth="1.4"
        opacity="0.5"
        fill="none"
        strokeLinecap="round"
      />
      {[
        [-4, -3],
        [2, -4],
        [-1, 1],
        [4, 1],
        [-4, 3],
        [1, 5],
      ].map(([a, b], i) => (
        <ellipse key={i} cx={a} cy={b} rx="0.7" ry="1" fill="#F7D774" />
      ))}
      <path d="M-6-10L-2-13 0-10 2-14 4-10 7-12 5-8Z" fill="#3E8E41" />
    </g>
  );
}

function Blueberry({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${f2(x)} ${f2(y)})`}>
      <circle r="5" fill="#2E3A6B" />
      <circle cx="-1.6" cy="-1.8" r="1.4" fill="#9FB0E0" opacity="0.6" />
      <path
        d="M-1.4 2.4L0 1.2 1.4 2.4"
        stroke="#1B2140"
        strokeWidth="0.9"
        fill="none"
      />
    </g>
  );
}

function Candle({
  x,
  y,
  color,
  delay,
}: {
  x: number;
  y: number;
  color: string;
  delay: number;
}) {
  return (
    <g transform={`translate(${f2(x)} ${f2(y)})`}>
      <rect x="-3.5" y="-46" width="7" height="46" rx="2" fill="#FFF8F0" />
      {[0, 1, 2, 3, 4].map((k) => (
        <path
          key={k}
          d={`M-3.5 ${-40 + k * 9}L3.5 ${-46 + k * 9}`}
          stroke={color}
          strokeWidth="3"
        />
      ))}
      <path d="M0-46v-5" stroke="#3A2418" strokeWidth="1.2" />
      <motion.g
        style={{ originX: "0px", originY: "-51px" }}
        animate={{
          scaleY: [1, 1.15, 0.92, 1.08, 1],
          rotate: [0, -5, 4, -2, 0],
        }}
        transition={{
          duration: 0.9,
          repeat: Infinity,
          delay,
          ease: "easeInOut",
        }}
      >
        <ellipse cx="0" cy="-58" rx="9" ry="12" fill="#FFB347" opacity="0.25" />
        <path
          d="M0-68C4-61 5-55 3-52C1-50-1-50-3-52C-5-55-4-61 0-68Z"
          fill="#FFB347"
        />
        <path d="M0-61C1.6-57 2-54 0-52.6C-2-54-1.6-57 0-61Z" fill="#FFF4C8" />
      </motion.g>
    </g>
  );
}

const SPRINKLES = Array.from({ length: 46 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180;
  const r = Math.sqrt((i + 0.5) / 46);
  return {
    x: CX + Math.cos(a) * r * (RX - 18),
    y: TOP + Math.sin(a) * r * (RY - 6),
    rot: (i * 47) % 180,
    c: [
      "#F2C4D0",
      "#BFD8F0",
      "#F5D76E",
      "#B5C99A",
      "#FFF8F0",
      "#C8B6E2",
      "#E76F51",
    ][i % 7],
  };
});

// ---------------------------------------------------------------- cake

/**
 * A rich, illustrated cake for the Studio promos: porcelain stand, glossy
 * buttercream with a pouring ganache drip, piped rosettes, toppings that drop
 * in, and a slice in front that shows the sponge and filling layers.
 * Purely deterministic, so it renders the same on server and client.
 */
export default function PromoCake({
  look,
  className,
  slice = true,
}: {
  look: PromoLook;
  className?: string;
  /** Show the cut slice on its own little plate. */
  slice?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const frost = look.frosting;
  const sponge = SPONGES.find((s) => s.id === look.sponge)?.color ?? "#EED7BC";
  const filling =
    FILLINGS.find((f) => f.id === look.filling)?.color ?? "#FFF8F0";
  const drip =
    look.filling === "ganache"
      ? light(frost)
        ? "#3B2116"
        : "#E9C99B"
      : look.filling === "compote"
        ? "#9B1B30"
        : null;
  const cream =
    look.filling === "whipped" || !light(frost)
      ? "#FFF8F0"
      : shade(frost, 0.35);
  const has = (t: PromoTopping) => look.toppings.includes(t);
  const spring = { type: "spring", stiffness: 260, damping: 18 } as const;
  const drop = (i: number) => ({
    initial: { y: -70, opacity: 0 },
    animate: {
      y: 0,
      opacity: 1,
      transition: { ...spring, delay: 0.25 + i * 0.05 },
    },
    exit: { y: -20, opacity: 0, transition: { duration: 0.2 } },
  });
  const tw = { duration: 0.6, ease: [0.22, 1, 0.36, 1] } as const;

  const front = ROSETTES.filter((r) => !r.back);
  const back = ROSETTES.filter((r) => r.back);
  const cherryOn = (i: number) => has("cherries") && i % 2 === 0;

  return (
    <svg
      viewBox="0 0 400 380"
      className={className}
      role="img"
      aria-label="An illustrated layer cake"
    >
      <defs>
        <linearGradient id={`${id}-side`} x1="0" x2="1">
          <motion.stop
            offset="0%"
            animate={{ stopColor: shade(frost, -0.32) }}
            initial={false}
            transition={tw}
          />
          <motion.stop
            offset="22%"
            animate={{ stopColor: shade(frost, -0.04) }}
            initial={false}
            transition={tw}
          />
          <motion.stop
            offset="36%"
            animate={{ stopColor: shade(frost, 0.22) }}
            initial={false}
            transition={tw}
          />
          <motion.stop
            offset="62%"
            animate={{ stopColor: frost }}
            initial={false}
            transition={tw}
          />
          <motion.stop
            offset="100%"
            animate={{ stopColor: shade(frost, -0.38) }}
            initial={false}
            transition={tw}
          />
        </linearGradient>
        <radialGradient id={`${id}-top`} cx="42%" cy="35%" r="75%">
          <motion.stop
            offset="0%"
            animate={{ stopColor: shade(frost, 0.25) }}
            initial={false}
            transition={tw}
          />
          <motion.stop
            offset="100%"
            animate={{ stopColor: shade(frost, -0.08) }}
            initial={false}
            transition={tw}
          />
        </radialGradient>
        <linearGradient id={`${id}-drip`} x1="0" x2="1">
          <stop offset="0%" stopColor={drip ? shade(drip, -0.3) : "#000"} />
          <stop offset="35%" stopColor={drip ? shade(drip, 0.18) : "#000"} />
          <stop offset="60%" stopColor={drip ?? "#000"} />
          <stop offset="100%" stopColor={drip ? shade(drip, -0.35) : "#000"} />
        </linearGradient>
        <radialGradient id={`${id}-cherry`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FF5A5F" />
          <stop offset="55%" stopColor="#B3122A" />
          <stop offset="100%" stopColor="#5E0612" />
        </radialGradient>
        <linearGradient id={`${id}-plate`} x1="0" x2="1">
          <stop offset="0%" stopColor="#CFC6BA" />
          <stop offset="40%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#BDB3A6" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor="#F5C27A" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F5C27A" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-pour`}>
          <motion.rect
            key={look.filling}
            x="80"
            y="120"
            width="240"
            initial={{ height: 0 }}
            animate={{ height: 240 }}
            transition={{ duration: 1.4, ease: [0.3, 0.7, 0.4, 1] }}
          />
        </clipPath>
        <clipPath id={`${id}-slice`}>
          <path d="M40 336L132 340 132 286 40 282Z" />
        </clipPath>
      </defs>

      <ellipse cx="200" cy="230" rx="200" ry="150" fill={`url(#${id}-glow)`} />

      {/* cake stand */}
      <ellipse cx="200" cy="362" rx="70" ry="10" fill="#000" opacity="0.35" />
      <path
        d="M178 312C180 330 168 346 150 352H250C232 346 220 330 222 312Z"
        fill={`url(#${id}-plate)`}
      />
      <ellipse cx="200" cy="352" rx="52" ry="7" fill="#D9D1C6" />
      <ellipse cx="200" cy="304" rx="154" ry="24" fill="#B7AC9E" />
      <ellipse cx="200" cy="298" rx="154" ry="24" fill={`url(#${id}-plate)`} />
      <ellipse cx="200" cy="296" rx="128" ry="17" fill="#000" opacity="0.12" />

      {/* body */}
      <path
        d={`M${CX - RX} ${TOP}V${BOT}A${RX} ${RY} 0 0 0 ${CX + RX} ${BOT}V${TOP}Z`}
        fill={`url(#${id}-side)`}
      />
      {/* buttercream sheen bands */}
      {[0.35, 0.68].map((k) => (
        <path
          key={k}
          d={`M${CX - RX + 6} ${f2(TOP + (BOT - TOP) * k)}A${RX - 6} ${RY} 0 0 0 ${CX + RX - 6} ${f2(TOP + (BOT - TOP) * k)}`}
          stroke="#fff"
          strokeOpacity="0.09"
          strokeWidth="3"
          fill="none"
        />
      ))}
      {/* bottom border of piped pearls */}
      {Array.from({ length: 19 }, (_, i) => {
        const x = CX - RX + 6 + i * ((RX * 2 - 12) / 18);
        return (
          <circle
            key={i}
            cx={f2(x)}
            cy={f2(arcY(x, BOT - 3, RX, RY))}
            r="5.2"
            fill={cream}
            stroke={shade(cream, -0.12)}
            strokeWidth="0.8"
          />
        );
      })}

      {/* top */}
      <ellipse cx={CX} cy={TOP} rx={RX} ry={RY} fill={`url(#${id}-top)`} />

      {/* ganache pour */}
      <AnimatePresence>
        {drip && (
          <motion.g
            key={drip}
            clipPath={`url(#${id}-pour)`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
          >
            <ellipse cx={CX} cy={TOP} rx={RX + 1} ry={RY + 1} fill={drip} />
            <ellipse
              cx={CX - 24}
              cy={TOP - 6}
              rx="58"
              ry="9"
              fill="#fff"
              opacity="0.12"
            />
            <path d={dripPath} fill={`url(#${id}-drip)`} />
            {DRIPS.map(([c, len]) => (
              <ellipse
                key={c}
                cx={c - 2}
                cy={f2(arcY(c) + 7 + len - 7)}
                rx="1.6"
                ry="2.6"
                fill="#fff"
                opacity="0.45"
              />
            ))}
          </motion.g>
        )}
      </AnimatePresence>

      {/* back rosettes */}
      {back.map((r) => (
        <g key={r.i}>
          <Rosette x={r.x} y={r.y} s={r.s} color={cream} />
          <AnimatePresence>
            {cherryOn(r.i) && (
              <motion.g key="c" {...drop(r.i)}>
                <Cherry x={r.x} y={r.y - 10} id={id} />
              </motion.g>
            )}
          </AnimatePresence>
        </g>
      ))}

      {/* centre toppings */}
      <AnimatePresence>
        {has("shavings") && (
          <motion.g key="shavings" {...drop(0)}>
            {Array.from({ length: 16 }, (_, i) => {
              const a = (i * 2.4) % (Math.PI * 2);
              const r = 10 + ((i * 29) % 50);
              const x = CX + Math.cos(a) * r;
              const y = TOP + Math.sin(a) * r * 0.22;
              return (
                <path
                  key={i}
                  d={`M${f2(x)} ${f2(y)}c3-4 8-4 10 0`}
                  stroke={i % 3 ? "#4A2A1A" : "#7A4A2E"}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  fill="none"
                  transform={`rotate(${(i * 53) % 180} ${f2(x + 5)} ${f2(y)})`}
                />
              );
            })}
          </motion.g>
        )}
        {has("sprinkles") && (
          <motion.g key="sprinkles" {...drop(1)}>
            {SPRINKLES.map((s, i) => (
              <rect
                key={i}
                x={f2(s.x - 3)}
                y={f2(s.y - 1)}
                width="6"
                height="2"
                rx="1"
                fill={s.c}
                transform={`rotate(${s.rot} ${f2(s.x)} ${f2(s.y)})`}
              />
            ))}
          </motion.g>
        )}
        {has("fruits") && (
          <motion.g key="fruits" {...drop(2)}>
            <Strawberry x={178} y={146} r={-14} />
            <Strawberry x={214} y={150} r={10} />
            <Strawberry x={196} y={138} r={0} />
            <Blueberry x={160} y={152} />
            <Blueberry x={234} y={144} />
            <Blueberry x={204} y={158} />
            <Blueberry x={186} y={157} />
            <path d="M226 156l6-8 4 9" fill="#6FA35A" />
          </motion.g>
        )}
        {has("macarons") && (
          <motion.g key="macarons" {...drop(3)}>
            <Macaron x={168} y={150} color="#F2C4D0" tilt={-12} />
            <Macaron x={200} y={142} color="#B5C99A" tilt={4} />
            <Macaron x={232} y={152} color="#C8B6E2" tilt={14} />
          </motion.g>
        )}
        {has("candles") && (
          <motion.g key="candles" {...drop(4)}>
            <Candle x={176} y={150} color="#F2C4D0" delay={0} />
            <Candle x={200} y={144} color="#BFD8F0" delay={0.3} />
            <Candle x={224} y={152} color="#F5D76E" delay={0.6} />
          </motion.g>
        )}
      </AnimatePresence>

      {/* front rosettes */}
      {front.map((r) => (
        <g key={r.i}>
          <Rosette x={r.x} y={r.y} s={r.s} color={cream} />
          <AnimatePresence>
            {cherryOn(r.i) && (
              <motion.g key="c" {...drop(r.i)}>
                <Cherry x={r.x} y={r.y - 10} id={id} />
              </motion.g>
            )}
          </AnimatePresence>
        </g>
      ))}

      {/* a slice on its own plate, showing the layers */}
      {slice && (
        <g>
          <ellipse cx="86" cy="346" rx="62" ry="12" fill="#000" opacity="0.3" />
          <ellipse
            cx="86"
            cy="340"
            rx="62"
            ry="13"
            fill={`url(#${id}-plate)`}
          />
          <ellipse cx="86" cy="338" rx="46" ry="8" fill="#000" opacity="0.06" />
          <g clipPath={`url(#${id}-slice)`}>
            {[0, 1, 2, 3, 4].map((k) => (
              <motion.rect
                key={k}
                x="38"
                y={286 + k * 10.8}
                width="96"
                height="11"
                animate={{ fill: k % 2 ? filling : sponge }}
                initial={false}
                transition={tw}
              />
            ))}
            {/* crumb texture */}
            {Array.from({ length: 30 }, (_, i) => (
              <circle
                key={i}
                cx={f2(44 + ((i * 37) % 86))}
                cy={f2(288 + ((i * 53) % 50))}
                r="0.9"
                fill="#000"
                opacity="0.13"
              />
            ))}
            <motion.rect
              x="38"
              y="279"
              width="96"
              height="8"
              animate={{ fill: frost }}
              initial={false}
              transition={tw}
            />
          </g>
          <motion.path
            d="M132 340L142 336 142 282 132 286Z"
            animate={{ fill: shade(frost, -0.2) }}
            initial={false}
            transition={tw}
          />
          <motion.path
            d="M40 282L132 286 142 282 62 274Z"
            animate={{ fill: shade(frost, 0.1) }}
            initial={false}
            transition={tw}
          />
          {drip && (
            <path
              d="M40 282L132 286 142 282 62 274Z M44 283c0 6 4 6 4 0M88 285c0 9 5 9 5 0M120 286c0 5 4 5 4 0"
              fill={drip}
            />
          )}
          <g transform="translate(-112 128) scale(0.86)">
            <Rosette x={232} y={170} s={1} color={cream} />
          </g>
          {has("cherries") && <Cherry x={88} y={268} id={id} />}
        </g>
      )}
    </svg>
  );
}

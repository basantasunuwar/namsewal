/**
 * Detailed ingredient drawings for Chapter 01. Each piece is an SVG <g> drawn
 * in its own local box (see BOX), so the same art can sit in a small floating
 * <svg> and inside the big bowl stage. Gradient ids are prefixed per instance
 * (`p`) so two copies on the page never clash.
 */

export const BOX = {
  flour: { w: 90, h: 110 },
  egg: { w: 56, h: 70 },
  butter: { w: 84, h: 60 },
  sugar: { w: 72, h: 62 },
  cocoa: { w: 124, h: 70 },
  cherry: { w: 80, h: 84 },
} as const;
export type ArtKey = keyof typeof BOX;

type A = { p: string };

export function FlourArt({ p }: A) {
  return (
    <g>
      <defs>
        <linearGradient id={`${p}kraft`} x1="0" x2="1">
          <stop offset="0" stopColor="#B48D5E" />
          <stop offset="0.3" stopColor="#EBD4AE" />
          <stop offset="0.65" stopColor="#D9BB8C" />
          <stop offset="1" stopColor="#A57E50" />
        </linearGradient>
        <radialGradient id={`${p}mouth`} cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#E8DCCB" />
        </radialGradient>
      </defs>
      <ellipse cx="45" cy="106" rx="34" ry="4" fill="#000" opacity="0.18" />
      <path
        d="M10 22Q7 64 11 102Q45 109 79 102Q83 64 80 22Z"
        fill={`url(#${p}kraft)`}
      />
      <path
        d="M24 26q-3 38 1 74M64 26q4 38 0 74"
        stroke="#9C7448"
        strokeWidth="1"
        opacity="0.35"
        fill="none"
      />
      <path
        d="M10 22 16 9l11 6 12-9 11 8 12-9 10 8 8 9Z"
        fill="#E3C99F"
        stroke="#B9956A"
        strokeWidth="0.8"
      />
      <ellipse cx="45" cy="20" rx="33" ry="6" fill={`url(#${p}mouth)`} />
      <path
        d="M22 18q8-5 16 0 8-6 16 0 8-5 14 0"
        stroke="#fff"
        strokeWidth="2"
        opacity="0.7"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="21" y="44" width="48" height="36" rx="5" fill="#FBF5EA" />
      <rect
        x="24"
        y="47"
        width="42"
        height="30"
        rx="3"
        fill="none"
        stroke="#C08552"
        strokeWidth="0.8"
      />
      <text
        x="45"
        y="63"
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        letterSpacing="1"
        fill="#6B4130"
        fontFamily="Georgia, serif"
      >
        FLOUR
      </text>
      <path
        d="M45 74V67m0 2-3-2m3 4 3-2m-3 0-3-2m3 4 3-2"
        stroke="#C08552"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      {[
        [30, 12],
        [58, 10],
        [70, 15],
        [18, 15],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.2" fill="#fff" opacity="0.8" />
      ))}
    </g>
  );
}

/** Egg in two halves along a zig-zag, plus a hidden crack line. */
export function EggArt({ p }: A) {
  const zig = "L10 36 L17 42 L23 35 L29 42 L35 35 L41 42 L47 36 L54 40";
  return (
    <g>
      <defs>
        <radialGradient id={`${p}shell`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFF9F0" />
          <stop offset="0.55" stopColor="#F1DBBC" />
          <stop offset="1" stopColor="#C99B6B" />
        </radialGradient>
      </defs>
      <g data-egg-bottom>
        <path
          d={`M2 40 ${zig} C54 58 43 68 28 68 C13 68 2 58 2 40Z`}
          fill={`url(#${p}shell)`}
        />
        <circle cx="20" cy="56" r="0.9" fill="#B98858" opacity="0.6" />
        <circle cx="36" cy="60" r="0.7" fill="#B98858" opacity="0.6" />
      </g>
      <g data-egg-top>
        <path
          d={`M2 40 C2 22 13 2 28 2 C43 2 54 22 54 40 L47 36 L41 42 L35 35 L29 42 L23 35 L17 42 L10 36Z`}
          fill={`url(#${p}shell)`}
        />
        <ellipse
          cx="19"
          cy="18"
          rx="6"
          ry="10"
          fill="#fff"
          opacity="0.6"
          transform="rotate(20 19 18)"
        />
        <circle cx="38" cy="14" r="0.8" fill="#B98858" opacity="0.6" />
        <circle cx="32" cy="26" r="0.7" fill="#B98858" opacity="0.5" />
      </g>
      <path
        data-egg-crack
        d={`M2 40 ${zig}`}
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="1"
        stroke="#7A5232"
        strokeWidth="1.3"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  );
}

export function ButterArt({ p }: A) {
  return (
    <g>
      <defs>
        <linearGradient id={`${p}btop`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF3C4" />
          <stop offset="1" stopColor="#F9DD80" />
        </linearGradient>
        <linearGradient id={`${p}bfront`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F8D873" />
          <stop offset="1" stopColor="#E3B545" />
        </linearGradient>
      </defs>
      <ellipse cx="44" cy="56" rx="38" ry="4" fill="#000" opacity="0.16" />
      <path d="M4 22 34 10l46 12-30 14Z" fill={`url(#${p}btop)`} />
      <path d="M4 22v24l46 12V36Z" fill={`url(#${p}bfront)`} />
      <path d="M50 36v22l30-14V22Z" fill="#D9A83A" />
      {/* foil wrapper peeled back on the right */}
      <path d="M50 36 80 22v22L50 58Z" fill="#F2EEE6" opacity="0.92" />
      <path d="M58 33 72 26v16l-14 7Z" fill="#E4DCCD" />
      <path d="M80 22 70 18l-6 4 16 0Z" fill="#E9E3D8" />
      <path
        d="M14 22 36 14"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path
        d="M8 30q20 6 38 10"
        stroke="#fff"
        strokeWidth="1.5"
        opacity="0.35"
        fill="none"
      />
    </g>
  );
}

function Cube({ p, x, y }: A & { x: number; y: number }) {
  return (
    <g data-cube transform={`translate(${x} ${y})`}>
      <path d="M0 9 15 0l15 9-15 9Z" fill="#FFFFFF" />
      <path d="M0 9v18l15 9V18Z" fill={`url(#${p}sl)`} />
      <path d="M15 18v18l15-9V9Z" fill={`url(#${p}sr)`} />
      {[
        [5, 15],
        [9, 24],
        [20, 21],
        [24, 14],
        [14, 6],
      ].map(([a, b], i) => (
        <circle key={i} cx={a} cy={b} r="0.8" fill="#C9B79C" opacity="0.6" />
      ))}
    </g>
  );
}

export function SugarArt({ p }: A) {
  return (
    <g>
      <defs>
        <linearGradient id={`${p}sl`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#F7EFE4" />
          <stop offset="1" stopColor="#E3D3BC" />
        </linearGradient>
        <linearGradient id={`${p}sr`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#E9DBC6" />
          <stop offset="1" stopColor="#CDB99B" />
        </linearGradient>
      </defs>
      <ellipse cx="36" cy="59" rx="32" ry="3" fill="#000" opacity="0.15" />
      <Cube p={p} x={4} y={22} />
      <Cube p={p} x={38} y={22} />
      <Cube p={p} x={21} y={0} />
    </g>
  );
}

/** Sieve heaped with cocoa powder, handle to the right. */
export function CocoaArt({ p }: A) {
  return (
    <g>
      <defs>
        <pattern
          id={`${p}mesh`}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0 4 4M4 0 0 4" stroke="#8C8176" strokeWidth="0.6" />
        </pattern>
        <radialGradient id={`${p}cocoa`} cx="0.45" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#8A5636" />
          <stop offset="0.6" stopColor="#5E3420" />
          <stop offset="1" stopColor="#3B1E10" />
        </radialGradient>
      </defs>
      <path
        d="M86 30h34"
        stroke="#6B4130"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M84 30h8"
        stroke="#A8A29B"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M6 30q40 50 80 0Z" fill="#D9D3CB" />
      <path d="M6 30q40 50 80 0Z" fill={`url(#${p}mesh)`} />
      <path d="M12 30q34-22 68 0Z" fill={`url(#${p}cocoa)`} />
      {[
        [30, 24],
        [46, 18],
        [58, 25],
        [40, 27],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="#A06A44" opacity="0.7" />
      ))}
      <ellipse
        cx="46"
        cy="30"
        rx="41"
        ry="5"
        fill="none"
        stroke="#B9B2AA"
        strokeWidth="3"
      />
      <ellipse
        cx="46"
        cy="29"
        rx="41"
        ry="5"
        fill="none"
        stroke="#fff"
        strokeWidth="0.8"
        opacity="0.6"
      />
    </g>
  );
}

function Berry({ p, cx, cy, r }: A & { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${p}berry)`} />
      <path
        d={`M${cx - 2} ${cy - r + 2}q2 3 4 0`}
        stroke="#3A0507"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx={cx - r * 0.38}
        cy={cy - r * 0.35}
        rx={r * 0.22}
        ry={r * 0.32}
        fill="#fff"
        opacity="0.7"
        transform={`rotate(30 ${cx - r * 0.38} ${cy - r * 0.35})`}
      />
      <circle
        cx={cx + r * 0.4}
        cy={cy + r * 0.35}
        r={r * 0.08}
        fill="#fff"
        opacity="0.35"
      />
    </g>
  );
}

export function CherryArt({ p }: A) {
  return (
    <g>
      <defs>
        <radialGradient id={`${p}berry`} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#E8424A" />
          <stop offset="0.45" stopColor="#A3121C" />
          <stop offset="1" stopColor="#4A0409" />
        </radialGradient>
      </defs>
      <ellipse cx="42" cy="80" rx="34" ry="3.5" fill="#000" opacity="0.15" />
      <path
        d="M24 52C27 32 40 16 56 6M58 50c-1-16 0-32 0-44"
        stroke="#5C6B2E"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M56 6c9-5 19-2 22 6-10 5-18 2-22-6Z" fill="#7E9A5B" />
      <path d="M58 7q8 1 18 5" stroke="#5C7A3A" strokeWidth="0.8" fill="none" />
      <Berry p={p} cx={24} cy={64} r={16} />
      <Berry p={p} cx={58} cy={62} r={15} />
    </g>
  );
}

export const ART = {
  flour: FlourArt,
  egg: EggArt,
  butter: ButterArt,
  sugar: SugarArt,
  cocoa: CocoaArt,
  cherry: CherryArt,
} as const;

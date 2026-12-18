"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { IconRefresh, IconSparkles } from "@tabler/icons-react";
import { burst, haptic, sfx } from "@/lib/fx";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const CANDLES = [150, 185, 220, 255, 290];
const CANDLE_COLORS = ["#F2C4D0", "#B5C99A", "#FFF8F0", "#8EC5E8", "#F2C4D0"];
// Sprinkles on the cake sides (fixed, so server and client render the same).
const SPRINKLES = [
  [128, 236, 20, "#F2C4D0"],
  [160, 250, -30, "#B5C99A"],
  [196, 238, 50, "#8EC5E8"],
  [232, 252, -10, "#FFF8F0"],
  [268, 240, 35, "#B3261E"],
  [300, 254, -45, "#F2C4D0"],
  [110, 300, 15, "#8EC5E8"],
  [150, 318, -40, "#FFF8F0"],
  [192, 304, 60, "#F2C4D0"],
  [236, 322, -20, "#B5C99A"],
  [276, 306, 40, "#B3261E"],
  [312, 320, -55, "#8EC5E8"],
  [140, 344, 30, "#B5C99A"],
  [260, 346, -25, "#F2C4D0"],
] as const;

/**
 * Celebration centrepiece: a birthday cake whose candles light one by one
 * when it scrolls into view. "Make a wish" blows them out (smoke wisps and a
 * sprinkle burst); they can be lit again.
 */
export default function WishCake() {
  const [lit, setLit] = useState(false);
  const [blown, setBlown] = useState(false);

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
    <div className="flex flex-col items-center">
      <motion.svg
        viewBox="0 0 440 440"
        role="img"
        aria-label={
          blown
            ? "A birthday cake with its candles blown out"
            : "A birthday cake with five lit candles"
        }
        className="w-full max-w-md overflow-visible"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-15% 0px" }}
        transition={{ duration: 1, ease: EASE }}
        onViewportEnter={() => window.setTimeout(() => setLit(true), 500)}
      >
        <defs>
          <linearGradient id="wc-sponge" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#5A3424" />
            <stop offset="1" stopColor="#3A2418" />
          </linearGradient>
          <linearGradient id="wc-cream" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FFFDF9" />
            <stop offset="1" stopColor="#F3E6D6" />
          </linearGradient>
          <radialGradient id="wc-glow">
            <stop offset="0" stopColor="#FFD27A" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFD27A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm glow behind the candles */}
        <motion.ellipse
          cx="220"
          cy="150"
          rx="170"
          ry="110"
          fill="url(#wc-glow)"
          animate={{ opacity: lit && !blown ? 1 : 0 }}
          transition={{ duration: 1 }}
        />

        {/* Stand */}
        <ellipse cx="220" cy="392" rx="170" ry="18" fill="#00000022" />
        <rect x="200" y="370" width="40" height="20" rx="4" fill="#D4A373" />
        <ellipse cx="220" cy="368" rx="160" ry="16" fill="#E6C29A" />
        <ellipse cx="220" cy="364" rx="160" ry="16" fill="#F5DDBF" />

        {/* Bottom tier */}
        <path
          d="M80 270 h280 v86 a140 14 0 0 1 -280 0z"
          fill="url(#wc-cream)"
        />
        <ellipse cx="220" cy="270" rx="140" ry="14" fill="#FFFFFF" />
        {/* Chocolate drip */}
        <path
          d="M80 270 q0 14 10 14 q8 0 8 18 q0 10 8 10 q8 0 8 -12 q0 -14 12 -14 q10 0 10 26 q0 10 9 10 q9 0 9 -16 q0 -14 12 -14 q12 0 12 8 q0 14 9 14 q9 0 9 -20 q0 -10 12 -10 q12 0 12 24 q0 10 9 10 q9 0 9 -14 q0 -12 12 -12 q12 0 12 6 q0 18 9 18 q9 0 9 -22 q0 -8 12 -8 q14 0 14 14 q0 8 8 8 q8 0 8 -10 q0 -10 10 -14 a140 14 0 0 0 -280 0z"
          fill="url(#wc-sponge)"
        />
        {/* Top tier */}
        <path
          d="M130 190 h180 v70 a90 10 0 0 1 -180 0z"
          fill="url(#wc-cream)"
        />
        <ellipse cx="220" cy="190" rx="90" ry="10" fill="#FFFFFF" />
        <path
          d="M130 190 q0 10 8 10 q8 0 8 14 q0 8 7 8 q7 0 7 -12 q0 -10 10 -10 q10 0 10 20 q0 8 8 8 q8 0 8 -14 q0 -8 10 -8 q10 0 10 10 q0 8 8 8 q8 0 8 -16 q0 -8 10 -8 q10 0 10 16 q0 8 8 8 q8 0 8 -12 q0 -8 10 -10 a90 10 0 0 0 -180 0z"
          fill="url(#wc-sponge)"
        />
        {/* Piped cream rosettes */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <circle
            key={`b${i}`}
            cx={(92 + i * 32).toFixed(2)}
            cy="355"
            r="9"
            fill="#FFFDF9"
            stroke="#EADBC8"
          />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle
            key={`t${i}`}
            cx={(140 + i * 32).toFixed(2)}
            cy="258"
            r="7"
            fill="#FFFDF9"
            stroke="#EADBC8"
          />
        ))}
        {SPRINKLES.map(([x, y, r, c], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width="10"
            height="3"
            rx="1.5"
            fill={c}
            transform={`rotate(${r} ${x + 5} ${y + 1.5})`}
          />
        ))}
        {/* Cherries */}
        {[118, 322].map((x) => (
          <g key={x}>
            <path
              d={`M${x} 262 q4 -16 12 -20`}
              stroke="#4E6B2F"
              strokeWidth="2"
              fill="none"
            />
            <circle cx={x} cy="266" r="8" fill="#B3261E" />
            <circle cx={x - 3} cy="263" r="2" fill="#FFFFFF88" />
          </g>
        ))}

        {/* Candles */}
        {CANDLES.map((x, i) => (
          <g key={x}>
            <rect
              x={x - 5}
              y="128"
              width="10"
              height="60"
              rx="3"
              fill={CANDLE_COLORS[i]}
            />
            <path
              d={`M${x - 5} 140 l10 -6 M${x - 5} 156 l10 -6 M${x - 5} 172 l10 -6`}
              stroke="#FFFFFF99"
              strokeWidth="3"
            />
            <line
              x1={x}
              y1="128"
              x2={x}
              y2="120"
              stroke="#3A2418"
              strokeWidth="2"
            />
            {/* Flame */}
            <motion.g
              style={{ originX: `${x}px`, originY: "120px" }}
              initial={{ scale: 0, opacity: 0 }}
              animate={
                lit && !blown
                  ? {
                      scale: [1, 1.12, 0.94, 1.06, 1],
                      opacity: 1,
                      rotate: [0, -3, 2, -1, 0],
                    }
                  : { scale: 0, opacity: 0 }
              }
              transition={
                lit && !blown
                  ? {
                      scale: {
                        duration: 1.2 + i * 0.13,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.18,
                      },
                      rotate: {
                        duration: 1.5 + i * 0.1,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                      opacity: { duration: 0.3, delay: i * 0.18 },
                    }
                  : { duration: 0.18, delay: i * 0.05 }
              }
            >
              <path d={`M${x} 92 q12 16 0 28 q-12 -12 0 -28z`} fill="#FFB547" />
              <path d={`M${x} 104 q6 9 0 16 q-6 -7 0 -16z`} fill="#FFF3C4" />
            </motion.g>
            {/* Smoke wisp after blowing */}
            <AnimatePresence>
              {blown && (
                <motion.path
                  d={`M${x} 118 q-8 -14 0 -26 q8 -12 0 -26`}
                  stroke="#BFB3A8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                  initial={{ pathLength: 0, opacity: 0.8, y: 0 }}
                  animate={{ pathLength: 1, opacity: 0, y: -30 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 2.2,
                    delay: i * 0.06,
                    ease: "easeOut",
                  }}
                />
              )}
            </AnimatePresence>
          </g>
        ))}
      </motion.svg>

      <div className="mt-6 flex h-14 items-center">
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
              className="btn bg-cocoa-950 px-8 py-4 text-base text-cream-50 hover:bg-cherry-500"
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
                onClick={() => setBlown(false)}
                aria-label="Light the candles again"
                className="grid size-10 place-items-center rounded-full border border-cocoa-950/20 hover:bg-cocoa-950 hover:text-cream-50"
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

import confetti from "canvas-confetti";

const BRAND = ["#D4A373", "#FFF8F0", "#B3261E", "#B5C99A", "#F2C4D0"];

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SPRINKLES = [
  "#F2C4D0",
  "#B5C99A",
  "#FFF8F0",
  "#D4A373",
  "#B3261E",
  "#8EC5E8",
];
const TREATS = ["🧁", "🍰", "🍒", "🍓", "🎂", "🍪"];

type Shape = ReturnType<typeof confetti.shapeFromPath>;
let shapes: { sprinkle: Shape; treats: Shape[] } | null = null;
/** Sprinkle (capsule) and treat (emoji) shapes, made once in the browser. */
function bakeryShapes() {
  if (!shapes) {
    shapes = {
      sprinkle: confetti.shapeFromPath({
        path: "M1.5 0h9a1.5 1.5 0 0 1 0 3h-9a1.5 1.5 0 0 1 0-3z",
      }),
      treats: TREATS.map((text) => confetti.shapeFromText({ text, scalar: 2 })),
    };
  }
  return shapes;
}

/**
 * Bakery celebration: a shower of sprinkles with a few cakes, cupcakes and
 * cherries tumbling through it. Skipped with reduced motion.
 */
export function burst(origin = { x: 0.5, y: 0.6 }, scale = 1) {
  if (prefersReducedMotion()) return;
  try {
    const { sprinkle, treats } = bakeryShapes();
    confetti({
      particleCount: Math.round(110 * scale),
      spread: 80,
      startVelocity: 40,
      origin,
      colors: SPRINKLES,
      shapes: [sprinkle],
      scalar: 1.1,
      ticks: 260,
      disableForReducedMotion: true,
      zIndex: 120,
    });
    confetti({
      particleCount: Math.max(6, Math.round(14 * scale)),
      spread: 70,
      startVelocity: 34,
      origin,
      shapes: treats,
      scalar: 2,
      gravity: 0.9,
      flat: true,
      ticks: 280,
      disableForReducedMotion: true,
      zIndex: 120,
    });
  } catch {
    confetti({
      particleCount: Math.round(90 * scale),
      spread: 75,
      origin,
      colors: BRAND,
      zIndex: 120,
    });
  }
}

export function haptic(pattern: number | number[] = 12) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* unsupported */
    }
  }
}

// Sound effects live in lib/sounds.ts (realistic, synthesised bakery sounds).
export { sfx, ambience, type Sfx, type Ambience } from "./sounds";

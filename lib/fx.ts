import confetti from "canvas-confetti";
import { useUI } from "./store/ui";

const BRAND = ["#D4A373", "#FFF8F0", "#B3261E", "#B5C99A", "#F2C4D0"];

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function burst(origin = { x: 0.5, y: 0.6 }, scale = 1) {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: Math.round(90 * scale),
    spread: 75,
    startVelocity: 38,
    origin,
    colors: BRAND,
    scalar: 0.9,
    disableForReducedMotion: true,
    zIndex: 120,
  });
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

// --- Synthesised sound effects (no audio files to download) ---------------

type Sfx = "pop" | "ding" | "whisk" | "tick" | "fanfare";

let ctx: AudioContext | null = null;
const audio = () => {
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
};

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType,
  gain = 0.15,
) {
  const a = audio();
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime + start);
  g.gain.setValueAtTime(0, a.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + start);
  o.stop(a.currentTime + start + dur + 0.02);
  return o;
}

export function sfx(kind: Sfx) {
  if (typeof window === "undefined" || !useUI.getState().sound) return;
  try {
    const a = audio();
    if (a.state === "suspended") void a.resume();
    switch (kind) {
      case "pop": {
        const o = tone(520, 0, 0.12, "sine", 0.2);
        o.frequency.exponentialRampToValueAtTime(180, a.currentTime + 0.12);
        break;
      }
      case "tick":
        tone(1400, 0, 0.04, "square", 0.04);
        break;
      case "ding":
        tone(1046, 0, 0.5, "sine", 0.12);
        tone(1568, 0.02, 0.45, "sine", 0.06);
        break;
      case "whisk": {
        const len = 0.25;
        const buf = a.createBuffer(1, a.sampleRate * len, a.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++)
          d[i] =
            (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI) * 0.3;
        const src = a.createBufferSource();
        const f = a.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = 2400;
        src.buffer = buf;
        src.connect(f).connect(a.destination);
        src.start();
        break;
      }
      case "fanfare":
        [523, 659, 784, 1046].forEach((f, i) =>
          tone(f, i * 0.09, 0.35, "triangle", 0.1),
        );
        break;
    }
  } catch {
    /* audio unavailable */
  }
}

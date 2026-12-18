/**
 * Bakery sound design, synthesised live with WebAudio (no audio files).
 *
 * Every sound is built from the physics of the real thing: shaped noise for
 * air, fire and paper, inharmonic partials for metal bells, resonant filters
 * for the whisk's wire tines. Everything runs through one bus with a small
 * kitchen-room reverb and a gentle compressor, so the sounds sit together and
 * never clip. Off unless the visitor turns sound on (useUI().sound).
 */
import { useUI } from "./store/ui";

export type Sfx =
  | "tick" // wooden spoon tap: steps, small choices
  | "pop" // soft plop: a topping or choice placed on the cake
  | "whisk" // wire whisk rattling in a mixing bowl
  | "pipe" // piping bag squeeze: frosting, message
  | "sprinkle" // a shake of sprinkles
  | "ding" // oven timer bell
  | "bell" // bakery counter bell: achievements
  | "shopbell" // the bell over the shop door
  | "strike" // a match struck and a candle wick catching
  | "blow" // a breath blowing candles out
  | "fanfare" // celebration: party popper, confetti, bright chimes
  // Chapter 01 ingredients (real-world foley, synthesised)
  | "whoosh" // an ingredient tossed through the air
  | "flour" // sack paper crinkle, then flour pouring and puffing into the bowl
  | "eggtap" // an eggshell knocked on the ceramic rim
  | "eggcrack" // the shell cracking open
  | "eggplop" // egg white and yolk sliding into the bowl
  | "butter" // a block of butter landing: thud and squish
  | "melt" // butter softening with a quiet sizzle
  | "cube" // a sugar cube clinking into the bowl
  | "sieve" // cocoa sieve shaken: mesh rattle and falling powder
  | "cherry" // a cherry landing softly
  | "crush"; // muddler crushing cherries: crunch, squelch, juice

type Bus = {
  ctx: AudioContext;
  out: GainNode; // dry + wet mix into the compressor
  verb: GainNode; // send to the room reverb
  white: AudioBuffer;
  brown: AudioBuffer;
};

let bus: Bus | null = null;

const on = () => typeof window !== "undefined" && useUI.getState().sound;

function getBus(): Bus {
  if (bus) return bus;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const ctx = new AC();

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 12;
  comp.ratio.value = 4;
  comp.attack.value = 0.004;
  comp.release.value = 0.2;
  const master = ctx.createGain();
  master.gain.value = 0.8;
  comp.connect(master).connect(ctx.destination);

  const out = ctx.createGain();
  out.connect(comp);

  // A small, warm kitchen: short decaying noise impulse, darkened.
  const len = Math.floor(ctx.sampleRate * 1.1);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++)
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
  }
  const conv = ctx.createConvolver();
  conv.buffer = ir;
  const dark = ctx.createBiquadFilter();
  dark.type = "lowpass";
  dark.frequency.value = 4200;
  const verb = ctx.createGain();
  verb.gain.value = 0.22;
  verb.connect(conv).connect(dark).connect(comp);

  const sec = 2;
  const white = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate);
  const brown = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate);
  const w = white.getChannelData(0);
  const b = brown.getChannelData(0);
  let last = 0;
  for (let i = 0; i < w.length; i++) {
    w[i] = Math.random() * 2 - 1;
    last = (last + 0.02 * w[i]) / 1.02;
    b[i] = last * 3.5;
  }

  bus = { ctx, out, verb, white, brown };
  return bus;
}

/** Route a node to the dry bus plus some of the room. */
function send(node: AudioNode, wet = 0.3) {
  const b = getBus();
  node.connect(b.out);
  if (wet > 0) {
    const g = b.ctx.createGain();
    g.gain.value = wet;
    node.connect(g).connect(b.verb);
  }
}

function pan(v: number) {
  const b = getBus();
  const p = b.ctx.createStereoPanner();
  p.pan.value = v;
  return p;
}

/** A shaped burst of noise through one filter. */
function noise(opts: {
  at?: number;
  dur: number;
  type?: BiquadFilterType;
  freq: number;
  to?: number;
  q?: number;
  gain: number;
  attack?: number;
  brown?: boolean;
  wet?: number;
  pan?: number;
  curve?: "exp" | "lin";
}) {
  const b = getBus();
  const t = b.ctx.currentTime + (opts.at ?? 0);
  const src = b.ctx.createBufferSource();
  src.buffer = opts.brown ? b.brown : b.white;
  src.loop = true;
  const f = b.ctx.createBiquadFilter();
  f.type = opts.type ?? "bandpass";
  f.frequency.setValueAtTime(opts.freq, t);
  if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + opts.dur);
  f.Q.value = opts.q ?? 1;
  const g = b.ctx.createGain();
  const a = opts.attack ?? 0.003;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.gain, t + a);
  if (opts.curve === "lin")
    g.gain.linearRampToValueAtTime(0.0001, t + opts.dur);
  else g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
  src.connect(f).connect(g);
  const p = opts.pan !== undefined ? pan(opts.pan) : null;
  if (p) g.connect(p);
  send(p ?? g, opts.wet ?? 0.25);
  src.start(t, Math.random() * 1.5);
  src.stop(t + opts.dur + 0.05);
  return { f, g };
}

/** A sine voice with an envelope (and optional pitch glide). */
function voice(opts: {
  at?: number;
  freq: number;
  to?: number;
  dur: number;
  gain: number;
  type?: OscillatorType;
  attack?: number;
  wet?: number;
  pan?: number;
}) {
  const b = getBus();
  const t = b.ctx.currentTime + (opts.at ?? 0);
  const o = b.ctx.createOscillator();
  o.type = opts.type ?? "sine";
  o.frequency.setValueAtTime(opts.freq, t);
  if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + opts.dur);
  const g = b.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.gain, t + (opts.attack ?? 0.002));
  g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
  o.connect(g);
  const p = opts.pan !== undefined ? pan(opts.pan) : null;
  if (p) g.connect(p);
  send(p ?? g, opts.wet ?? 0.3);
  o.start(t);
  o.stop(t + opts.dur + 0.05);
}

/**
 * A struck metal bell: inharmonic partials, the high ones dying first, two
 * slightly detuned copies of the fundamental beating like real brass.
 */
function bellStrike(
  f0: number,
  at: number,
  gain: number,
  decay: number,
  ratios = [1, 2.76, 5.4, 8.93],
  panV = 0,
) {
  ratios.forEach((r, i) => {
    const amp = gain / (i + 1) ** 1.15;
    const d = decay / (1 + i * 0.9);
    voice({ at, freq: f0 * r, dur: d, gain: amp, wet: 0.45, pan: panV });
    if (i === 0)
      voice({
        at,
        freq: f0 * 1.003,
        dur: d,
        gain: amp * 0.6,
        wet: 0.45,
        pan: panV,
      });
  });
  // the clapper hitting the metal
  noise({
    at,
    dur: 0.02,
    type: "highpass",
    freq: 5000,
    gain: gain * 0.5,
    wet: 0.2,
    pan: panV,
  });
}

// ---------------------------------------------------------------- UI sounds
// Short, soft and musical: everything sits on one C-major pentatonic scale
// so taps never clash with each other or with the café music.
const SCALE = [1046.5, 1174.7, 1318.5, 1568, 1760];
let step = 0;
let lastTap = 0;
/** Next note up the scale; starts again from the root after a pause. */
function nextNote() {
  const now = performance.now();
  if (now - lastTap > 1400) step = 0;
  lastTap = now;
  const f = SCALE[step % SCALE.length] * (step >= SCALE.length ? 2 : 1);
  step = (step + 1) % (SCALE.length * 2);
  return f;
}

/** Porcelain: a few inharmonic partials, no clapper noise, quick decay. */
function tink(f: number, gain: number, at = 0, panV = 0) {
  [
    [1, 1, 0.45],
    [2.71, 0.32, 0.22],
    [5.12, 0.12, 0.12],
  ].forEach(([ratio, amp, dur]) =>
    voice({
      at,
      freq: f * ratio,
      dur,
      gain: gain * amp,
      attack: 0.003,
      wet: 0.5,
      pan: panV,
    }),
  );
}

/** Wood: a damped low tone with a quick pitch settle and a faint knock. */
function tock(f: number, gain: number) {
  voice({ freq: f * 1.06, to: f, dur: 0.09, gain, attack: 0.002, wet: 0.12 });
  voice({
    freq: f * 2.02,
    dur: 0.035,
    gain: gain * 0.25,
    attack: 0.002,
    wet: 0.1,
  });
  voice({ freq: f / 2, dur: 0.07, gain: gain * 0.5, attack: 0.002, wet: 0.05 });
}

const r = (a: number, b: number) => a + Math.random() * (b - a);

export function sfx(kind: Sfx) {
  if (!on()) return;
  try {
    const b = getBus();
    if (b.ctx.state === "suspended") void b.ctx.resume();
    switch (kind) {
      case "tick": {
        // a soft wooden "tock", like a rolling pin set down on the counter
        tock(r(610, 640), 0.11);
        break;
      }
      case "pop": {
        // porcelain "tink": a spoon touching a teacup, stepping up a
        // pentatonic scale, so browsing choices plays a gentle little tune
        tink(nextNote(), 0.11);
        break;
      }
      case "whisk": {
        // wire tines swishing round a steel bowl: rhythmic strokes with
        // metallic ringing on each pass
        for (let i = 0; i < 4; i++) {
          const at = i * 0.105 + r(0, 0.01);
          const p = i % 2 ? 0.35 : -0.35;
          noise({
            at,
            dur: 0.09,
            freq: r(2600, 3200),
            to: 5200,
            q: 1.4,
            gain: 0.234,
            attack: 0.02,
            curve: "lin",
            pan: p,
          });
          noise({
            at: at + 0.04,
            dur: 0.12,
            freq: r(4300, 4800),
            q: 30,
            gain: 0.126,
            pan: p,
            wet: 0.35,
          });
          noise({
            at: at + 0.04,
            dur: 0.15,
            freq: r(6900, 7400),
            q: 40,
            gain: 0.09,
            pan: p,
            wet: 0.35,
          });
        }
        break;
      }
      case "pipe": {
        // a creamy, rounded tone with a soft swell (frosting, message)
        const f = nextNote() / 2;
        voice({ freq: f, dur: 0.42, gain: 0.07, attack: 0.03, wet: 0.4 });
        voice({ freq: f * 2, dur: 0.3, gain: 0.025, attack: 0.03, wet: 0.4 });
        voice({
          at: 0.06,
          freq: f * 1.5,
          dur: 0.36,
          gain: 0.03,
          attack: 0.03,
          wet: 0.45,
        });
        break;
      }
      case "sprinkle": {
        // a light glassy sparkle, like sugar crystals catching the light
        [0, 0.05, 0.1, 0.16].forEach((at, i) =>
          tink(
            SCALE[(i * 2 + 1) % SCALE.length] * 2,
            0.045,
            at,
            (i % 2 ? 1 : -1) * 0.3,
          ),
        );
        break;
      }
      case "ding": {
        // a mechanical oven timer: the spring releases, then the bell
        noise({
          dur: 0.03,
          type: "bandpass",
          freq: 1800,
          q: 3,
          gain: 0.1,
          wet: 0.1,
        });
        bellStrike(1760, 0.03, 0.2, 2.2, [1, 2.32, 4.25, 6.63]);
        break;
      }
      case "bell": {
        // the bakery counter bell, pressed once: bright "ding!"
        bellStrike(2093, 0, 0.18, 1.8);
        bellStrike(2093 * 1.5, 0.004, 0.04, 1.2, [1, 2.76]);
        break;
      }
      case "shopbell": {
        // the little brass bells over the door, jingling as it opens
        const tones = [2350, 2790, 3130, 2520];
        for (let i = 0; i < 7; i++)
          bellStrike(
            tones[i % 4] * r(0.99, 1.01),
            i * r(0.05, 0.09),
            r(0.05, 0.09),
            0.9,
            [1, 2.76, 5.4],
            r(-0.4, 0.4),
          );
        break;
      }
      case "strike": {
        // match: rasp on the box, flare, then the wick catching softly
        for (let i = 0; i < 5; i++)
          noise({
            at: i * 0.018,
            dur: 0.03,
            type: "bandpass",
            freq: r(2500, 4500),
            q: 1.5,
            gain: 0.182,
            wet: 0.1,
          });
        noise({
          at: 0.08,
          dur: 0.5,
          type: "bandpass",
          freq: 1800,
          to: 700,
          q: 0.9,
          gain: 0.224,
          attack: 0.02,
          wet: 0.2,
        });
        noise({
          at: 0.09,
          dur: 0.6,
          type: "lowpass",
          freq: 500,
          gain: 0.252,
          attack: 0.04,
          brown: true,
          wet: 0.1,
        });
        for (let i = 0; i < 4; i++)
          noise({
            at: 0.15 + r(0, 0.4),
            dur: 0.008,
            type: "highpass",
            freq: 3000,
            gain: 0.098,
            wet: 0.05,
          });
        break;
      }
      case "blow": {
        // a deep breath out across the candles, flames fluttering out
        const { f } = noise({
          dur: 0.9,
          type: "bandpass",
          freq: 700,
          to: 380,
          q: 0.7,
          gain: 0.3,
          attack: 0.08,
          wet: 0.15,
        });
        const lfo = b.ctx.createOscillator();
        const lg = b.ctx.createGain();
        lfo.frequency.value = 18;
        lg.gain.value = 150;
        lfo.connect(lg).connect(f.frequency);
        lfo.start();
        lfo.stop(b.ctx.currentTime + 1);
        noise({
          dur: 0.7,
          type: "lowpass",
          freq: 260,
          gain: 0.25,
          attack: 0.06,
          brown: true,
          wet: 0.05,
        });
        noise({
          at: 0.05,
          dur: 0.5,
          type: "highpass",
          freq: 4000,
          gain: 0.04,
          attack: 0.05,
          wet: 0.1,
        });
        break;
      }
      case "whoosh": {
        noise({
          dur: 0.38,
          freq: 350,
          to: 1400,
          q: 0.8,
          gain: 0.091,
          attack: 0.15,
          curve: "lin",
          wet: 0.15,
        });
        break;
      }
      case "flour": {
        // paper sack crinkles as it tips
        for (let i = 0; i < 9; i++)
          noise({
            at: r(0, 0.25),
            dur: 0.02,
            freq: r(2500, 6000),
            q: 1.2,
            gain: r(0.05, 0.1),
            wet: 0.1,
            pan: r(-0.3, 0.3),
          });
        // the dry hiss of powder pouring, fluttering as it falls
        const pour = noise({
          at: 0.18,
          dur: 1.15,
          type: "lowpass",
          freq: 1900,
          to: 900,
          gain: 0.13,
          attack: 0.15,
          curve: "lin",
          wet: 0.2,
        });
        const lfo = b.ctx.createOscillator();
        const lg = b.ctx.createGain();
        lfo.frequency.value = 9;
        lg.gain.value = 0.04;
        lfo.connect(lg).connect(pour.g.gain);
        lfo.start();
        lfo.stop(b.ctx.currentTime + 1.4);
        noise({
          at: 0.2,
          dur: 1.05,
          type: "lowpass",
          freq: 320,
          gain: 0.16,
          attack: 0.2,
          brown: true,
          curve: "lin",
          wet: 0.05,
        });
        // soft puffs as it lands in the bowl
        [0.55, 0.95].forEach((at) =>
          noise({
            at,
            dur: 0.28,
            type: "lowpass",
            freq: 650,
            gain: 0.12,
            attack: 0.02,
            brown: true,
            wet: 0.15,
          }),
        );
        break;
      }
      case "eggtap": {
        // shell on a ceramic rim: a tight knock and a short porcelain ring
        noise({ dur: 0.012, freq: 3000, q: 4, gain: 0.14, wet: 0.1 });
        voice({ freq: 2350, dur: 0.07, gain: 0.05, wet: 0.25 });
        voice({ freq: 3920, dur: 0.045, gain: 0.018, wet: 0.25 });
        voice({ freq: 620, to: 480, dur: 0.04, gain: 0.05, wet: 0.05 });
        break;
      }
      case "eggcrack": {
        // brittle shell fracturing: a cluster of tiny cracks and a dull knock
        for (let i = 0; i < 7; i++)
          noise({
            at: r(0, 0.06),
            dur: 0.006,
            freq: r(2500, 5500),
            q: 3,
            gain: r(0.1, 0.17),
            wet: 0.08,
          });
        voice({ freq: 420, to: 300, dur: 0.05, gain: 0.08, wet: 0.05 });
        noise({
          at: 0.03,
          dur: 0.12,
          freq: 1800,
          q: 1.5,
          gain: 0.05,
          attack: 0.01,
          wet: 0.1,
        });
        break;
      }
      case "eggplop": {
        // the egg sliding out and plopping into the bowl
        noise({
          dur: 0.12,
          freq: 900,
          to: 400,
          q: 2,
          gain: 0.05,
          attack: 0.04,
          wet: 0.1,
        });
        voice({
          at: 0.1,
          freq: 260,
          to: 110,
          dur: 0.16,
          gain: 0.16,
          wet: 0.15,
        });
        noise({
          at: 0.1,
          dur: 0.18,
          type: "lowpass",
          freq: 900,
          to: 250,
          gain: 0.1,
          wet: 0.15,
        });
        voice({
          at: 0.19,
          freq: 420,
          to: 200,
          dur: 0.08,
          gain: 0.06,
          wet: 0.2,
        });
        break;
      }
      case "butter": {
        // a dense block landing, then squashing
        voice({ freq: 110, to: 60, dur: 0.14, gain: 0.24, wet: 0.08 });
        noise({
          dur: 0.12,
          type: "lowpass",
          freq: 500,
          gain: 0.15,
          brown: true,
          wet: 0.05,
        });
        noise({
          at: 0.05,
          dur: 0.32,
          freq: 350,
          to: 900,
          q: 3,
          gain: 0.17,
          attack: 0.03,
          brown: true,
          wet: 0.1,
        });
        break;
      }
      case "melt": {
        // softening butter: faint, warm sizzle
        for (let i = 0; i < 30; i++)
          noise({
            at: r(0, 0.9),
            dur: 0.005,
            type: "highpass",
            freq: 3000,
            gain: r(0.02, 0.05),
            wet: 0.1,
            pan: r(-0.4, 0.4),
          });
        noise({
          dur: 0.95,
          freq: 5000,
          q: 0.7,
          gain: 0.018,
          attack: 0.2,
          curve: "lin",
          wet: 0.1,
        });
        break;
      }
      case "cube": {
        // a hard sugar cube hitting the bowl: sharp click, ceramic ring, grains
        noise({
          dur: 0.015,
          freq: r(3500, 4500),
          q: 6,
          gain: 0.27,
          wet: 0.15,
          pan: r(-0.3, 0.3),
        });
        voice({ freq: r(2900, 3300), dur: 0.09, gain: 0.063, wet: 0.3 });
        voice({ freq: r(5200, 5800), dur: 0.05, gain: 0.0216, wet: 0.3 });
        noise({
          at: 0.01,
          dur: 0.03,
          type: "highpass",
          freq: 6000,
          gain: 0.054,
          wet: 0.1,
        });
        break;
      }
      case "sieve": {
        // shaking a fine-mesh sieve: rattles with a metallic rim, powder falling
        for (let i = 0; i < 5; i++) {
          const at = i * 0.12;
          const p = i % 2 ? 0.25 : -0.25;
          noise({
            at,
            dur: 0.05,
            freq: 7000,
            q: 1.5,
            gain: 0.112,
            pan: p,
            wet: 0.15,
          });
          noise({
            at,
            dur: 0.08,
            freq: 3400,
            q: 25,
            gain: 0.048,
            pan: p,
            wet: 0.3,
          });
          noise({
            at,
            dur: 0.07,
            type: "lowpass",
            freq: 1500,
            gain: 0.08,
            pan: p,
            wet: 0.05,
          });
        }
        noise({
          at: 0.08,
          dur: 0.95,
          type: "lowpass",
          freq: 2200,
          to: 1500,
          gain: 0.08,
          attack: 0.15,
          curve: "lin",
          wet: 0.2,
        });
        break;
      }
      case "cherry": {
        voice({ freq: 300, to: 160, dur: 0.07, gain: 0.1, wet: 0.1 });
        noise({ dur: 0.04, type: "lowpass", freq: 1200, gain: 0.06, wet: 0.1 });
        break;
      }
      case "crush": {
        // muddler hits, the skins crunch, the fruit squelches, juice splatters
        voice({ freq: 95, to: 55, dur: 0.12, gain: 0.22, wet: 0.06 });
        for (let i = 0; i < 10; i++)
          noise({
            at: r(0, 0.08),
            dur: 0.008,
            freq: r(1200, 3500),
            q: 2,
            gain: r(0.06, 0.12),
            wet: 0.08,
          });
        noise({
          at: 0.02,
          dur: 0.28,
          freq: 400,
          to: 1400,
          q: 6,
          gain: 0.2,
          attack: 0.02,
          brown: true,
          wet: 0.1,
        });
        for (let i = 0; i < 6; i++) {
          const at = r(0.12, 0.45);
          const f = r(900, 1400);
          voice({
            at,
            freq: f,
            to: f * 0.6,
            dur: 0.03,
            gain: 0.05,
            wet: 0.2,
            pan: r(-0.6, 0.6),
          });
          noise({ at, dur: 0.015, freq: 2500, gain: 0.04, wet: 0.15 });
        }
        break;
      }
      case "fanfare": {
        // party popper bang, paper confetti fluttering down, sparkling chimes
        noise({
          dur: 0.08,
          type: "lowpass",
          freq: 3000,
          gain: 0.45,
          wet: 0.35,
        });
        voice({ freq: 140, to: 50, dur: 0.18, gain: 0.35, wet: 0.2 });
        for (let i = 0; i < 40; i++)
          noise({
            at: 0.08 + r(0, 1.3),
            dur: 0.02,
            type: "bandpass",
            freq: r(2500, 6000),
            q: 3,
            gain: r(0.02, 0.06) * (1 - i / 50),
            pan: r(-0.8, 0.8),
            wet: 0.3,
          });
        [1047, 1319, 1568, 2093, 2637].forEach((f, i) =>
          bellStrike(
            f,
            0.12 + i * 0.075,
            0.07,
            1.4,
            [1, 4.0],
            i % 2 ? 0.3 : -0.3,
          ),
        );
        break;
      }
    }
  } catch {
    /* audio unavailable */
  }
}

/** A sound that keeps going and follows a level (0 = silent, 1 = full). */
export type Ambience = { set: (level: number) => void; stop: () => void };

/**
 * Candle flames: a soft low roar with the odd crackle of the wick.
 * Or the oven: the gas catching with a "whumph", the fan and burner roar
 * rising with the heat, metal ticking as it expands.
 */
export function ambience(kind: "flame" | "oven"): Ambience {
  let level = 0;
  let nodes: { gain: GainNode; stop: () => void } | null = null;
  let timer = 0;
  let lit = false;

  const build = () => {
    const b = getBus();
    const t = b.ctx.currentTime;
    const gain = b.ctx.createGain();
    gain.gain.value = 0;
    send(gain, kind === "oven" ? 0.15 : 0.2);
    const srcs: AudioScheduledSourceNode[] = [];
    const loop = (
      buf: AudioBuffer,
      type: BiquadFilterType,
      freq: number,
      q: number,
      g: number,
    ) => {
      const s = b.ctx.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      const f = b.ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const gg = b.ctx.createGain();
      gg.gain.value = g;
      s.connect(f).connect(gg).connect(gain);
      s.start(t, Math.random());
      srcs.push(s);
      return { f, gg };
    };
    if (kind === "flame") {
      // the soft breathy roar of several small flames, gently wavering
      const { gg } = loop(b.brown, "lowpass", 380, 0.7, 0.5);
      loop(b.white, "bandpass", 1100, 0.6, 0.025);
      const lfo = b.ctx.createOscillator();
      const lg = b.ctx.createGain();
      lfo.frequency.value = 2.3;
      lg.gain.value = 0.18;
      lfo.connect(lg).connect(gg.gain);
      lfo.start();
      srcs.push(lfo);
    } else {
      // burner roar, convection fan whirr and its motor hum
      loop(b.brown, "lowpass", 300, 0.8, 0.55);
      const fan = loop(b.white, "bandpass", 520, 3, 0.05);
      const fanLfo = b.ctx.createOscillator();
      const fl = b.ctx.createGain();
      fanLfo.frequency.value = 7;
      fl.gain.value = 40;
      fanLfo.connect(fl).connect(fan.f.frequency);
      fanLfo.start();
      const hum = b.ctx.createOscillator();
      hum.type = "sawtooth";
      hum.frequency.value = 100;
      const hf = b.ctx.createBiquadFilter();
      hf.type = "lowpass";
      hf.frequency.value = 220;
      const hg = b.ctx.createGain();
      hg.gain.value = 0.035;
      hum.connect(hf).connect(hg).connect(gain);
      hum.start();
      srcs.push(fanLfo, hum);
    }
    // little random events: wick crackles / oven metal ticking
    const pop = () => {
      if (level > 0.05 && on()) {
        if (kind === "flame")
          noise({
            dur: 0.01,
            type: "highpass",
            freq: r(2500, 5000),
            gain: 0.04 * level,
            wet: 0.15,
            pan: r(-0.5, 0.5),
          });
        else
          noise({
            dur: 0.03,
            type: "bandpass",
            freq: r(2800, 4200),
            q: 25,
            gain: 0.05 * level,
            wet: 0.35,
            pan: r(-0.5, 0.5),
          });
      }
      timer = window.setTimeout(
        pop,
        kind === "flame" ? r(120, 700) : r(400, 1600),
      );
    };
    pop();
    nodes = {
      gain,
      stop: () => {
        window.clearTimeout(timer);
        const now = b.ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0, now, 0.15);
        srcs.forEach((s) => s.stop(now + 1));
        window.setTimeout(() => gain.disconnect(), 1200);
      },
    };
  };

  return {
    set(v) {
      const next = Math.max(0, Math.min(1, v));
      if (!on() || next < 0.01) {
        level = 0;
        if (nodes) {
          nodes.stop();
          nodes = null;
        }
        lit = false;
        return;
      }
      try {
        const b = getBus();
        if (b.ctx.state === "suspended") void b.ctx.resume();
        if (!nodes) build();
        // the gas catching as the oven first comes on
        if (kind === "oven" && !lit) {
          lit = true;
          noise({
            dur: 0.6,
            type: "lowpass",
            freq: 900,
            to: 200,
            gain: 0.35,
            attack: 0.03,
            brown: true,
            wet: 0.2,
          });
          voice({ freq: 70, to: 40, dur: 0.4, gain: 0.25, wet: 0.1 });
        }
        level = next;
        const peak = kind === "oven" ? 0.55 : 0.35;
        nodes!.gain.gain.setTargetAtTime(level * peak, b.ctx.currentTime, 0.12);
      } catch {
        /* audio unavailable */
      }
    },
    stop() {
      this.set(0);
    },
  };
}

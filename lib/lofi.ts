/**
 * Background café music: cozy, warm lo-fi for the bakery, synthesised with
 * WebAudio (no audio files, nothing to license).
 *
 * Soft electric-piano chords with a lazy strum and a gentle tape warble, a
 * quiet nylon-guitar pluck, round bass, a slow swung beat (muffled kick, soft
 * snare, brushed hats), a sparse vibraphone melody, vinyl crackle and a little
 * room reverb, all under a warm low-pass. 66 BPM, an 8-bar jazz progression.
 *
 * It follows the page: setScrollEnergy() (fed by scroll speed) brightens the
 * tone, brings in the hats and groove, and makes the melody chattier while the
 * visitor scrolls; when they stop it settles back to a soft, mellow loop.
 *
 * start() must be called from a user gesture (browser autoplay rules).
 */

const BPM = 66;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const VOLUME = 0.26;

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// Fmaj9 · Em7 · Dm9 · Cmaj9 · Bbmaj7 · Am7 · Gm9 · C9sus (voicings in MIDI)
const CHORDS: { root: number; notes: number[]; tones: number[] }[] = [
  { root: 41, notes: [57, 60, 64, 67], tones: [69, 72, 76, 79] },
  { root: 40, notes: [55, 59, 62, 67], tones: [67, 71, 74, 76] },
  { root: 38, notes: [57, 60, 64, 65], tones: [69, 72, 74, 77] },
  { root: 36, notes: [55, 59, 62, 64], tones: [67, 71, 74, 76] },
  { root: 46, notes: [57, 62, 65, 69], tones: [69, 70, 74, 77] },
  { root: 45, notes: [55, 60, 64, 67], tones: [69, 72, 76, 79] },
  { root: 43, notes: [58, 62, 65, 69], tones: [67, 70, 74, 77] },
  { root: 36, notes: [55, 58, 62, 65], tones: [67, 70, 72, 77] },
];

// Per 16th step of one bar.
const KICK = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0];
const SNARE = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
const HAT = [0.5, 0, 0, 0, 0.5, 0, 0, 0.15, 0.5, 0, 0, 0, 0.5, 0, 0, 0.2];
const GUITAR = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]; // off-beat plucks
// Where the vibraphone may play, and how likely.
const MELODY: Record<number, number> = { 2: 0.2, 6: 0.25, 10: 0.2 };

type Engine = {
  ctx: AudioContext;
  out: GainNode;
  bus: GainNode;
  noise: AudioBuffer;
  timer: number;
  next: number;
  step: number;
  lastNote: number;
  crackle?: AudioBufferSourceNode;
  /** Warm low-pass over the music; opens up while scrolling. */
  tone: BiquadFilterNode;
  /** Level of the hats and ghost notes; rises while scrolling. */
  groove: GainNode;
  /** 0 (still) … 1 (scrolling fast), smoothed. */
  energy: number;
  /** Slow pitch wobble (in cents) shared by the keys, like a worn tape. */
  wobble: GainNode;
};

let engine: Engine | null = null;
let playing = false;

function noiseBuffer(ctx: AudioContext, seconds: number) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function crackleBuffer(ctx: AudioContext) {
  const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    d[i] = (Math.random() * 2 - 1) * 0.012;
    if (Math.random() < 0.0003) d[i] = (Math.random() * 2 - 1) * 0.45;
  }
  return b;
}

/** Short decaying noise as a small-room reverb. */
function roomImpulse(ctx: AudioContext) {
  const len = ctx.sampleRate * 1.8;
  const b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++)
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  return b;
}

function build(): Engine {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0;
  // Warm, slightly dull top end that slowly breathes (tape "wow").
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1900;
  lp.Q.value = 0.5;
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.06;
  lfoGain.gain.value = 450;
  lfo.connect(lfoGain).connect(lp.frequency);
  lfo.start();
  const bus = ctx.createGain();
  const dry = ctx.createGain();
  dry.gain.value = 0.85;
  const verb = ctx.createConvolver();
  verb.buffer = roomImpulse(ctx);
  const wet = ctx.createGain();
  wet.gain.value = 0.3;
  bus.connect(dry).connect(lp);
  bus.connect(verb).connect(wet).connect(lp);
  lp.connect(out).connect(ctx.destination);
  const groove = ctx.createGain();
  groove.gain.value = 0.35;
  groove.connect(bus);
  const wob = ctx.createOscillator();
  const wobble = ctx.createGain();
  wob.frequency.value = 0.45;
  wobble.gain.value = 9;
  wob.connect(wobble);
  wob.start();
  return {
    wobble,
    tone: lp,
    groove,
    energy: 0,
    ctx,
    out,
    bus,
    noise: noiseBuffer(ctx, 1),
    timer: 0,
    next: 0,
    step: 0,
    lastNote: 72,
  };
}

/** Electric piano: two detuned voices + a soft bell "tine". */
function keys(e: Engine, freq: number, t: number, len: number, vel: number) {
  const { ctx } = e;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.02);
  g.gain.exponentialRampToValueAtTime(vel * 0.45, t + 0.5);
  g.gain.setValueAtTime(vel * 0.45, t + len);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len + 1);
  g.connect(e.bus);
  [
    { type: "triangle" as const, mult: 1, det: -5, lvl: 0.55 },
    { type: "sine" as const, mult: 1, det: 5, lvl: 0.6 },
    { type: "sine" as const, mult: 2, det: 0, lvl: 0.1 },
  ].forEach((v) => {
    const o = ctx.createOscillator();
    const vg = ctx.createGain();
    o.type = v.type;
    o.frequency.value = freq * v.mult;
    o.detune.value = v.det;
    e.wobble.connect(o.detune); // tape warble
    o.onended = () => e.wobble.disconnect(o.detune);
    vg.gain.value = v.lvl;
    o.connect(vg).connect(g);
    o.start(t);
    o.stop(t + len + 1.1);
  });
}

/** Soft nylon-string pluck. */
function guitar(e: Engine, freq: number, t: number, vel: number) {
  const { ctx } = e;
  const f = ctx.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.setValueAtTime(2400, t);
  f.frequency.exponentialRampToValueAtTime(600, t + 0.5);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.value = freq;
  o.connect(f).connect(g).connect(e.bus);
  o.start(t);
  o.stop(t + 1.05);
}

function bass(e: Engine, freq: number, t: number, len: number) {
  const { ctx } = e;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.34, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.1, t + 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(e.bus);
  o.start(t);
  o.stop(t + len + 0.05);
}

/** Vibraphone: bell-like with a slow tremolo. */
function vibes(e: Engine, freq: number, t: number, len: number, vel: number) {
  const { ctx } = e;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  const trem = ctx.createGain();
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  lfo.frequency.value = 4.5;
  depth.gain.value = 0.25;
  trem.gain.value = 0.75;
  lfo.connect(depth).connect(trem.gain);
  g.connect(trem).connect(e.bus);
  [
    { mult: 1, lvl: 1 },
    { mult: 4, lvl: 0.1 },
  ].forEach((p) => {
    const o = ctx.createOscillator();
    const pg = ctx.createGain();
    o.type = "sine";
    o.frequency.value = freq * p.mult;
    pg.gain.setValueAtTime(p.lvl, t);
    pg.gain.exponentialRampToValueAtTime(0.0001, t + len / p.mult + 0.05);
    o.connect(pg).connect(g);
    o.start(t);
    o.stop(t + len + 0.05);
  });
  lfo.start(t);
  lfo.stop(t + len + 0.05);
}

/** Muffled lo-fi kick. */
function kick(e: Engine, t: number) {
  const { ctx } = e;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(110, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.2);
  g.gain.setValueAtTime(0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  o.connect(g).connect(e.bus);
  o.start(t);
  o.stop(t + 0.42);
}

function noiseHit(
  e: Engine,
  t: number,
  type: BiquadFilterType,
  freq: number,
  level: number,
  len: number,
  dest: AudioNode = e.bus,
) {
  const { ctx } = e;
  const s = ctx.createBufferSource();
  s.buffer = e.noise;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(level, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(dest);
  s.start(t, Math.random() * 0.5);
  s.stop(t + len + 0.02);
}

/** Next melody note: a chord tone close to the last one, for smooth lines. */
function melodyNote(e: Engine, tones: number[]) {
  const near = tones
    .map((n) => ({ n, d: Math.abs(n - e.lastNote) + Math.random() * 4 }))
    .sort((a, b) => a.d - b.d);
  const pick = near[Math.random() < 0.7 ? 0 : 1].n;
  e.lastNote = pick;
  return pick;
}

/** Schedules one 16th-note step. */
function schedule(e: Engine, step: number, t: number) {
  const s16 = step % 16;
  const barIndex = Math.floor(step / 16);
  const chord = CHORDS[barIndex % CHORDS.length];

  if (s16 === 0) {
    // Lazy strum on the electric piano.
    chord.notes.forEach((n, i) =>
      keys(e, midi(n), t + i * 0.03, BAR * 0.95, 0.06),
    );
    bass(e, midi(chord.root), t, BEAT * 1.8);
  }
  if (s16 === 10) bass(e, midi(chord.root + 7), t, BEAT * 1.2);
  if (GUITAR[s16])
    chord.notes
      .slice(1)
      .forEach((n, i) => guitar(e, midi(n + 12), t + i * 0.02, 0.025));
  // Extra off-beat guitar while scrolling.
  if (s16 === 3 && e.energy > 0.25)
    chord.notes
      .slice(1)
      .forEach((n, i) => guitar(e, midi(n + 12), t + i * 0.02, 0.02));

  if (KICK[s16]) kick(e, t);
  if (SNARE[s16]) noiseHit(e, t, "bandpass", 1300, 0.06, 0.24);
  // Hats (and ghost hats on the off-16ths) live on the groove bus, which
  // swells while the visitor scrolls.
  if (HAT[s16])
    noiseHit(e, t, "highpass", 6500, 0.03 * HAT[s16], 0.06, e.groove);
  else if (s16 % 2 === 0)
    noiseHit(e, t, "highpass", 7000, 0.012, 0.04, e.groove);
  // A soft rim-click on the "and" of 3 when the page is moving.
  if (s16 === 11 && e.energy > 0.35)
    noiseHit(e, t, "bandpass", 2600, 0.05, 0.04, e.groove);

  // Vibraphone: sparse, and rests every 4th bar so it breathes.
  const chance = (MELODY[s16] ?? 0) * (1 + e.energy * 1.5);
  if (chance && barIndex % 4 !== 3 && Math.random() < chance)
    vibes(e, midi(melodyNote(e, chord.tones)), t, BEAT * 2.6, 0.04);
}

function tick() {
  const e = engine;
  if (!e) return;
  const sixteenth = BEAT / 4;
  while (e.next < e.ctx.currentTime + 0.15) {
    // Lo-fi swing: off-16ths land late, for a laid-back feel.
    const swing = e.step % 2 === 1 ? sixteenth * 0.2 : 0;
    schedule(e, e.step, e.next + swing);
    e.next += sixteenth;
    e.step++;
  }
}

/**
 * Start (or resume) the music with a slow fade-in. Call from a user gesture.
 * Resolves true once sound is actually running.
 */
export async function startLofi(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (playing) return true;
  if (!engine) engine = build();
  const e = engine;
  await e.ctx.resume().catch(() => {});
  if (e.ctx.state !== "running" || playing) return playing;
  playing = true;
  if (!e.crackle) {
    e.crackle = e.ctx.createBufferSource();
    e.crackle.buffer = crackleBuffer(e.ctx);
    e.crackle.loop = true;
    e.crackle.connect(e.bus);
    e.crackle.start();
  }
  e.next = e.ctx.currentTime + 0.1;
  window.clearInterval(e.timer);
  e.timer = window.setInterval(tick, 25);
  const now = e.ctx.currentTime;
  e.out.gain.cancelScheduledValues(now);
  e.out.gain.setValueAtTime(e.out.gain.value, now);
  e.out.gain.linearRampToValueAtTime(VOLUME, now + 3);
  return true;
}

/** Fade out and pause. */
export function stopLofi() {
  const e = engine;
  if (!e || !playing) return;
  playing = false;
  window.clearInterval(e.timer);
  const now = e.ctx.currentTime;
  e.out.gain.cancelScheduledValues(now);
  e.out.gain.setValueAtTime(e.out.gain.value, now);
  e.out.gain.linearRampToValueAtTime(0, now + 0.8);
  window.setTimeout(() => {
    if (!playing) void e.ctx.suspend();
  }, 900);
}

export const isLofiPlaying = () => playing;

/**
 * How lively the music is: 0 = still (soft, mellow), 1 = scrolling fast
 * (brighter, fuller groove, chattier melody). Changes glide smoothly.
 */
export function setScrollEnergy(value: number) {
  const e = engine;
  if (!e || !playing) return;
  const v = Math.max(0, Math.min(1, value));
  e.energy = v;
  const now = e.ctx.currentTime;
  e.tone.frequency.setTargetAtTime(1800 + v * 1700, now, 0.4);
  e.groove.gain.setTargetAtTime(0.35 + v * 0.75, now, 0.5);
}

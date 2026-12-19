/*
 * Sound13 - the synthesised sound layer for "The 13th Sign".
 *
 * Everything you hear is generated in code: no audio files, no samples, no
 * downloads, no dependencies.  Plain ES2020, exposes window.Sound13.
 *
 *   engines   : AudioWorklet (falls back to a PeriodicWave oscillator bank)
 *   vehicle   : tyre roll / scrub / squeal, wind, wet hiss, tunnel reverb,
 *               collisions, pass-by whoosh
 *   on foot   : footsteps (wood, carpet, stone, wet), doors, cloth, phone,
 *               UI, fireplace, room tone
 *   music     : four original generative cues with intro / loop / outro,
 *               crossfades and a "heard through a wall" filter
 *   mixer     : master / music / effects / dialogue buses, ducking, scenes
 *
 * See README.md for the API.  Section index (search for "// ==== "):
 *   1 utilities and offline DSP      5 one-shot and loop renderers
 *   2 engine definitions and tables  6 instance (mixer, engines, vehicle, fx)
 *   3 engine worklet                 7 music
 *   4 reverb impulses                8 scenes, facade, start on gesture
 */
(function (global) {
'use strict';

// ==== 1 utilities and offline DSP ==========================================
const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const dB = (x) => Math.pow(10, x / 20);
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// xorshift32: deterministic so that every render of a sound is identical.
function rng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  const f = function () {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  f.range = (a, b) => a + (b - a) * f();
  f.bi = () => f() * 2 - 1;
  f.pick = (arr) => arr[Math.min(arr.length - 1, (f() * arr.length) | 0)];
  return f;
}

// RBJ biquad, transposed direct form 2.
function Biquad(type, f, q, sr, gainDb) {
  this.z1 = 0; this.z2 = 0;
  this.set(type, f, q, sr, gainDb);
}
Biquad.prototype.set = function (type, f, q, sr, gainDb) {
  const w = TAU * clamp(f, 5, sr * 0.49) / sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * (q || 0.707));
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else { // peaking
    const A = Math.pow(10, (gainDb || 0) / 40);
    b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A;
  }
  this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
  return this;
};
Biquad.prototype.run = function (x) {
  const y = this.b0 * x + this.z1;
  this.z1 = this.b1 * x - this.a1 * y + this.z2;
  this.z2 = this.b2 * x - this.a2 * y;
  return y;
};

// In-place inverse FFT (radix 2), unnormalised.
function ifft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = TAU / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

// ---- building blocks for sounds rendered straight into Float32Arrays ----
// Filtered noise burst with a fast attack and exponential decay.
function noiseBurst(sr, dur, rnd, o) {
  const n = Math.max(8, (dur * sr) | 0), out = new Float32Array(n);
  const type = o.type || 'bp', q = o.q || 1, att = Math.max(0.0003, o.attack || 0.001), dec = o.decay || 0.05, g = o.gain == null ? 1 : o.gain;
  const f0 = o.f || 1000, f1 = o.f1 || f0, sweep = o.sweep || dur * 0.5;
  const bq = new Biquad(type, f0, q, sr), bq2 = o.poles === 4 ? new Biquad(type, f0, q, sr) : null;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    if (f1 !== f0 && (i & 15) === 0) {
      const f = f1 + (f0 - f1) * Math.exp(-t / sweep);
      bq.set(type, f, q, sr); if (bq2) bq2.set(type, f, q, sr);
    }
    let v = bq.run(rnd.bi()); if (bq2) v = bq2.run(v);
    out[i] = v * g * Math.min(1, t / att) * Math.exp(-t / dec);
  }
  return out;
}
// Sine (or richer) tone whose pitch falls from f to f1; the classic drum body.
function tone(sr, dur, o) {
  const n = Math.max(8, (dur * sr) | 0), out = new Float32Array(n);
  const f = o.f || 100, f1 = o.f1 == null ? f : o.f1, sweep = o.sweep || 0.03, att = Math.max(0.0003, o.attack || 0.001), dec = o.decay || 0.1;
  const g = o.gain == null ? 1 : o.gain, h2 = o.h2 || 0, h3 = o.h3 || 0, fm = o.fm || 0, fmRatio = o.fmRatio || 2, fmDecay = o.fmDecay || dec;
  let ph = o.phase || 0, mph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, fr = f1 + (f - f1) * Math.exp(-t / sweep);
    ph += fr / sr; mph += fr * fmRatio / sr;
    const p = TAU * ph + (fm ? fm * Math.exp(-t / fmDecay) * Math.sin(TAU * mph) : 0);
    let v = Math.sin(p);
    if (h2) v += h2 * Math.sin(2 * p);
    if (h3) v += h3 * Math.sin(3 * p);
    out[i] = v * g * Math.min(1, t / att) * Math.exp(-t / dec);
  }
  return out;
}
// Sum of damped sines: struck wood, metal latches, glass.
function modal(sr, dur, modes, attack) {
  const n = Math.max(8, (dur * sr) | 0), out = new Float32Array(n), att = Math.max(0.0002, attack || 0.0005);
  for (const m of modes) {
    const w = TAU * m.f / sr, k = Math.exp(-1 / (m.d * sr));
    let a = m.g, ph = m.p || 0;
    for (let i = 0; i < n; i++) { out[i] += a * Math.sin(ph); ph += w; a *= k; }
  }
  for (let i = 0; i < n; i++) { const t = i / sr; if (t >= att) break; out[i] *= t / att; }
  return out;
}
function place(dst, src, atSec, sr, gain) {
  const o = Math.max(0, Math.round(atSec * sr)), g = gain == null ? 1 : gain;
  const n = Math.min(src.length, dst.length - o);
  for (let i = 0; i < n; i++) dst[o + i] += src[i] * g;
  return dst;
}
function softclip(buf, drive) {
  const d = drive || 1, k = 1 / Math.tanh(d);
  for (let i = 0; i < buf.length; i++) buf[i] = Math.tanh(buf[i] * d) * k;
  return buf;
}
function peakOf(buf) { let p = 0; for (let i = 0; i < buf.length; i++) { const a = Math.abs(buf[i]); if (a > p) p = a; } return p; }
// Remove DC, fade both ends to exactly zero and (optionally) normalise.
function finish(buf, sr, o) {
  o = o || {};
  const hp = new Biquad('hp', o.hp || 28, 0.707, sr);
  for (let i = 0; i < buf.length; i++) buf[i] = hp.run(buf[i]);
  const fi = Math.min(buf.length >> 1, Math.round((o.fadeIn == null ? 0.0006 : o.fadeIn) * sr));
  const fo = Math.min(buf.length >> 1, Math.round((o.fadeOut || 0.012) * sr));
  for (let i = 0; i < fi; i++) buf[i] *= i / fi;
  for (let i = 0; i < fo; i++) { const x = i / fo; buf[buf.length - 1 - i] *= x * x * (3 - 2 * x); }
  if (o.peak) { const p = peakOf(buf); if (p > 0) { const k = o.peak / p; for (let i = 0; i < buf.length; i++) buf[i] *= k; } }
  return buf;
}
// Schroeder reverb used to put a little room around rendered drum breaks.
function smallRoom(buf, sr, mix, size) { const out = new Float32Array(buf.length); makeRoom(sr, mix, size)(buf, out, 0, buf.length); return out; }
// the same as a running process: room(input, output, from, to)
function makeRoom(sr, mix, size) {
  const sz = size || 1, combs = [1557, 1617, 1491, 1422].map((d) => ({ d: Math.round(d * sz * sr / 44100), b: null, i: 0, lp: 0 }));
  const alls = [225, 556].map((d) => ({ d: Math.round(d * sr / 44100), b: null, i: 0 }));
  for (const c of combs) c.b = new Float32Array(c.d);
  for (const a of alls) a.b = new Float32Array(a.d);
  const fb = 0.72, damp = 0.35;
  return (buf, out, from, to) => { for (let i = from; i < to; i++) {
    const x = buf[i]; let s = 0;
    for (const c of combs) {
      const y = c.b[c.i]; c.lp = y * (1 - damp) + c.lp * damp; c.b[c.i] = x + c.lp * fb; if (++c.i >= c.d) c.i = 0; s += y;
    }
    s *= 0.25;
    for (const a of alls) { const y = a.b[a.i]; const v = s + y * 0.5; a.b[a.i] = v; if (++a.i >= a.d) a.i = 0; s = y - v * 0.5; }
    out[i] = x * (1 - mix) + s * mix;
  } };
}
// Make a noise bed loop seamlessly: the head is crossfaded with what follows the tail.
function seamless(raw, len, xfade) {
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) out[i] = raw[i];
  for (let i = 0; i < xfade; i++) {
    const t = i / xfade, a = Math.sin(t * Math.PI / 2), b = Math.cos(t * Math.PI / 2);
    out[i] = raw[i] * a + raw[len + i] * b;
  }
  return out;
}
function coloredNoise(sr, n, rnd, kind) {
  const out = new Float32Array(n);
  if (kind === 'brown') { let y = 0; for (let i = 0; i < n; i++) { y = (y + 0.02 * rnd.bi()) * 0.998; out[i] = y * 3.5; } }
  else if (kind === 'pink') { // Paul Kellet's economy filter
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = rnd.bi();
      b0 = 0.99765 * b0 + w * 0.0990460; b1 = 0.96300 * b1 + w * 0.2965164; b2 = 0.57000 * b2 + w * 1.0526913;
      out[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22;
    }
  } else for (let i = 0; i < n; i++) out[i] = rnd.bi();
  return out;
}

// ==== 2 engine definitions and tables ======================================
// Every engine is described physically: where in the 720 degree cycle each
// cylinder fires (off, 0..1), which exhaust bank it feeds, how unequal the
// pipes are (tau, milliseconds of extra travel) and which fixed resonances the
// exhaust and intake have.  The sound follows from that; nothing is sampled.
//
//  pulse  [soft corner, soft slope, sharp corner, sharp slope] in half orders:
//         a single cylinder's pressure pulse at closed and at wide open throttle
//  res    exhaust resonators {f Hz, q, g}; intake {f, q, g}
const ENGINES = {
  // Air-cooled flat six, red 911.  Even 120 degree firing puts almost all the
  // energy on the 3rd engine order and its multiples; the two three-cylinder
  // banks have unequal pipes so orders 1.5 and 4.5 leak through: the howl.
  flat6: {
    label: 'Air-cooled flat six (911)', idle: 880, redline: 7000,
    cyl: [0, 1, 2, 3, 4, 5].map((i) => ({ off: i / 6, bank: i & 1, g: [1, 0.9, 1.03, 0.87, 0.98, 0.9][i], tau: [0, 0.55, 0.2, 0.9, 0.1, 0.7][i] })),
    pulse: [3.0, 2.0, 9.5, 1.55],
    res: [{ f: 96, q: 1.5, g: 0.8 }, { f: 300, q: 2.2, g: 0.85 }, { f: 610, q: 3.0, g: 0.6 }, { f: 1180, q: 3.6, g: 0.55 }, { f: 2350, q: 2.6, g: 0.3 }],
    dry: 0.5, drive: 1.5, exGain: 0.62, lp0: 950, lp1: 5600,
    intake: [{ f: 470, q: 1.5, g: 1 }, { f: 1280, q: 2.4, g: 0.8 }], inGain: 0.3, rasp: 3.2, bias: 0.4,
    nx: { f: 1750, q: 0.7, g: 0.5 }, ni: { f: 3300, q: 0.9, g: 0.42 },
    tick: 0.06, fan: { order: 18.4, g: 0.013 }, rattle: 0,
    jit: 0.05, jitIdle: 0.12, lvIdle: 0.3, width: 0.22,
    crackle: 0.24, crackleMin: 2600, popGain: 1.5, cutMs: 120, blipMs: 170, cutLvl: 0.3,
  },
  // Ducati 90 degree V twin: fires at 0 and 270 degrees, then waits 450.  The
  // lopsided pulse pair gives strong half orders; a dry clutch rattles at idle.
  vtwin: {
    label: 'Ducati 90 degree V-twin', idle: 1150, redline: 10500,
    cyl: [{ off: 0, bank: 0, g: 1, tau: 0 }, { off: 0.375, bank: 1, g: 0.93, tau: 0.35 }],
    pulse: [2.5, 2.0, 7.0, 1.5],
    res: [{ f: 84, q: 1.9, g: 1.15 }, { f: 168, q: 2.4, g: 1.05 }, { f: 335, q: 2.6, g: 0.85 }, { f: 790, q: 2.4, g: 0.45 }, { f: 1700, q: 2.0, g: 0.28 }],
    dry: 0.55, drive: 1.7, exGain: 0.6, lp0: 800, lp1: 5200,
    intake: [{ f: 215, q: 1.6, g: 1 }, { f: 650, q: 2.0, g: 0.7 }], inGain: 0.34, rasp: 2.6, bias: 0.35,
    nx: { f: 1500, q: 0.7, g: 0.55 }, ni: { f: 2800, q: 0.8, g: 0.4 },
    tick: 0.05, fan: null, rattle: 0.7,
    jit: 0.06, jitIdle: 0.2, lvIdle: 0.34, width: 0.25,
    crackle: 0.3, crackleMin: 3000, popGain: 1.6, cutMs: 60, blipMs: 150, cutLvl: 0.25,
  },
  // Generic litre-class inline four: even firing on the 2nd order, 13000 rpm,
  // airbox howl in the upper mid range.
  inline4: {
    label: 'Inline-four superbike', idle: 1250, redline: 13000,
    cyl: [0, 0.5, 0.75, 0.25].map((off, i) => ({ off, bank: 0, g: [1, 0.95, 1.03, 0.92][i], tau: [0, 0.14, 0.3, 0.22][i] })),
    pulse: [4.0, 2.0, 12.0, 1.5],
    res: [{ f: 140, q: 1.5, g: 0.6 }, { f: 430, q: 2.5, g: 0.78 }, { f: 910, q: 3.0, g: 0.72 }, { f: 1900, q: 3.4, g: 0.6 }, { f: 3600, q: 3.0, g: 0.36 }],
    dry: 0.45, drive: 1.5, exGain: 0.62, lp0: 1300, lp1: 7000,
    intake: [{ f: 720, q: 2.5, g: 1 }, { f: 1650, q: 3.0, g: 0.9 }], inGain: 0.36, rasp: 3.0, bias: 0.3,
    nx: { f: 2400, q: 0.7, g: 0.5 }, ni: { f: 4200, q: 0.9, g: 0.46 },
    tick: 0.05, fan: null, rattle: 0,
    jit: 0.04, jitIdle: 0.1, lvIdle: 0.28, width: 0,
    crackle: 0.07, crackleMin: 4500, popGain: 1.2, cutMs: 55, blipMs: 140, cutLvl: 0.25,
  },
  // Cross-plane V8 for rivals: each bank fires unevenly (L R R L R L L R), so
  // with unequal banks the low half orders rumble under the 4th-order note.
  v8: {
    label: 'Cross-plane V8', idle: 760, redline: 6800,
    cyl: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ off: i / 8, bank: [0, 1, 1, 0, 1, 0, 0, 1][i], g: [1, 0.88, 0.9, 0.97, 0.86, 1.03, 0.95, 0.88][i], tau: [0, 0.6, 0.7, 0.15, 0.5, 0.1, 0.2, 0.65][i] })),
    pulse: [2.4, 2.0, 6.5, 1.6],
    res: [{ f: 62, q: 1.8, g: 1.2 }, { f: 126, q: 2.0, g: 1.0 }, { f: 262, q: 2.2, g: 0.72 }, { f: 570, q: 2.5, g: 0.46 }, { f: 1320, q: 2.0, g: 0.3 }],
    dry: 0.5, drive: 1.8, exGain: 0.6, lp0: 750, lp1: 4600,
    intake: [{ f: 330, q: 1.5, g: 1 }, { f: 880, q: 2.0, g: 0.6 }], inGain: 0.26, rasp: 2.6, bias: 0.4,
    nx: { f: 1400, q: 0.7, g: 0.55 }, ni: { f: 2600, q: 0.8, g: 0.36 },
    tick: 0.04, fan: null, rattle: 0,
    jit: 0.06, jitIdle: 0.16, lvIdle: 0.34, width: 0.3,
    crackle: 0.2, crackleMin: 2500, popGain: 1.5, cutMs: 130, blipMs: 180, cutLvl: 0.3,
  },
  // Two extras for the roster (same model, different data).
  // Flat-plane V8 (Italian exotics): two inline fours, a hard-edged scream.
  v8flat: {
    label: 'Flat-plane V8', idle: 950, redline: 8600,
    cyl: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ off: i / 8, bank: i & 1, g: [1, 0.9, 1.02, 0.88, 0.97, 0.92, 1.0, 0.86][i], tau: [0, 0.4, 0.15, 0.55, 0.05, 0.5, 0.2, 0.6][i] })),
    pulse: [3.2, 2.0, 11.0, 1.5],
    res: [{ f: 110, q: 1.6, g: 0.8 }, { f: 340, q: 2.2, g: 0.8 }, { f: 760, q: 3.0, g: 0.7 }, { f: 1500, q: 3.4, g: 0.62 }, { f: 3000, q: 2.8, g: 0.36 }],
    dry: 0.45, drive: 1.6, exGain: 0.6, lp0: 1100, lp1: 6600,
    intake: [{ f: 560, q: 2.0, g: 1 }, { f: 1450, q: 2.6, g: 0.8 }], inGain: 0.32, rasp: 3.0, bias: 0.35,
    nx: { f: 2000, q: 0.7, g: 0.5 }, ni: { f: 3600, q: 0.9, g: 0.4 },
    tick: 0.05, fan: null, rattle: 0,
    jit: 0.04, jitIdle: 0.1, lvIdle: 0.3, width: 0.2,
    crackle: 0.26, crackleMin: 3200, popGain: 1.5, cutMs: 90, blipMs: 150, cutLvl: 0.28,
  },
  // V12: twelve even pulses, the smoothest and highest-pitched of the cars.
  v12: {
    label: 'V12', idle: 850, redline: 7600,
    cyl: Array.from({ length: 12 }, (_, i) => ({ off: i / 12, bank: i & 1, g: 0.86 + 0.14 * Math.abs(Math.sin(i * 2.4)), tau: (i & 1) * 0.25 + 0.05 * (i % 3) })),
    pulse: [3.0, 2.0, 9.0, 1.6],
    res: [{ f: 100, q: 1.5, g: 0.8 }, { f: 290, q: 2.0, g: 0.8 }, { f: 640, q: 2.8, g: 0.66 }, { f: 1300, q: 3.2, g: 0.55 }, { f: 2600, q: 2.6, g: 0.3 }],
    dry: 0.45, drive: 1.4, exGain: 0.5, lp0: 1000, lp1: 6000,
    intake: [{ f: 500, q: 1.8, g: 1 }, { f: 1350, q: 2.4, g: 0.7 }], inGain: 0.28, rasp: 2.6, bias: 0.3,
    nx: { f: 1900, q: 0.7, g: 0.45 }, ni: { f: 3400, q: 0.9, g: 0.36 },
    tick: 0.04, fan: null, rattle: 0,
    jit: 0.035, jitIdle: 0.08, lvIdle: 0.3, width: 0.2,
    crackle: 0.16, crackleMin: 3000, popGain: 1.3, cutMs: 110, blipMs: 160, cutLvl: 0.3,
  },
};

const TABLE_N = 4096;                      // samples per engine cycle
const TABLE_LEVELS = [512, 256, 128, 64];  // highest half order kept per level
const tableCache = {};

// Complex spectrum of one cylinder's pulse, h(t) = t^(n-1) e^(-t/T): 1/(1+ik/kc)^n.
function pulseHarmonic(k, kc, n) {
  const x = k / kc;
  return [Math.pow(1 + x * x, -n / 2), -n * Math.atan(x)];
}
// Band-limited single-cylinder wavetables: 4 levels x {soft, sharp}, each with a
// guard sample, in one Float32Array.  The worklet reads one table per cylinder.
function engineTables(type) {
  if (tableCache[type]) return tableCache[type];
  const def = ENGINES[type], N = TABLE_N, stride = N + 1;
  const out = new Float32Array(TABLE_LEVELS.length * 2 * stride);
  const norm = [1, 1];
  for (let l = 0; l < TABLE_LEVELS.length; l++) {
    for (let t = 0; t < 2; t++) {
      const K = TABLE_LEVELS[l], kc = def.pulse[t * 2], sl = def.pulse[t * 2 + 1];
      const re = new Float64Array(N), im = new Float64Array(N);
      for (let k = 1; k <= K; k++) {
        const h = pulseHarmonic(k, kc, sl);
        let m = h[0] / 2;
        const edge = (K - k) / (K * 0.15);              // raised-cosine taper on the top 15 %
        if (edge < 1) m *= 0.5 - 0.5 * Math.cos(Math.PI * edge);
        re[k] = m * Math.cos(h[1]); im[k] = m * Math.sin(h[1]);
        re[N - k] = re[k]; im[N - k] = -im[k];
      }
      ifft(re, im);
      if (l === 0) { let p = 0; for (let i = 0; i < N; i++) p = Math.max(p, Math.abs(re[i])); norm[t] = 1 / p; }
      const o = (l * 2 + t) * stride;
      for (let i = 0; i < N; i++) out[o + i] = re[i] * norm[t];
      out[o + N] = out[o];
    }
  }
  return (tableCache[type] = out);
}
// The same spectrum summed over all cylinders, as PeriodicWave coefficients for
// the fallback (no AudioWorklet) engine.
function engineWaveCoeffs(type, timbre, K) {
  const def = ENGINES[type], real = new Float32Array(K + 1), imag = new Float32Array(K + 1);
  const kc = def.pulse[timbre * 2], sl = def.pulse[timbre * 2 + 1];
  let peak = 0;
  for (let k = 1; k <= K; k++) {
    const h = pulseHarmonic(k, kc, sl);
    let cr = 0, ci = 0;
    for (const c of def.cyl) { const a = h[1] - TAU * k * c.off; cr += c.g * h[0] * Math.cos(a); ci += c.g * h[0] * Math.sin(a); }
    real[k] = cr; imag[k] = -ci; peak += Math.hypot(cr, ci);
  }
  return { real, imag, peak };
}

// ==== 3 engine worklet =====================================================
// This function is never called on the main thread: its source text becomes the
// AudioWorklet module (loaded from a data: URL so it works from file://).
function engineWorklet() {
  const TAU = 6.283185307179586;
  class BQ {
    constructor() { this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0; this.z1 = 0; this.z2 = 0; }
    bp(f, q) {
      const w = TAU * Math.min(f, sampleRate * 0.45) / sampleRate, al = Math.sin(w) / (2 * q), a0 = 1 + al;
      this.b0 = al / a0; this.b1 = 0; this.b2 = -al / a0; this.a1 = -2 * Math.cos(w) / a0; this.a2 = (1 - al) / a0; return this;
    }
    lp(f, q) {
      const w = TAU * Math.min(f, sampleRate * 0.45) / sampleRate, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
      this.b1 = (1 - c) / a0; this.b0 = this.b2 = this.b1 / 2; this.a1 = -2 * c / a0; this.a2 = (1 - al) / a0; return this;
    }
    run(x) {
      const y = this.b0 * x + this.z1;
      this.z1 = this.b1 * x - this.a1 * y + this.z2;
      this.z2 = this.b2 * x - this.a2 * y;
      return y;
    }
  }
  const sat = (x) => (x > 3 ? 1 : x < -3 ? -1 : x * (27 + x * x) / (27 + 9 * x * x));

  class Engine13 extends AudioWorkletProcessor {
    static get parameterDescriptors() {
      return [
        { name: 'rpm', defaultValue: 900, minValue: 0, maxValue: 20000, automationRate: 'k-rate' },
        { name: 'throttle', defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
        { name: 'load', defaultValue: 0, minValue: -1, maxValue: 1, automationRate: 'k-rate' },
        { name: 'pitch', defaultValue: 1, minValue: 0.25, maxValue: 4, automationRate: 'k-rate' },
        { name: 'gain', defaultValue: 1, minValue: 0, maxValue: 4, automationRate: 'k-rate' },
      ];
    }
    constructor(options) {
      super();
      const o = options.processorOptions, d = this.d = o.def, nc = this.nc = d.cyl.length;
      this.tab = o.tables; this.N = o.N; this.stride = o.N + 1; this.nLevels = o.levels;
      this.off = new Float64Array(nc); this.tau = new Float64Array(nc); this.base = new Float64Array(nc);
      this.bank = new Uint8Array(nc); this.g = new Float64Array(nc); this.gT = new Float64Array(nc); this.pp = new Float64Array(nc);
      for (let c = 0; c < nc; c++) {
        this.off[c] = d.cyl[c].off; this.tau[c] = d.cyl[c].tau * 0.001; this.base[c] = d.cyl[c].g;
        this.bank[c] = d.cyl[c].bank; this.g[c] = this.gT[c] = d.cyl[c].g; this.pp[c] = 0;
      }
      this.res = d.res.map((r) => new BQ().bp(r.f, r.q)); this.rg = d.res.map((r) => r.g);
      this.inA = new BQ().bp(d.intake[0].f, d.intake[0].q); this.inB = new BQ().bp(d.intake[1].f, d.intake[1].q);
      this.exLP = new BQ().lp(d.lp0, 0.7); this.inLP = new BQ().lp(5200, 0.7);
      this.nx = new BQ().bp(d.nx.f, d.nx.q); this.ni = new BQ().bp(d.ni.f, d.ni.q);
      this.tk = new BQ().bp(3800, 1.2); this.sideLP = new BQ().lp(900, 0.7);
      this.popA = new BQ().bp(1900, 0.8);
      this.rr = [new BQ().bp(2150, 14), new BQ().bp(3420, 18), new BQ().bp(5150, 16)];
      this.rpm = d.idle; this.thr = 0; this.load = 0; this.gn = 0; this.lv = 0; this.tim = 0; this.ik = 0;
      this.nxg = 0; this.nig = 0; this.fanG = 0; this.ratA = 0; this.ph = 0; this.phF = 0; this.wob = 0;
      this.mw = 0; this.lvl = 0; this.s1 = (o.seed | 0) || 0x1234567; this.s2 = ((o.seed | 0) ^ 0x5bd1e995) || 0x7654321;
      this.popE = 0; this.tickE = 0; this.ratE = 0; this.liftE = 0; this.thrPeak = 0; this.ov = 0;
      this.cutN = 0; this.blipN = 0; this.limT = 0; this.limCut = false; this.wasCut = false;
      this.dcx = 0; this.dcy = 0; this.alive = true; this.t = 0;
      this.clean = false;       // test switch: removes every random component
      this.port.onmessage = (e) => {
        const m = e.data;
        if (m.shift) this.shift(m.shift);
        if (m.clean != null) this.clean = !!m.clean;
        if (m.stop) this.alive = false;
      };
    }
    // Up-shift: a short ignition cut.  Down-shift: a throttle blip.
    shift(dir) {
      if (dir > 0) this.cutN = Math.round(this.d.cutMs * 0.001 * sampleRate);
      else this.blipN = Math.round(this.d.blipMs * 0.001 * sampleRate);
    }
    process(inputs, outputs, P) {
      const out = outputs[0], L = out[0], R = out.length > 1 ? out[1] : null, n = L.length;
      const d = this.d, isr = 1 / sampleRate, bt = n * isr, clean = this.clean;
      const N = this.N, stride = this.stride, tab = this.tab, nc = this.nc;
      const off = this.off, tau = this.tau, base = this.base, bank = this.bank, g = this.g, gT = this.gT, pp = this.pp;
      const rpmT = Math.max(d.idle * 0.45, P.rpm[0]), pitch = P.pitch[0], gainT = P.gain[0];
      const thrIn = P.throttle[0];
      let thrT = thrIn, loadT = P.load[0];

      // ---- block-rate logic ----
      // lift-off detection feeds the overrun crackle
      if (thrIn > this.thrPeak) this.thrPeak = thrIn; else this.thrPeak += (thrIn - this.thrPeak) * Math.min(1, bt / 0.15);
      if (this.thrPeak - thrIn > 0.3 && thrIn < 0.12 && this.rpm > d.crackleMin) { this.liftE = 1; this.thrPeak = thrIn; }
      this.liftE *= Math.exp(-bt / 0.9);
      let lvlMul = 1, cut = false;
      if (this.cutN > 0) { this.cutN -= n; cut = true; }
      if (this.blipN > 0) { this.blipN -= n; thrT = Math.max(thrT, 0.9); loadT = Math.max(loadT, 0.5); if (this.blipN <= 0) this.liftE = Math.max(this.liftE, 0.7); }
      // rev limiter: 40 ms cut, 45 ms fire while held on the stop
      if (this.rpm > d.redline - 40 && thrIn > 0.5) { this.limT += bt; if (this.limT > 0.085) this.limT -= 0.085; if (this.limT < 0.04) cut = true; } else this.limT = 0.04;
      if (cut) { thrT = 0; loadT = Math.min(loadT, 0); lvlMul = d.cutLvl; }
      else if (this.wasCut && !clean) this.popE = Math.max(this.popE, 0.3);
      this.wasCut = cut;

      const rn = Math.min(1.1, this.rpm / d.redline);
      const ovT = (thrT < 0.1 && this.rpm > d.crackleMin) ? 1 : Math.max(0, -loadT);
      this.ov += (ovT - this.ov) * Math.min(1, bt / 0.06);
      const ov = this.ov;
      const idl = Math.max(0, Math.min(1, 1 - (this.rpm - d.idle) / (d.idle * 1.5)));
      const jit = clean ? 0 : d.jit + d.jitIdle * idl + 0.3 * ov;
      const loadP = Math.max(0, this.load);
      const lvT = ((d.lvIdle + (1 - d.lvIdle) * Math.pow(loadP, 0.75)) * (0.5 + 0.5 * rn) + 0.1 * ov * rn) * lvlMul;
      const timT = Math.min(1, (0.08 + 0.92 * Math.pow(this.thr, 0.8)) * (0.55 + 0.45 * rn));
      const ikT = Math.pow(this.thr, 1.5) * (0.35 + 0.65 * rn) * lvlMul;
      const nOn = clean ? 0 : 1;
      const nxgT = nOn * d.nx.g * (0.25 + 0.75 * loadP) * (0.4 + 0.6 * rn) * lvlMul;
      const nigT = nOn * d.ni.g * this.thr * (0.3 + 0.7 * rn) * lvlMul;
      const fanT = d.fan ? nOn * d.fan.g * Math.pow(rn, 1.4) : 0;
      const ratT = d.rattle ? nOn * d.rattle * Math.max(0, 1 - (this.rpm - d.idle) / 2400) * (1 - 0.85 * loadP) : 0;
      const popP = d.crackle * (0.07 + 0.5 * this.liftE) * (0.4 + 0.6 * rn);
      this.exLP.lp(d.lp0 + d.lp1 * (0.25 * rn + 0.75 * loadP * (0.4 + 0.6 * rn)), 0.7);
      // idle hunting, a very slow wander of a few rpm
      this.t += bt;
      const wobT = clean ? 0 : idl * (0.006 * Math.sin(this.t * 4.1) + 0.004 * Math.sin(this.t * 9.7 + 1));
      // wavetable level for the highest pitch reached in this block
      const fTop = Math.max(this.rpm, rpmT) * pitch / 120;
      let x = Math.log2(512 * fTop / (0.45 * sampleRate)) + 0.4, lev = 0, mwT = 0;
      if (x > 0) { lev = Math.floor(x); mwT = Math.min(1, (x - lev) / 0.4); }
      if (lev >= this.nLevels - 1) { lev = this.nLevels - 2; mwT = 1; }
      if (lev !== this.lvl) { this.mw = lev > this.lvl ? 0 : 1; this.lvl = lev; }
      const mwStep = (mwT - this.mw) / n;
      const o0 = (lev * 2) * stride, o1 = o0 + stride, o2 = o1 + stride, o3 = o2 + stride;

      const aR = 1 - Math.exp(-isr / 0.028), aT = 1 - Math.exp(-isr / 0.012), aL = 1 - Math.exp(-isr / 0.006), aG = 1 - Math.exp(-isr / 0.0009);
      const popK = Math.exp(-isr / 0.0045), tickK = Math.exp(-isr / 0.0012), ratK = Math.exp(-isr / 0.014);
      const ratP = 950 * isr;
      const res = this.res, rg = this.rg, nr = res.length, rr = this.rr;
      const pre = d.pre || 0.5, drive = d.drive, dry = d.dry, exGain = d.exGain / Math.max(1, drive * 0.7), inGain = d.inGain, rasp = d.rasp, bias = d.bias, popGain = d.popGain, tickG = d.tick, width = d.width;
      const fanOrd = d.fan ? d.fan.order * 2 : 0;
      let rpm = this.rpm, thr = this.thr, load = this.load, gn = this.gn, lv = this.lv, tim = this.tim, ik = this.ik, nxg = this.nxg, nig = this.nig;
      let fanG = this.fanG, ratA = this.ratA, ph = this.ph, phF = this.phF, wob = this.wob, mw = this.mw, s1 = this.s1, s2 = this.s2;
      let popE = this.popE, tickE = this.tickE, ratE = this.ratE, dcx = this.dcx, dcy = this.dcy;

      for (let i = 0; i < n; i++) {
        rpm += (rpmT - rpm) * aR; thr += (thrT - thr) * aT; load += (loadT - load) * aT;
        lv += (lvT - lv) * aL; tim += (timT - tim) * aL; ik += (ikT - ik) * aL; gn += (gainT - gn) * aL;
        nxg += (nxgT - nxg) * aL; nig += (nigT - nig) * aL; fanG += (fanT - fanG) * aL; ratA += (ratT - ratA) * aL; wob += (wobT - wob) * aL;
        mw += mwStep;
        const f0 = rpm * (1 + wob) * pitch * 0.008333333333333333;   // cycle frequency = rpm / 120
        ph += f0 * isr; if (ph >= 1) ph -= 1;
        s1 ^= s1 << 13; s1 ^= s1 >>> 17; s1 ^= s1 << 5; const w1 = s1 * 4.656612873077393e-10;
        s2 ^= s2 << 13; s2 ^= s2 >>> 17; s2 ^= s2 << 5; const w2 = s2 * 4.656612873077393e-10;

        let sA = 0, sB = 0;
        for (let c = 0; c < nc; c++) {
          let p = ph - off[c] - tau[c] * f0; p -= Math.floor(p);
          if (p < pp[c]) {                      // this cylinder fires now
            let gt = base[c] * (1 + jit * w2);
            if (ov > 0.5 && !clean) {
              if (((s2 >>> 7) & 1023) < 330) gt *= 0.2 + 0.6 * Math.abs(w1);     // lumpy overrun
              if (((s1 >>> 9) & 4095) < popP * 4096) popE = Math.max(popE, (0.35 + 0.65 * Math.abs(w1)) * (0.45 + 0.55 * this.liftE));
            }
            gT[c] = gt;
            if (!clean) { tickE = Math.max(tickE, 0.5 + 0.5 * Math.abs(w1)); ratE = 1; }
          }
          pp[c] = p;
          const gc = g[c] += (gT[c] - g[c]) * aG;
          const xx = p * N, j = xx | 0, fr = xx - j;
          let a = tab[o0 + j]; a += (tab[o0 + j + 1] - a) * fr;
          let b = tab[o1 + j]; b += (tab[o1 + j + 1] - b) * fr;
          let v = a + (b - a) * tim;
          if (mw > 0.0005) {
            let a2 = tab[o2 + j]; a2 += (tab[o2 + j + 1] - a2) * fr;
            let b2 = tab[o3 + j]; b2 += (tab[o3 + j + 1] - b2) * fr;
            v += (a2 + (b2 - a2) * tim - v) * mw;
          }
          if (bank[c]) sB += v * gc; else sA += v * gc;
        }
        const src = sA + sB;

        // exhaust: pulses (and overrun pops) ring the fixed pipe resonances
        let pn = 0;
        if (popE > 1e-4) { pn = w1 * popE; popE *= popK; }
        const exIn = src * lv * pre + pn * popGain * 0.5 + 1e-18;
        let y = exIn * dry;
        for (let r = 0; r < nr; r++) y += res[r].run(exIn) * rg[r];
        y = this.exLP.run(sat(y * drive)) * exGain + this.popA.run(pn) * popGain * 0.35;

        // intake: the same pulse train through the airbox resonances, pushed
        // into an asymmetric shaper so it rasps as the throttle opens
        let q = (this.inA.run(src) * d.intake[0].g + this.inB.run(src) * d.intake[1].g) * ik;
        q = this.inLP.run(sat(q * rasp + bias * ik) - sat(bias * ik)) * inGain;

        // flow noise, gated by the pressure pulses themselves
        const nz = this.nx.run(w1 * (src > 0 ? src : 0)) * nxg + this.ni.run(w2 * (src < 0 ? -src : 0)) * nig;

        // mechanical: valve gear tick, cooling fan, dry clutch rattle
        let m = 0;
        if (tickE > 1e-4) { m = this.tk.run(w2 * tickE) * tickG * (0.4 + 0.6 * rn); tickE *= tickK; }
        if (fanG > 1e-5) {
          phF += fanOrd * f0 * isr; if (phF >= 1) phF -= 1;
          m += (Math.sin(TAU * phF) + 0.3 * Math.sin(2 * TAU * phF)) * fanG * (0.8 + 0.2 * w1);
        }
        if (ratA > 1e-4) {
          ratE *= ratK;
          const imp = (Math.abs(w2) < ratP * (0.25 + ratE)) ? w1 * ratA * (0.3 + ratE) : 0;
          m += (rr[0].run(imp) + rr[1].run(imp) * 0.8 + rr[2].run(imp) * 0.6) * 2.2;
        }

        const o = (y + q + nz + m) * gn;
        dcy = o - dcx + 0.9995 * dcy; dcx = o;
        if (R) {
          const sd = this.sideLP.run(sA - sB) * lv * width * gn * exGain;
          L[i] = dcy + sd; R[i] = dcy - sd;
        } else L[i] = dcy;
      }
      this.rpm = rpm; this.thr = thr; this.load = load; this.gn = gn; this.lv = lv; this.tim = tim; this.ik = ik; this.nxg = nxg; this.nig = nig;
      this.fanG = fanG; this.ratA = ratA; this.ph = ph; this.phF = phF; this.wob = wob; this.mw = mwT; this.s1 = s1; this.s2 = s2;
      this.popE = popE; this.tickE = tickE; this.ratE = ratE; this.dcx = dcx; this.dcy = dcy;
      return this.alive;
    }
  }
  registerProcessor('sound13-engine', Engine13);
}
const WORKLET_URL = 'data:application/javascript;base64,' + (typeof btoa === 'function' ? btoa('(' + engineWorklet.toString() + ')()') : '');

// ==== 4 reverb impulses ====================================================
// Synthesised impulse responses: decaying noise that darkens as it dies, plus
// discrete early reflections (and flutter between parallel walls for tunnels).
const IRS = {
  tunnel: { dur: 3.0, rt: 2.6, bright: 5200, dark: 600, pre: 0.012, flutter: { period: 0.041, g: 0.72, n: 14 }, early: [[0.018, 0.7], [0.031, 0.55], [0.052, 0.5], [0.083, 0.4]], seed: 11 },
  room: { dur: 0.55, rt: 0.42, bright: 7000, dark: 1500, pre: 0.004, early: [[0.007, 0.6], [0.013, 0.45], [0.021, 0.35]], seed: 23 },
  hall: { dur: 1.9, rt: 1.6, bright: 6000, dark: 900, pre: 0.015, early: [[0.019, 0.5], [0.034, 0.42], [0.047, 0.36], [0.071, 0.3]], seed: 37 },
  club: { dur: 1.3, rt: 1.0, bright: 4500, dark: 700, pre: 0.01, early: [[0.012, 0.5], [0.027, 0.4], [0.043, 0.3]], seed: 41 },
  street: { dur: 1.1, rt: 0.8, bright: 3800, dark: 500, pre: 0.03, early: [[0.045, 0.6], [0.11, 0.4], [0.19, 0.25]], seed: 53 },
  plate: { dur: 1.9, rt: 1.7, bright: 9000, dark: 1800, pre: 0.008, early: [], seed: 67 },
};
function makeIR(ctx, name) {
  const o = IRS[name], sr = ctx.sampleRate, n = Math.round(o.dur * sr), buf = ctx.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
    const rnd = rng(o.seed * 131 + ch * 7919), d = buf.getChannelData(ch), pre = Math.round(o.pre * sr);
    let lp = 0;
    for (let i = pre; i < n; i++) {
      const tt = (i - pre) / sr, cutoff = o.dark + (o.bright - o.dark) * Math.exp(-tt / (o.rt * 0.3));
      lp += (rnd.bi() - lp) * (1 - Math.exp(-TAU * cutoff / sr));
      d[i] = lp * Math.exp(-6.91 * tt / o.rt) * Math.min(1, tt / 0.006);
    }
    for (const e of o.early) { const i = Math.round((o.pre + e[0] * (1 + ch * 0.06)) * sr); if (i < n) d[i] += e[1] * (rnd() < 0.5 ? -1 : 1) * 0.6; }
    if (o.flutter) for (let k = 1; k <= o.flutter.n; k++) {
      const i0 = Math.round((o.pre + k * o.flutter.period * (1 + ch * 0.03)) * sr), a = Math.pow(o.flutter.g, k) * 0.5;
      for (let j = 0; j < 40 && i0 + j < n; j++) d[i0 + j] += a * rnd.bi() * Math.exp(-j / 9);
    }
    const hp = new Biquad('hp', 60, 0.707, sr);
    let e = 0; for (let i = 0; i < n; i++) { d[i] = hp.run(d[i]); e += d[i] * d[i]; }
    const k = 1 / Math.sqrt(e), fade = Math.round(0.05 * sr);
    for (let i = 0; i < n; i++) d[i] *= k * (i > n - fade ? (n - i) / fade : 1);
  }
  return buf;
}

// ==== 5 one-shot and loop renderers ========================================
// Each returns a mono Float32Array at the context sample rate.  They are built
// once, on first use, and played back with small random pitch / level changes.

// ---- footsteps: a heel strike, then the ball of the foot ----
function footstep(sr, surface, variant) {
  const rnd = rng(1000 + variant * 97 + surface.length * 13 + surface.charCodeAt(0) * 7), R = rnd.range;
  const out = new Float32Array(Math.round(0.42 * sr)), toe = R(0.085, 0.125);
  const strike = (at, lvl, bright) => {
    if (surface === 'wood') {
      // hollow floorboard: low body modes, a hard-heel click and a short thud
      place(out, modal(sr, 0.22, [{ f: R(98, 124) * bright, d: R(0.04, 0.055), g: 1 }, { f: R(205, 262) * bright, d: 0.03, g: 0.5 }, { f: R(410, 530) * bright, d: 0.018, g: 0.24 }, { f: R(760, 900), d: 0.01, g: 0.1 }], 0.001), at, sr, lvl * 0.55);
      place(out, noiseBurst(sr, 0.05, rnd, { f: R(1700, 2600) * bright, q: 1.2, decay: 0.006, attack: 0.0004 }), at, sr, lvl * 0.5);
      place(out, noiseBurst(sr, 0.12, rnd, { type: 'lp', f: 480, q: 0.7, decay: 0.03 }), at, sr, lvl * 0.5);
    } else if (surface === 'carpet') {
      // pile swallows the click: a dull thud and a breath of fibre
      place(out, noiseBurst(sr, 0.16, rnd, { type: 'lp', f: R(210, 280), q: 0.8, decay: 0.034, attack: 0.003, poles: 4 }), at, sr, lvl * 1.5);
      place(out, tone(sr, 0.14, { f: R(88, 104), f1: 62, sweep: 0.02, decay: 0.03, attack: 0.003 }), at, sr, lvl * 0.5);
      place(out, noiseBurst(sr, 0.12, rnd, { f: R(2200, 3200), q: 0.7, decay: 0.03, attack: 0.008 }), at, sr, lvl * 0.07);
    } else if (surface === 'stone') {
      // hard and bright, very short, with a little grit under the sole
      place(out, noiseBurst(sr, 0.04, rnd, { f: R(3000, 3900) * bright, q: 1.5, decay: 0.004, attack: 0.0003 }), at, sr, lvl * 1.1);
      place(out, noiseBurst(sr, 0.06, rnd, { type: 'hp', f: 1300, q: 0.7, decay: 0.011 }), at, sr, lvl * 0.3);
      place(out, modal(sr, 0.1, [{ f: R(150, 180), d: 0.02, g: 0.5 }, { f: R(850, 980), d: 0.008, g: 0.22 }], 0.0006), at, sr, lvl * 0.6);
      place(out, noiseBurst(sr, 0.1, rnd, { f: R(4500, 5600), q: 0.9, decay: 0.028, attack: 0.012 }), at + 0.006, sr, lvl * 0.06);
    } else {
      // wet pavement: softened click, a splat that falls in pitch, spray and drops
      place(out, noiseBurst(sr, 0.04, rnd, { f: R(2100, 2700), q: 1.2, decay: 0.005, attack: 0.0005 }), at, sr, lvl * 0.55);
      place(out, modal(sr, 0.1, [{ f: R(140, 170), d: 0.02, g: 0.5 }, { f: R(700, 860), d: 0.008, g: 0.2 }], 0.0006), at, sr, lvl * 0.7);
      place(out, noiseBurst(sr, 0.2, rnd, { f: R(3000, 3700), f1: R(1300, 1700), sweep: 0.03, q: 1.0, decay: 0.04, attack: 0.003 }), at + 0.003, sr, lvl * 0.5);
      place(out, noiseBurst(sr, 0.2, rnd, { type: 'hp', f: 5200, q: 0.7, decay: 0.05, attack: 0.012 }), at + 0.008, sr, lvl * 0.09);
      for (let k = 0, m = 1 + ((rnd() * 3) | 0); k < m; k++) { const f = R(2300, 4300); place(out, tone(sr, 0.05, { f: f, f1: f * 1.18, sweep: 0.012, decay: 0.011, attack: 0.001 }), at + R(0.04, 0.19), sr, lvl * R(0.04, 0.1)); }
    }
  };
  strike(0.002, 1, 1);
  strike(toe, R(0.36, 0.5), R(1.15, 1.3));
  if (surface === 'wood' && variant === 4) { // one variant in five has a faint board creak
    const cr = new Float32Array(Math.round(0.2 * sr)), bq = new Biquad('bp', 520, 5, sr); let ph = 0;
    for (let i = 0; i < cr.length; i++) { const t = i / sr; ph += (360 + 520 * t + 22 * Math.sin(t * 70)) / sr; cr[i] = bq.run((ph % 1) * 2 - 1) * Math.sin(Math.PI * t / 0.2) ** 2; }
    place(out, cr, 0.05, sr, 0.05);
  }
  return finish(out, sr, { hp: surface === 'carpet' ? 35 : 45, peak: 0.8 });
}

// ---- doors ----
function doorSound(sr, kind, heavy) {
  const rnd = rng(kind === 'open' ? 501 : 733), R = rnd.range, lo = heavy ? 0.7 : 1;
  const latch = (lvl, f) => {
    const b = modal(sr, 0.09, [{ f: f, d: 0.012, g: 0.5 }, { f: f * 1.59, d: 0.008, g: 0.34 }, { f: f * 2.21, d: 0.006, g: 0.2 }, { f: f * 0.31, d: 0.02, g: 0.3 }], 0.0004);
    place(b, noiseBurst(sr, 0.03, rnd, { f: f * 1.2, q: 1, decay: 0.003, attack: 0.0003 }), 0, sr, 0.5);
    for (let i = 0; i < b.length; i++) b[i] *= lvl; return b;
  };
  if (kind === 'open') {
    const out = new Float32Array(Math.round((heavy ? 1.3 : 1.0) * sr));
    place(out, latch(0.6, 2300 * lo), 0.002, sr);                    // handle turns
    place(out, latch(0.42, 1750 * lo), 0.075, sr);                   // bolt retracts
    place(out, tone(sr, 0.2, { f: 120 * lo, f1: 70 * lo, sweep: 0.03, decay: 0.045, attack: 0.002 }), 0.085, sr, heavy ? 0.6 : 0.3);
    // hinge: stick-slip, a run of tiny resonant ticks that speeds up then slows
    const t0 = 0.14, len = heavy ? 0.9 : 0.6; let t = 0, fq = R(620, 820) * lo;
    while (t < len) {
      const x = t / len, rate = 26 + 40 * Math.sin(Math.PI * x);
      place(out, noiseBurst(sr, 0.02, rnd, { f: fq * (1 + 0.2 * x), q: 5, decay: 0.004, attack: 0.0004 }), t0 + t, sr, 0.13 * Math.sin(Math.PI * x) ** 0.7 * R(0.5, 1));
      t += R(0.75, 1.3) / rate;
    }
    const air = noiseBurst(sr, len + 0.2, rnd, { type: 'lp', f: 320, q: 0.7, decay: 3, attack: 0.15 });
    for (let i = 0; i < air.length; i++) air[i] *= Math.sin(Math.PI * i / air.length);
    place(out, air, t0, sr, heavy ? 0.22 : 0.12);
    return finish(out, sr, { hp: 40, peak: 0.7 });
  }
  const out = new Float32Array(Math.round((heavy ? 1.1 : 0.75) * sr));
  place(out, tone(sr, 0.5, { f: (heavy ? 78 : 104), f1: heavy ? 40 : 56, sweep: 0.04, decay: heavy ? 0.15 : 0.085, attack: 0.002, h2: 0.25 }), 0.002, sr, 1);
  place(out, noiseBurst(sr, 0.3, rnd, { type: 'lp', f: heavy ? 260 : 380, q: 0.8, decay: heavy ? 0.09 : 0.055 }), 0.002, sr, 0.8);
  place(out, modal(sr, 0.3, [{ f: 238 * lo, d: 0.05, g: 0.3 }, { f: 412 * lo, d: 0.032, g: 0.2 }, { f: 690 * lo, d: 0.02, g: 0.1 }], 0.001), 0.002, sr, 0.8);
  place(out, latch(0.5, 2600 * lo), 0.03, sr);
  place(out, latch(0.2, 2100 * lo), 0.105, sr);
  place(out, noiseBurst(sr, 0.1, rnd, { f: 1500, q: 2, decay: 0.02 }), 0.06, sr, 0.12);
  return finish(softclip(out, 1.2), sr, { hp: 30, peak: 0.85 });
}

// ---- cloth: a few overlapping swishes of band-limited noise ----
function rustle(sr, variant) {
  const rnd = rng(3100 + variant * 53), R = rnd.range, out = new Float32Array(Math.round(0.6 * sr));
  for (let k = 0, m = 4 + ((rnd() * 3) | 0); k < m; k++) {
    const len = R(0.09, 0.2), b = noiseBurst(sr, len, rnd, { f: R(2400, 5600), f1: R(1800, 4200), sweep: len * 0.5, q: 0.8, decay: 3, attack: 0.001 });
    for (let i = 0; i < b.length; i++) b[i] *= Math.sin(Math.PI * i / b.length) ** 2;
    place(out, b, R(0, 0.36), sr, R(0.3, 1));
  }
  const low = noiseBurst(sr, 0.45, rnd, { f: 900, q: 0.6, decay: 3, attack: 0.05 });
  for (let i = 0; i < low.length; i++) low[i] *= Math.sin(Math.PI * i / low.length) ** 2;
  place(out, low, 0.03, sr, 0.25);
  return finish(out, sr, { hp: 300, peak: 0.5, fadeIn: 0.01 });
}

// ---- phone, 2006: a vibration motor on a wooden desk, and an original SMS chirp ----
function phoneBuzz(sr) {
  const rnd = rng(4242), out = new Float32Array(Math.round(1.55 * sr));
  const r1 = new Biquad('bp', 1150, 2.2, sr), r2 = new Biquad('bp', 2700, 3, sr), body = new Biquad('bp', 330, 0.9, sr), top = new Biquad('lp', 3800, 0.7, sr);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr, tb = t % 0.78, on = t < 1.4 && tb < 0.56;
    const up = clamp(tb / 0.07, 0, 1), down = clamp((0.56 - tb) / 0.09, 0, 1), spin = on ? Math.min(up, down) : 0;
    ph += (96 + 76 * spin) / sr;
    const m = Math.sin(TAU * ph) + 0.5 * Math.sin(2 * TAU * ph + 0.6) + 0.3 * Math.sin(3 * TAU * ph + 1.1) + 0.15 * Math.sin(4 * TAU * ph);
    const hit = Math.max(0, m - 0.5);                         // the case chatters against the desk once per turn
    const n = rnd.bi() * hit * hit;
    out[i] = (body.run(m) * 0.6 + top.run(r1.run(n) * 1.5 + r2.run(n) * 0.8)) * spin * spin;
  }
  return finish(softclip(out, 1.4), sr, { hp: 70, peak: 0.6 });
}
function phoneSms(sr) {
  // An original six-note figure on a small FM voice through a tiny speaker.
  const out = new Float32Array(Math.round(1.25 * sr));
  const notes = [[88, 0.0, 0.075], [92, 0.085, 0.075], [95, 0.17, 0.075], [100, 0.255, 0.2], [95, 0.52, 0.075], [100, 0.605, 0.42]];
  for (const [m, at, len] of notes) {
    place(out, tone(sr, len + 0.12, { f: mtof(m), decay: len * 0.9, attack: 0.002, fm: 1.1, fmRatio: 2, fmDecay: len * 0.5, h2: 0.08 }), at, sr, 0.5);
  }
  const hp = new Biquad('hp', 750, 0.8, sr), lp = new Biquad('lp', 5200, 0.9, sr), pk = new Biquad('pk', 2900, 1.4, sr, 5);
  for (let i = 0; i < out.length; i++) out[i] = pk.run(lp.run(hp.run(out[i])));
  return finish(softclip(out, 1.3), sr, { hp: 300, peak: 0.55 });
}

// ---- menu / interface ----
function uiSound(sr, kind) {
  const rnd = rng(900 + kind.length * 31 + kind.charCodeAt(0));
  const out = new Float32Array(Math.round((kind === 'confirm' ? 0.55 : 0.2) * sr));
  if (kind === 'move') {
    place(out, tone(sr, 0.08, { f: 1750, f1: 1480, sweep: 0.012, decay: 0.016, attack: 0.001 }), 0.001, sr, 0.5);
    place(out, noiseBurst(sr, 0.02, rnd, { f: 4200, q: 1.2, decay: 0.0025, attack: 0.0003 }), 0.001, sr, 0.25);
  } else if (kind === 'select') {
    place(out, tone(sr, 0.06, { f: 1245, decay: 0.022, attack: 0.001, fm: 0.4 }), 0.001, sr, 0.42);
    place(out, tone(sr, 0.16, { f: 1865, decay: 0.05, attack: 0.001, fm: 0.5, fmDecay: 0.03 }), 0.04, sr, 0.5);
  } else if (kind === 'back') {
    place(out, tone(sr, 0.06, { f: 1397, decay: 0.022, attack: 0.001, fm: 0.4 }), 0.001, sr, 0.42);
    place(out, tone(sr, 0.16, { f: 932, decay: 0.05, attack: 0.001, fm: 0.4, fmDecay: 0.03 }), 0.04, sr, 0.5);
  } else if (kind === 'confirm') {
    [[83, 0], [90, 0.035], [95, 0.07]].forEach(([m, at]) => place(out, tone(sr, 0.45, { f: mtof(m), decay: 0.13, attack: 0.0015, fm: 0.7, fmRatio: 3, fmDecay: 0.04 }), at + 0.001, sr, 0.34));
  } else { // 'tick'
    place(out, noiseBurst(sr, 0.02, rnd, { f: 3200, q: 1.5, decay: 0.002, attack: 0.0003 }), 0.001, sr, 0.5);
    place(out, tone(sr, 0.03, { f: 2100, decay: 0.006, attack: 0.0005 }), 0.001, sr, 0.25);
  }
  return finish(out, sr, { hp: 200, peak: 0.42 });
}

// ---- collisions: 0 a scrape and bump, 1 a solid hit, 2 a crunch with debris ----
function collisionSound(sr, level) {
  const rnd = rng(7700 + level * 17), R = rnd.range, out = new Float32Array(Math.round([0.5, 0.7, 1.1][level] * sr));
  place(out, tone(sr, 0.5, { f: [120, 105, 92][level], f1: [60, 46, 38][level], sweep: 0.05, decay: [0.07, 0.13, 0.19][level], attack: 0.0015, h2: 0.3 }), 0.002, sr, 1);
  place(out, noiseBurst(sr, 0.4, rnd, { type: 'lp', f: 700, f1: 180, sweep: 0.05, q: 0.8, decay: [0.05, 0.08, 0.11][level], attack: 0.001 }), 0.002, sr, 0.9);
  if (level === 0) {
    const s = noiseBurst(sr, 0.4, rnd, { f: 1300, f1: 800, sweep: 0.2, q: 1.4, decay: 0.13, attack: 0.02 });
    place(out, s, 0.01, sr, 0.5);
  }
  for (let k = 0, m = [3, 7, 13][level]; k < m; k++) {   // panels and trim: short metallic bursts
    const f = R(800, 4300);
    place(out, noiseBurst(sr, 0.12, rnd, { f: f, q: R(2, 7), decay: R(0.008, 0.03), attack: 0.0004 }), R(0, [0.05, 0.1, 0.17][level]), sr, R(0.25, 0.7) * (1 - k / (m * 1.6)));
  }
  if (level === 2) for (let k = 0; k < 16; k++) {        // glass and plastic settling
    const f = R(2800, 7400);
    place(out, modal(sr, 0.08, [{ f: f, d: R(0.004, 0.018), g: 1 }, { f: f * 1.47, d: 0.006, g: 0.5 }], 0.0004), R(0.05, 0.7), sr, R(0.03, 0.13) * (1 - k / 22));
  }
  return finish(softclip(out, [1.3, 1.8, 2.2][level]), sr, { hp: 28, peak: 0.9 });
}

// ---- fireplace: a low breathing roar with crackles; loops seamlessly ----
function fireLoop(sr) {
  const len = Math.round(12 * sr), xf = Math.round(0.5 * sr), rnd = rng(8080), R = rnd.range;
  const raw = coloredNoise(sr, len + xf, rnd, 'brown'), lp = new Biquad('lp', 170, 0.7, sr), mid = new Biquad('bp', 850, 0.5, sr);
  const hiss = coloredNoise(sr, len + xf, rnd, 'white');
  for (let i = 0; i < raw.length; i++) raw[i] = lp.run(raw[i]) * 0.9 + mid.run(hiss[i]) * 0.02;
  const out = seamless(raw, len, xf);
  for (let i = 0; i < len; i++) { // breathing; every term completes whole cycles in the loop
    const t = i / sr;
    out[i] *= 0.7 + 0.16 * Math.sin(TAU * t * 5 / 12) + 0.09 * Math.sin(TAU * t * 11 / 12 + 1) + 0.05 * Math.sin(TAU * t * 23 / 12 + 2);
  }
  let t = 0.05;
  while (t < 11.6) {                                   // crackles: tiny bright ticks
    const f = R(1200, 6500), a = Math.pow(rnd(), 2.5);
    place(out, noiseBurst(sr, 0.02, rnd, { f: f, q: R(1, 4), decay: R(0.0005, 0.004), attack: 0.0002 }), t, sr, 0.08 + 0.5 * a);
    t += -Math.log(1 - rnd() * 0.999) / 7.5;
  }
  t = 0.4;
  while (t < 11.4) {                                   // the occasional pop of a splitting log
    place(out, tone(sr, 0.06, { f: R(260, 420), f1: 120, sweep: 0.008, decay: 0.012, attack: 0.0005 }), t, sr, R(0.15, 0.4));
    place(out, noiseBurst(sr, 0.05, rnd, { f: R(1200, 2200), q: 1, decay: 0.008, attack: 0.0003 }), t, sr, R(0.2, 0.5));
    t += -Math.log(1 - rnd() * 0.999) / 0.55 + 0.3;
  }
  const hp = new Biquad('hp', 30, 0.707, sr);
  // run the high-pass over the loop twice so its state is periodic at the seam
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < len; i++) { const y = hp.run(out[i]); if (pass) out[i] = y; }
  return out;
}
// ---- room tone: air, a building's low rumble and a trace of mains hum ----
function roomLoop(sr) {
  const len = Math.round(10 * sr), xf = Math.round(0.6 * sr), rnd = rng(6060);
  const a = coloredNoise(sr, len + xf, rnd, 'brown'), b = coloredNoise(sr, len + xf, rnd, 'pink');
  const lp = new Biquad('lp', 130, 0.7, sr), air = new Biquad('bp', 420, 0.35, sr), hi = new Biquad('lp', 2600, 0.7, sr);
  for (let i = 0; i < a.length; i++) a[i] = lp.run(a[i]) * 0.55 + hi.run(air.run(b[i])) * 0.16;
  const out = seamless(a, len, xf);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    out[i] += 0.016 * Math.sin(TAU * 60 * t) + 0.009 * Math.sin(TAU * 120 * t + 0.7) + 0.003 * Math.sin(TAU * 180 * t + 1.9);
    out[i] *= 0.9 + 0.1 * Math.sin(TAU * t * 3 / 10);
  }
  const hp = new Biquad('hp', 30, 0.707, sr);
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < len; i++) { const y = hp.run(out[i]); if (pass) out[i] = y; }
  return out;
}

// Run a generator for about `ms` milliseconds at a time so that building a long
// loop does not drop frames; resolves with the value it returns.
function buildSliced(gen, ms) {
  return new Promise((res) => {
    (function slice() {
      const t0 = performance.now(); let s;
      do s = gen.next(); while (!s.done && performance.now() - t0 < ms);
      if (s.done) res(s.value); else setTimeout(slice, 6);
    })();
  });
}
// ---- club crowd: a room of people talking over one another, glasses and the
// odd laugh from across the room.  Every voice is synthesised (a pulse train
// through two moving vowel formants, gated into syllables and phrases); there
// are no recordings and no words.  Returns [left, right]; loops seamlessly
// because every event wraps round the end of the loop. ----
const CLUB_SECONDS = 24;
// It takes over a second to build, so clubGen is a generator that can be run a
// few milliseconds at a time (buildSliced); clubLoop runs it in one go.
function clubLoop(sr) { const g = clubGen(sr); let s; do s = g.next(); while (!s.done); return s.value; }
function* clubGen(sr) {
  const len = Math.round(CLUB_SECONDS * sr), rnd = rng(1972), R = rnd.range, L = new Float32Array(len), Rt = new Float32Array(len);
  const VOW = [[320, 900], [420, 2000], [650, 1100], [750, 1300], [500, 1500], [380, 780], [560, 1850], [300, 2200], [700, 1700]];
  const add = (buf, at, gain, pan) => {               // equal-power pan, wrapped round the loop
    const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4), o = Math.round(at * sr);
    for (let i = 0; i < buf.length; i++) { const j = (o + i) % len; L[j] += buf[i] * gl; Rt[j] += buf[i] * gr; }
  };
  // One breath of speech-like sound.  syl = [[seconds, pitch factor, loudness, vowel], ...]
  function utter(f0, syl, o) {
    const total = syl.reduce((a, b) => a + b[0], 0), n = Math.round((total + 0.06) * sr), out = new Float32Array(n);
    const b1 = new Biquad('bp', 500, 5, sr), b2 = new Biquad('bp', 1500, 8, sr), b3 = new Biquad('bp', 2750 * o.tract, 5, sr), F2 = 1.5, F3 = 1.1, lp = new Biquad('lp', o.dark, 0.7, sr), nz = new Biquad('hp', o.breathF || 3200, 0.7, sr);
    let ph = rnd(), i = 0, f1 = syl[0][3][0], f2 = syl[0][3][1], pitch = f0 * syl[0][1];
    for (const sy of syl) {
      const m = Math.round(sy[0] * sr), tf1 = sy[3][0] * o.tract, tf2 = sy[3][1] * o.tract, tp = f0 * sy[1], cons = sy[4] || 0, asp = sy[5] || 0;
      for (let j = 0; j < m && i < n; j++, i++) {
        const u = j / m;
        if ((j & 31) === 0) { f1 += (tf1 - f1) * 0.12; f2 += (tf2 - f2) * 0.12; pitch += (tp - pitch) * 0.1; b1.set('bp', f1, 5, sr); b2.set('bp', f2, 8, sr); }
        ph += pitch * (1 + 0.012 * Math.sin(i * 0.0007)) / sr; if (ph >= 1) ph -= 1;
        const src = (ph < 0.38 ? 0.5 - 0.5 * Math.cos(Math.PI * ph / 0.38) : ph < 0.46 ? 1 - (ph - 0.38) / 0.08 : 0) - 0.23;   // glottal pulse: opens slowly, shuts fast
        const env = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), 0.7) * sy[2];
        const voiced = src * (1 - asp), breath = rnd.bi() * asp * 0.5;
        let v = (b1.run(voiced + breath) + F2 * b2.run(voiced + breath) + F3 * b3.run(voiced + breath)) * env;
        if (cons && u < 0.22) v += nz.run(rnd.bi()) * cons * Math.sin(Math.PI * u / 0.22) * 0.22;  // a consonant's hiss
        else nz.run(0);
        out[i] = lp.run(v);
      }
    }
    for (; i < n; i++) out[i] = lp.run(b1.run(0) + F2 * b2.run(0) + F3 * b3.run(0));
    return out;
  }
  // the talkers
  for (let v = 0; v < 26; v++) {
    const female = v % 2 === 0, f0 = female ? R(170, 245) : R(95, 140), pan = R(-0.95, 0.95), dist = R(0.25, 1), o = { tract: female ? 1.14 : 1, dark: 1400 + 3800 * dist, breathF: female ? 3800 : 3000 };
    let t = R(0, 3);
    while (t < CLUB_SECONDS) {
      const count = 3 + ((rnd() * 9) | 0), syl = [], lively = R(0.7, 1.3);
      for (let k = 0; k < count; k++) {
        const fall = 1.12 - 0.22 * k / count;                                                     // phrases drift downwards
        syl.push([R(0.11, 0.26) / lively, fall * R(0.92, 1.1) * (rnd() < 0.15 ? 1.25 : 1), R(0.45, 1), rnd.pick(VOW), rnd() < 0.4 ? R(0.3, 1) : 0, 0]);
      }
      add(utter(f0, syl, o), t, 0.1 * (0.25 + 0.75 * dist * dist), pan);
      t += syl.reduce((a, b) => a + b[0], 0) + R(0.35, 2.6); yield;
    }
  }
  // laughter from across the room: "ha" pulses that slow down and fall in pitch
  for (const [at, female, pan] of [[2.1, 1, -0.5], [8.7, 0, 0.6], [13.4, 1, 0.25], [19.3, 0, -0.7], [21.6, 1, 0.75]]) {
    const f0 = female ? R(250, 310) : R(140, 175), count = 4 + ((rnd() * 5) | 0), syl = [];
    for (let k = 0; k < count; k++) {
      const d = 0.15 + 0.012 * k + R(0, 0.02);
      syl.push([d * 0.38, 1.7 - 0.6 * k / count, 0.5 * (1 - 0.5 * k / count), VOW[3], 0, 0.85]);  // the breath of the "h"
      syl.push([d * 0.62, 1.75 - 0.75 * k / count, 1 - 0.6 * k / count, VOW[3], 0, 0.15]);         // the "a"
    }
    add(utter(f0, syl, { tract: female ? 1.15 : 1, dark: 2600, breathF: 2500 }), at, 0.075, pan); yield;
  }
  // glasses: clinks, and one being put down on the bar
  let t = 0.9;
  while (t < CLUB_SECONDS - 0.5) {
    const f = R(2300, 5200), g = R(0.012, 0.045), pan = R(-0.9, 0.9);
    const clink = (ff) => modal(sr, 0.5, [{ f: ff, d: R(0.05, 0.16), g: 1 }, { f: ff * R(1.45, 1.75), d: R(0.03, 0.09), g: 0.5 }, { f: ff * R(2.3, 2.9), d: R(0.02, 0.05), g: 0.3 }], 0.0003);
    add(clink(f), t, g, pan);
    if (rnd() < 0.45) add(clink(f * R(0.9, 1.12)), t + R(0.07, 0.16), g * 0.7, pan);
    if (rnd() < 0.3) { add(tone(sr, 0.09, { f: R(170, 230), f1: 110, sweep: 0.012, decay: 0.022 }), t + R(0.3, 0.6), 0.035, pan); }
    t += -Math.log(1 - rnd() * 0.999) / 0.55 + 0.4; yield;
  }
  // the room: a short reverb run twice round the loop so that its tail is already there at the start
  const out = [];
  for (let c = 0; c < 2; c++) {
    const twice = new Float32Array(len * 2); twice.set(c ? Rt : L); twice.set(c ? Rt : L, len);
    const wet = new Float32Array(len * 2), room = makeRoom(sr, 0.32, c ? 1.31 : 1.12), o = new Float32Array(len), hp = new Biquad('hp', 90, 0.707, sr), lp = new Biquad('lp', 7500, 0.6, sr);
    for (let a = 0; a < len * 2; a += 8192) { const b = Math.min(len * 2, a + 8192); room(twice, wet, a, b); for (let i = a; i < b; i++) { const y = lp.run(hp.run(wet[i])); if (i >= len) o[i - len] = y; } yield; }
    out.push(o);
  }
  // air and a low room rumble under it all (different noise left and right)
  for (let c = 0; c < 2; c++) {
    const o = out[c], xf = Math.round(0.5 * sr), a = new Float32Array(len + xf), rn = rng(515 + c * 77), lp = new Biquad('lp', 160, 0.7, sr); let y = 0; yield;
    for (let i = 0; i < a.length; i++) { y = (y + 0.02 * rn.bi()) * 0.998; a[i] = lp.run(y * 3.5); if ((i & 65535) === 65535) yield; }
    const bed = seamless(a, len, xf); yield;
    for (let i = 0; i < len; i++) { o[i] = Math.tanh((o[i] + bed[i] * 0.014) * 6) * 0.75; if ((i & 65535) === 65535) yield; }
  }
  return out;
}

// ---- drum hits for the music ----
const metalFreqs = [2051, 2843, 3417, 4319, 5279, 6113];
function metal(sr, dur, decay, rnd, hpF, toneAmt) {
  const n = Math.round(dur * sr), out = new Float32Array(n), hp = new Biquad('hp', hpF, 0.8, sr), hp2 = new Biquad('hp', hpF, 0.8, sr);
  const ph = metalFreqs.map(() => rnd());
  for (let i = 0; i < n; i++) {
    const t = i / sr; let v = 0;
    for (let k = 0; k < 6; k++) { ph[k] += metalFreqs[k] * 1.34 / sr; v += (ph[k] % 1) < 0.5 ? 1 : -1; }
    out[i] = hp2.run(hp.run(v * toneAmt / 6 + rnd.bi() * (1 - toneAmt))) * Math.min(1, t / 0.0005) * Math.exp(-t / decay);
  }
  return out;
}
const DRUMS = {
  kickHouse(sr, rnd) {
    const o = tone(sr, 0.5, { f: 158, f1: 47, sweep: 0.03, decay: 0.2, attack: 0.0012, h2: 0.06 });
    place(o, noiseBurst(sr, 0.02, rnd, { f: 2800, q: 0.9, decay: 0.002, attack: 0.0003 }), 0, sr, 0.16);
    return finish(softclip(o, 1.6), sr, { hp: 24, peak: 0.95, fadeOut: 0.05 });
  },
  kickDnb(sr, rnd) {
    const o = tone(sr, 0.3, { f: 235, f1: 54, sweep: 0.016, decay: 0.11, attack: 0.0008, h2: 0.1 });
    place(o, noiseBurst(sr, 0.02, rnd, { f: 3600, q: 0.8, decay: 0.0025, attack: 0.0003 }), 0, sr, 0.3);
    return finish(softclip(o, 2.2), sr, { hp: 28, peak: 0.95, fadeOut: 0.04 });
  },
  kickBreak(sr, rnd) {  // softer, rounder, like a miked acoustic kick
    const o = tone(sr, 0.3, { f: 150, f1: 60, sweep: 0.022, decay: 0.1, attack: 0.001 });
    place(o, noiseBurst(sr, 0.06, rnd, { f: 2300, q: 0.8, decay: 0.005, attack: 0.0004 }), 0, sr, 0.3);
    place(o, noiseBurst(sr, 0.15, rnd, { type: 'lp', f: 300, q: 0.8, decay: 0.045 }), 0, sr, 0.5);
    return finish(softclip(o, 1.5), sr, { hp: 30, peak: 0.9, fadeOut: 0.03 });
  },
  snareDnb(sr, rnd) {
    const o = tone(sr, 0.32, { f: 265, f1: 188, sweep: 0.012, decay: 0.065, attack: 0.0006 });
    place(o, tone(sr, 0.2, { f: 331, decay: 0.035, attack: 0.0006 }), 0, sr, 0.4);
    place(o, noiseBurst(sr, 0.32, rnd, { f: 2300, q: 0.55, decay: 0.1, attack: 0.0005 }), 0, sr, 1.5);
    place(o, noiseBurst(sr, 0.3, rnd, { type: 'hp', f: 5800, q: 0.7, decay: 0.075, attack: 0.0005 }), 0, sr, 0.45);
    return finish(softclip(o, 1.8), sr, { hp: 110, peak: 0.9, fadeOut: 0.03 });
  },
  snareBreak(sr, rnd) {
    const o = tone(sr, 0.3, { f: 240, f1: 196, sweep: 0.01, decay: 0.05, attack: 0.0006 });
    place(o, noiseBurst(sr, 0.3, rnd, { f: 1850, q: 0.5, decay: 0.12, attack: 0.0006 }), 0, sr, 1.5);
    place(o, noiseBurst(sr, 0.3, rnd, { type: 'hp', f: 3600, q: 0.7, decay: 0.09, attack: 0.001 }), 0.002, sr, 0.5);
    return finish(softclip(o, 1.5), sr, { hp: 120, peak: 0.9, fadeOut: 0.03 });
  },
  clap(sr, rnd) {
    const o = new Float32Array(Math.round(0.4 * sr));
    [0, 0.011, 0.022].forEach((at, i) => place(o, noiseBurst(sr, 0.03, rnd, { f: 1250 + i * 90, q: 1.3, decay: 0.006, attack: 0.0004 }), at, sr, 0.8));
    place(o, noiseBurst(sr, 0.36, rnd, { f: 1300, q: 0.9, decay: 0.085, attack: 0.001 }), 0.03, sr, 0.9);
    return finish(o, sr, { hp: 500, peak: 0.8, fadeOut: 0.04 });
  },
  rim(sr, rnd) {
    const o = modal(sr, 0.12, [{ f: 1720, d: 0.011, g: 1 }, { f: 498, d: 0.018, g: 0.5 }, { f: 3120, d: 0.006, g: 0.4 }], 0.0003);
    place(o, noiseBurst(sr, 0.02, rnd, { f: 4000, q: 1, decay: 0.002, attack: 0.0002 }), 0, sr, 0.5);
    return finish(o, sr, { hp: 250, peak: 0.7 });
  },
  hatC(sr, rnd) { return finish(metal(sr, 0.09, 0.02, rnd, 5600, 0.45), sr, { hp: 4000, peak: 0.6, fadeIn: 0.0002 }); },
  hatO(sr, rnd) { return finish(metal(sr, 0.45, 0.16, rnd, 5400, 0.45), sr, { hp: 4000, peak: 0.6, fadeIn: 0.0002, fadeOut: 0.06 }); },
  ride(sr, rnd) {
    const o = metal(sr, 0.9, 0.36, rnd, 4200, 0.7);
    place(o, modal(sr, 0.5, [{ f: 3310, d: 0.2, g: 0.3 }, { f: 5220, d: 0.12, g: 0.2 }], 0.0005), 0, sr, 0.4);
    return finish(o, sr, { hp: 2500, peak: 0.5, fadeIn: 0.0002, fadeOut: 0.1 });
  },
  shaker(sr, rnd) { return finish(noiseBurst(sr, 0.12, rnd, { f: 5200, q: 1.1, decay: 0.03, attack: 0.012 }), sr, { hp: 3000, peak: 0.5, fadeIn: 0.002 }); },
  crash(sr, rnd) {
    const o = metal(sr, 2.0, 0.6, rnd, 3600, 0.35);
    return finish(o, sr, { hp: 2000, peak: 0.6, fadeIn: 0.0003, fadeOut: 0.3 });
  },
  rain(sr, rnd) {      // rain on glass: a thin hiss with hundreds of tiny droplet ticks
    const n = Math.round(2.9 * sr), o = new Float32Array(n), hp = new Biquad('hp', 5200, 0.7, sr);
    for (let i = 0; i < n; i++) o[i] = hp.run(rnd.bi()) * 0.035;
    let t = 0.01;
    while (t < 2.85) {
      const a = Math.pow(rnd(), 3);
      place(o, noiseBurst(sr, 0.03, rnd, { f: rnd.range(2200, 7500), q: rnd.range(2.5, 6), decay: rnd.range(0.0015, 0.006), attack: 0.0003 }), t, sr, 0.12 + 0.9 * a);
      t += -Math.log(1 - rnd() * 0.999) / 42;
    }
    return finish(o, sr, { hp: 1500, peak: 0.5, fadeIn: 0.06, fadeOut: 0.1 });
  },
  riser(sr, rnd) {     // two bars of rising filtered noise for transitions
    const n = Math.round(2.9 * sr), o = new Float32Array(n), bq = new Biquad('bp', 500, 2.5, sr);
    for (let i = 0; i < n; i++) { const x = i / n; if ((i & 31) === 0) bq.set('bp', 400 * Math.pow(18, x), 2.5, sr); o[i] = bq.run(rnd.bi()) * x * x; }
    return finish(o, sr, { hp: 200, peak: 0.5, fadeIn: 0.05, fadeOut: 0.012 });
  },
};

// ---- the break: two original bars played on the kit above at 136 BPM, in a
// small room, driven a little hard.  Siberia chops it into sixteen eighth-note
// slices and replays them at 1.25x, the way jungle treats a sampled break. ----
const BREAK_BPM = 136;
const BREAK_PATTERN = {
  //       bar 1 . . . . . . . . . . . . . . .  bar 2 . . . . . . . . . . . . . . .
  kick:  'x.....x...x.....' + 'x..x......xx....',
  snare: '....x.......x...' + '....x.......x.x.',
  ghost: '.......g.g.....g' + '.......g.g.....g',
  hat:   'x.x.x.x.x.x.x.o.' + 'x.x.x.o.x.x.x.x.',
};
function renderBreak(sr) {
  const rnd = rng(1360), s16 = 60 / BREAK_BPM / 4, len = Math.round(32 * s16 * sr), out = new Float32Array(len + Math.round(0.3 * sr));
  const kit = { kick: DRUMS.kickBreak(sr, rnd), snare: DRUMS.snareBreak(sr, rnd), hatC: DRUMS.hatC(sr, rnd), hatO: DRUMS.hatO(sr, rnd) };
  for (let i = 0; i < 32; i++) {
    const t = i * s16 + (i & 1 ? 0.006 : 0) + rnd.range(0, 0.002);       // a little swing and a loose hand
    if (BREAK_PATTERN.kick[i] === 'x') place(out, kit.kick, t, sr, rnd.range(0.85, 1));
    if (BREAK_PATTERN.snare[i] === 'x') place(out, kit.snare, t, sr, rnd.range(0.85, 1));
    if (BREAK_PATTERN.ghost[i] === 'g') place(out, kit.snare, t, sr, rnd.range(0.12, 0.2));
    if (BREAK_PATTERN.hat[i] === 'x') place(out, kit.hatC, t, sr, (i % 4 === 0 ? 0.5 : 0.32) * rnd.range(0.8, 1));
    if (BREAK_PATTERN.hat[i] === 'o') place(out, kit.hatO, t, sr, 0.4);
  }
  const wet = smallRoom(out, sr, 0.16, 0.6), pk = new Biquad('pk', 3200, 0.8, sr, 3), body = new Biquad('pk', 190, 1, sr, 2.5);
  for (let i = 0; i < wet.length; i++) wet[i] = body.run(pk.run(wet[i])) * 1.5;
  softclip(wet, 1.9);
  return finish(wet.subarray(0, len), sr, { hp: 35, peak: 0.9, fadeIn: 0.0002, fadeOut: 0.003 });
}

// ==== 6 instance: mixer, engines, vehicle, effects =========================
// create(ctx) builds the whole sound layer on one AudioContext.  The public
// Sound13 object owns one live instance; tests build more on offline contexts.
function create(ctx, opts) {
  opts = opts || {};
  const sr = ctx.sampleRate, offline = !!opts.offline;
  const inst = { ctx: ctx, sampleRate: sr, offline: offline };
  const rnd = inst.rnd = rng(opts.seed || 20061013);
  const now = () => ctx.currentTime;
  const G = (v, dest) => { const g = ctx.createGain(); g.gain.value = v; if (dest) g.connect(dest); return g; };
  const setT = (param, v, tc, at) => { param.setTargetAtTime(v, at == null ? now() : at, tc || 0.03); };
  const filt = (type, f, q, dest) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q == null ? 0.707 : q; if (dest) b.connect(dest); return b; };
  // filters that are only nudged once per frame do not need per-sample coefficient updates
  const slow = (b) => { try { b.frequency.automationRate = 'k-rate'; } catch (e) { /* older browsers */ } return b; };
  const toBuffer = (f32) => { // a Float32Array (mono) or [left, right]
    const chans = Array.isArray(f32) ? f32 : [f32], b = ctx.createBuffer(chans.length, chans[0].length, sr);
    chans.forEach((c, i) => b.getChannelData(i).set(c)); return b; };
  inst._G = G; inst._filt = filt; inst._toBuffer = toBuffer;

  // ---- mixer ----
  // buses -> master -> gentle compressor -> soft clipper (never reaches 0 dBFS) -> mute -> speakers
  const vol = inst._vol = Object.assign({ master: 0.9, music: 0.8, effects: 0.9, dialogue: 1 }, opts.volume || {});
  // exitGain is the very last stage: it closes when the page is left, so that nothing is cut off with a click
  const exitGain = G(1, ctx.destination), outGain = G(opts.muted ? 0 : 1, exitGain);
  let exitEnd = 0;
  inst.fadeOut = function (seconds) {
    const t = now(), f = Math.max(0.02, seconds == null ? 1 : seconds), g = exitGain.gain;
    if (exitEnd && exitEnd <= t + f) return;                // already closing at least as fast
    { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); }   // cancelAndHoldAtTime leaves no starting point once the last ramp is over
    if (f > 0.2) g.setTargetAtTime(0, t, f / 5); else g.linearRampToValueAtTime(0, t + f);
    exitEnd = t + f;
  };
  inst.closing = () => exitEnd > 0;
  inst.fadeBack = function (seconds) { const t = now(), g = exitGain.gain; g.cancelScheduledValues(t); g.setTargetAtTime(1, t, (seconds || 0.3) / 4); exitEnd = 0; };
  const clip = ctx.createWaveShaper();
  {
    const n = 8193, c = new Float32Array(n), a = 0.7, lim = 0.98;
    for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 3, ax = Math.abs(x); c[i] = ax <= a ? x : Math.sign(x) * (a + (lim - a) * Math.tanh((ax - a) / (lim - a))); }
    clip.curve = c;
  }
  clip.connect(outGain);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = 0.008; comp.release.value = 0.25;
  const postComp = G(COMP_TRIM / 3, clip);          // undo the compressor's automatic make-up gain; /3 maps +-3 onto the shaper
  comp.connect(postComp);
  // nothing below 18 Hz reaches the speakers: FM voices and rumble beds can carry DC
  // opts.raw skips the compressor and clipper: used to render music to a file that is mastered afterwards
  const dcBlock = filt('highpass', 18, 0.707, opts.raw ? outGain : comp);
  const master = G(vol.master, dcBlock);
  const musicVol = G(vol.music, master), fxVol = G(vol.effects, master), dlgVol = G(vol.dialogue, master);
  const duckM = G(1, musicVol), duckFx = G(1, fxVol);
  // "heard through a wall": two low-passes and a bass shelf that open with openness 0..1
  const wallGain = G(1, duckM), wallShelf = filt('lowshelf', 95, 0, wallGain), wallLP2 = filt('lowpass', 20000, 0.6, wallShelf), wallLP1 = filt('lowpass', 20000, 0.8, wallLP2);
  const musicIn = inst.musicIn = G(1, wallLP1);
  const vehicleBus = inst.vehicleBus = G(1, duckFx), footBus = inst.footBus = G(1, duckFx), ambBus = inst.ambBus = G(1, duckFx), uiBus = inst.uiBus = G(1, fxVol);
  const dialogueInput = inst.dialogueInput = G(1, dlgVol);
  const dlgTap = ctx.createAnalyser(); dlgTap.fftSize = 512; dialogueInput.connect(dlgTap);
  const dlgData = new Float32Array(512);
  // reverbs: a tunnel for the cars, a swappable space for everything on foot
  const irCache = {};
  const ir = (name) => irCache[name] || (irCache[name] = makeIR(ctx, name));
  const tunnelConv = ctx.createConvolver(), tunnelSend = G(0, tunnelConv); tunnelConv.connect(G(1.6, duckFx)); vehicleBus.connect(tunnelSend);
  const spaceConv = ctx.createConvolver(), spaceSend = G(0.18, spaceConv), spaceWet = G(1.4, duckFx); spaceConv.connect(spaceWet); footBus.connect(spaceSend); ambBus.connect(G(0.35, spaceSend));
  let spaceName = null, tunnelLoaded = false;
  inst.space = function (name, send) {
    if (name && name !== spaceName && IRS[name]) { spaceConv.buffer = ir(name); spaceName = name; }
    if (send != null) setT(spaceSend.gain, send, 0.2);
  };

  inst.volume = function (o) {
    if (o) {
      Object.assign(vol, o);
      setT(master.gain, vol.master, 0.02); setT(musicVol.gain, vol.music, 0.02); setT(fxVol.gain, vol.effects, 0.02); setT(dlgVol.gain, vol.dialogue, 0.02);
    }
    return Object.assign({}, vol);
  };
  inst.mute = function (on) { inst.muted = !!on; setT(outGain.gain, on ? 0 : 1, 0.015); };
  // Ducking: music (and a little of the effects) dips under dialogue.
  let duckDepth = 0.32, duckHold = 0, ducked = false, manualDuck = false;
  function applyDuck(on, at) {
    if (on === ducked) return; ducked = on;
    setT(duckM.gain, on ? duckDepth : 1, on ? 0.07 : 0.4, at); setT(duckFx.gain, on ? 0.72 : 1, on ? 0.07 : 0.4, at);
  }
  inst.duck = function (on, at) {
    if (typeof on === 'number') { duckDepth = clamp(on, 0, 1); on = on < 1; ducked = !on; }
    manualDuck = !!on; applyDuck(!!on, at);
  };
  inst.say = function (seconds) { duckHold = now() + seconds; applyDuck(true); };
  inst.isDucked = () => ducked;

  // ---- playing rendered sounds ----
  const cache = {};
  const sample = inst._sample = (key, make) => cache[key] || (cache[key] = toBuffer(make()));
  function play(buf, dest, o) {
    o = o || {};
    const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = o.rate || 1;
    const g = G(o.gain == null ? 1 : o.gain); s.connect(g);
    let tail = g;
    if (o.pan) { const p = ctx.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); tail = p; }
    tail.connect(dest);
    s.start(o.at == null ? 0 : o.at, o.offset || 0);
    s.onended = () => { try { tail.disconnect(); } catch (e) { /* already gone */ } };
    return s;
  }
  inst._play = play;
  let noiseW = null, noiseP = null;
  const whiteBuf = () => noiseW || (noiseW = toBuffer(coloredNoise(sr, Math.round(2.9 * sr), rng(31337), 'white')));
  const pinkBuf = () => {
    if (!noiseP) { const len = Math.round(3.7 * sr), xf = Math.round(0.4 * sr); noiseP = toBuffer(seamless(coloredNoise(sr, len + xf, rng(4711), 'pink'), len, xf)); }
    return noiseP;
  };
  function noiseLoop(buf, offset) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, offset || 0); return s; }

  // ---- engines ----
  let workletOK = null; const waiting = [];
  inst.ready = (opts.worklet === false || !ctx.audioWorklet || !WORKLET_URL.length)
    ? Promise.resolve(false)
    : ctx.audioWorklet.addModule(WORKLET_URL).then(() => true, () => {
      // some browsers refuse data: URLs but accept blobs
      try {
        const u = URL.createObjectURL(new Blob(['(' + engineWorklet.toString() + ')()'], { type: 'application/javascript' }));
        return ctx.audioWorklet.addModule(u).then(() => true, () => false);
      } catch (e) { return false; }
    });
  inst.ready = inst.ready.then((ok) => { workletOK = ok; inst.engineMode = ok ? 'worklet' : 'oscillator'; waiting.splice(0).forEach((e) => e._build()); return ok; });

  let engineSeed = 1;
  function Engine(type, o) {
    o = o || {};
    if (!ENGINES[type]) throw new Error('Sound13: unknown engine "' + type + '"');
    this.type = type; this.def = ENGINES[type];
    this.pan = ctx.createStereoPanner(); this.pan.pan.value = o.pan || 0;
    this.out = G(0, this.pan); this.pan.connect(o.dest || vehicleBus);
    this.level = o.gain == null ? 1 : o.gain; this.gear = null; this.node = null; this.fb = null; this.dead = false;
    this.state = { rpm: this.def.idle, throttle: 0, load: 0, pitch: 1 };
    this.seed = engineSeed++ * 7919 + 17;
    setT(this.out.gain, this.level, 0.05, o.at);
    if (workletOK === null) waiting.push(this); else this._build();
  }
  Engine.prototype._build = function () {
    if (this.dead) return;
    if (workletOK) {
      this.node = new AudioWorkletNode(ctx, 'sound13-engine', {
        numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2],
        processorOptions: { def: this.def, tables: engineTables(this.type), N: TABLE_N, levels: TABLE_LEVELS.length, seed: this.seed },
      });
      this.node.connect(this.out);
      const p = this.node.parameters;
      this.params = { rpm: p.get('rpm'), throttle: p.get('throttle'), load: p.get('load'), pitch: p.get('pitch') };
      this.scale = { rpm: 1, throttle: 1, load: 1, pitch: 1 };
    } else this._fallback();
    const s = this.state;
    for (const k in this.params) this.params[k].setValueAtTime(s[k] * this.scale[k], 0);
    if (this._clean) this.clean(true);
    (this._q || []).splice(0).forEach((q) => this.ramp(q[0], q[1], q[2]));
  };
  // Fallback without AudioWorklet: two PeriodicWave oscillators (closed and open
  // throttle spectra) cross-faded by the throttle, through the same resonators.
  Engine.prototype._fallback = function () {
    const d = this.def, K = 256, self = this;
    const cs = (v) => { const c = ctx.createConstantSource(); c.offset.value = v; c.start(); return c; };
    const rpm = cs(d.idle), thr = cs(0), load = cs(0), pitch = G(1 / 120);
    rpm.connect(pitch);
    const sum = G(1.0), oscs = [0, 1].map((t) => {
      const c = engineWaveCoeffs(this.type, t, K), o = ctx.createOscillator();
      o.setPeriodicWave(ctx.createPeriodicWave(c.real, c.imag)); o.frequency.value = 0; pitch.connect(o.frequency);
      const g = G(t ? 0 : 1, sum); o.connect(g); thr.connect(G(t ? 1 : -1, g.gain)); o.start(); return o;
    });
    const lvl = G(d.lvIdle * 0.7); sum.connect(lvl); load.connect(G((1 - d.lvIdle) * 0.9, lvl.gain));
    const shaper = ctx.createWaveShaper(), curve = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) curve[i] = Math.tanh((i / 1024 - 1) * 3 * d.drive * 0.5);
    shaper.curve = curve; shaper.oversample = '2x';
    const pre = G(1 / 3, shaper); lvl.connect(G(d.dry, pre));
    for (const r of d.res) { const f = filt('bandpass', r.f, r.q, G(r.g, pre)); lvl.connect(f); }
    const lp = filt('lowpass', d.lp0 + d.lp1 * 0.15, 0.7, G(d.exGain / Math.max(1, d.drive * 0.7), this.out)); shaper.connect(lp); load.connect(G(d.lp1 * 0.7, lp.frequency));
    const inG = G(0, this.out); thr.connect(G(d.inGain * 0.8, inG.gain));
    for (const r of d.intake) { const f = filt('bandpass', r.f, r.q, G(r.g, inG)); sum.connect(f); }
    const nz = noiseLoop(whiteBuf(), this.seed % 2), nzG = G(d.nx.g * 0.02, this.out); nz.connect(filt('bandpass', d.nx.f, d.nx.q, nzG)); load.connect(G(d.nx.g * 0.07, nzG.gain));
    this.fb = { stop() { [rpm, thr, load, nz].concat(oscs).forEach((n) => { try { n.stop(); } catch (e) { /* stopped */ } }); self.out.disconnect(); } };
    this.params = { rpm: rpm.offset, throttle: thr.offset, load: load.offset, pitch: pitch.gain };
    this.scale = { rpm: 1, throttle: 1, load: 1, pitch: 1 / 120 };
  };
  // Per-frame update.  o: {rpm, throttle, load, gear, pan, gain, doppler}
  Engine.prototype.update = function (o, at) {
    const s = this.state, t = at == null ? now() : at;
    if (o.rpm != null) s.rpm = o.rpm;
    if (o.throttle != null) { s.throttle = clamp(o.throttle, 0, 1); if (o.load == null) s.load = s.throttle; }
    if (o.load != null) s.load = clamp(o.load, -1, 1);
    if (o.doppler != null) s.pitch = clamp(o.doppler, 0.5, 2);
    if (o.gear != null) { if (this.gear != null && o.gear !== this.gear) this.shift(o.gear > this.gear ? 1 : -1); this.gear = o.gear; }
    if (o.pan != null) setT(this.pan.pan, clamp(o.pan, -1, 1), 0.04, t);
    if (o.gain != null && o.gain !== this.level) { this.level = o.gain; setT(this.out.gain, o.gain, 0.05, t); }
    if (this.params) for (const k in this.params) this.params[k].setTargetAtTime(s[k] * this.scale[k], t, 0.012);
  };
  // Scheduled automation, used by tests and cutscenes: e.ramp('rpm', 7000, 8)
  Engine.prototype.ramp = function (name, value, at) { this.state[name] = value; if (this.params) this.params[name].linearRampToValueAtTime(value * this.scale[name], at); else this._q = (this._q || []).concat([[name, value, at]]); };
  Engine.prototype.set = function (name, value, at) { this.state[name] = value; if (this.params) this.params[name].setValueAtTime(value * this.scale[name], at || 0); };
  Engine.prototype.shift = function (dir) { if (this.node) this.node.port.postMessage({ shift: dir }); };
  Engine.prototype.clean = function (on) { this._clean = on; if (this.node) this.node.port.postMessage({ clean: on }); };
  Engine.prototype.stop = function (fade) {
    if (this.dead) return; this.dead = true;
    const f = fade == null ? 0.25 : fade, t = now();
    setT(this.out.gain, 0, f / 4, t);
    const kill = () => { if (this.node) { this.node.port.postMessage({ stop: true }); this.node.disconnect(); } if (this.fb) this.fb.stop(); try { this.pan.disconnect(); } catch (e) { /* gone */ } };
    if (offline) return; setTimeout(kill, (f + 0.3) * 1000);
  };
  inst.engine = (type, o) => new Engine(type, o);
  inst.engineTypes = Object.keys(ENGINES);

  // ---- vehicle effects (the player's car or bike) ----
  const veh = inst.vehicle = { engine: null, speedMax: 90, state: {} };
  let vfx = null;
  function buildVehicle() {
    const bus = G(1, vehicleBus), w = whiteBuf(), p = pinkBuf();
    const mk = (buf, off, nodes) => { const src = noiseLoop(buf, off), g = G(0, bus); let n = src; for (const f of nodes) { if (f.frequency) slow(f); n.connect(f); n = f; } n.connect(g); return { src: src, f: nodes, g: g.gain }; };
    const roll = mk(p, 0, [filt('lowpass', 300, 0.7)]);
    const sing = mk(p, 1.3, [filt('bandpass', 700, 0.9)]);
    const scrub = mk(w, 0.4, [filt('bandpass', 480, 1.1), filt('lowpass', 2400, 0.7)]);
    const sq1 = mk(w, 1.1, [filt('bandpass', 800, 30)]), sq2 = mk(w, 2.0, [filt('bandpass', 1210, 34)]);
    const tone = ctx.createOscillator(); tone.type = 'triangle'; tone.frequency.value = 800; const toneG = G(0, bus); tone.connect(filt('lowpass', 2400, 0.7, toneG)); tone.start();
    const vib = ctx.createOscillator(); vib.frequency.value = 6.3; vib.connect(G(9, tone.frequency)); vib.start();
    const gust = G(1), wind = mk(w, 0.9, [filt('bandpass', 500, 0.55), filt('lowpass', 3600, 0.7), gust]);
    const lfo1 = ctx.createOscillator(), lfo2 = ctx.createOscillator(); lfo1.frequency.value = 0.17; lfo2.frequency.value = 0.41;
    lfo1.connect(G(0.11, gust.gain)); lfo2.connect(G(0.07, gust.gain)); lfo1.start(); lfo2.start();
    const wet = mk(w, 1.7, [filt('highpass', 3800, 0.7), filt('bandpass', 6500, 0.6)]);
    const spray = mk(w, 0.2, [filt('bandpass', 1700, 0.7)]);
    return { bus, roll, sing, scrub, sq1, sq2, tone, toneG: toneG.gain, wind, wet, spray };
  }
  veh.use = function (type, o) {
    if (veh.engine && veh.engine.type === type && !veh.engine.dead) return veh.engine;
    if (veh.engine) veh.engine.stop(0.3);
    veh.engine = type ? inst.engine(type, o) : null;
    return veh.engine;
  };
  // o: {rpm, throttle, load, speed (m/s), gear, slip 0..1, wet 0..1}
  veh.update = function (o, at) {
    const t = at == null ? now() : at, s = veh.state;
    Object.assign(s, o);
    if (veh.engine) veh.engine.update(o, t);
    if (!vfx) { vfx = buildVehicle(); vfx.plugged = true; if (!offline && vehLevel <= 0) plugVfx(false); }
    const v = Math.abs(s.speed || 0), vn = clamp(v / veh.speedMax, 0, 1.2), slip = clamp(s.slip || 0, 0, 1), wetness = clamp(s.wet || 0, 0, 1), tc = 0.05;
    setT(vfx.roll.g, 0.55 * Math.pow(vn, 0.8), tc, t); setT(vfx.roll.f[0].frequency, 240 + 520 * vn, tc, t);
    setT(vfx.sing.g, 0.2 * Math.pow(vn, 1.2), tc, t); setT(vfx.sing.f[0].frequency, 480 + 950 * vn, tc, t);
    const grip = Math.min(1, v / 7);
    setT(vfx.scrub.g, 0.6 * Math.pow(slip, 1.1) * grip * (1 - 0.5 * wetness), tc, t); setT(vfx.scrub.f[0].frequency, 420 + 260 * slip, tc, t);
    let q = clamp((slip - 0.35) / 0.5, 0, 1); q = q * q * (3 - 2 * q) * grip * (1 - 0.8 * wetness);   // wet tyres hiss, they do not squeal
    const fs = 760 + 250 * slip + 90 * vn;
    setT(vfx.sq1.g, 7 * q, tc, t); setT(vfx.sq2.g, 4 * q, tc, t); setT(vfx.toneG, 0.07 * q, tc, t);
    setT(vfx.sq1.f[0].frequency, fs, 0.08, t); setT(vfx.sq2.f[0].frequency, fs * 1.51, 0.08, t); setT(vfx.tone.frequency, fs, 0.08, t);
    setT(vfx.wind.g, 0.75 * Math.pow(vn, 1.9), tc, t); setT(vfx.wind.f[0].frequency, 330 + 1400 * vn, tc, t);
    setT(vfx.wet.g, 0.9 * wetness * Math.pow(vn, 0.8), tc, t); setT(vfx.spray.g, 0.5 * wetness * vn + 0.3 * wetness * slip * grip, tc, t);
  };
  veh.tunnel = function (amount, tc, at) {
    if (amount && !tunnelLoaded) { tunnelConv.buffer = ir('tunnel'); tunnelLoaded = true; }
    setT(tunnelSend.gain, clamp(+amount, 0, 1) * 0.55, tc || 0.25, at);
  };
  // Vehicle bus level.  At zero the tyre / wind sources are unplugged after the
  // fade so that on-foot scenes do not pay for them.
  let vehOffTimer = null, vehLevel = 1;
  const plugVfx = (on) => { if (!vfx || vfx.plugged === on) return; vfx.plugged = on; if (on) vfx.bus.connect(vehicleBus); else vfx.bus.disconnect(); };
  veh.level = function (v, tc) {
    vehLevel = v; setT(vehicleBus.gain, v, tc || 0.3);
    if (offline) return;
    clearTimeout(vehOffTimer);
    if (v > 0) plugVfx(true); else vehOffTimer = setTimeout(() => plugVfx(false), ((tc || 0.3) * 5 + 0.2) * 1000);
  };
  // A solid hit.  intensity 0..1
  inst.collision = function (intensity, pan, at) {
    const x = clamp(intensity == null ? 0.6 : intensity, 0, 1), level = x < 0.34 ? 0 : x < 0.7 ? 1 : 2;
    return play(sample('col' + level, () => collisionSound(sr, level)), vehicleBus, { gain: 0.35 + 0.65 * x, rate: 0.93 + 0.14 * rnd(), pan: pan, at: at });
  };
  // Something passes close by.  relSpeed in m/s, side -1 left .. 1 right, size ~1
  inst.whoosh = function (o) {
    o = o || {};
    const v = Math.max(4, o.relSpeed == null ? 40 : o.relSpeed), size = o.size || 1, side = o.side == null ? 1 : o.side;
    const t0 = o.at == null ? now() : o.at, T = clamp(16 / v, 0.2, 1.4) * (0.8 + 0.3 * size), tp = t0 + T * 0.5;
    const m = clamp(v / 343, 0, 0.45), f0 = 950 / Math.sqrt(size), peak = clamp(0.3 + v / 100, 0, 1.3) * Math.min(1.5, size);
    const src = ctx.createBufferSource(); src.buffer = whiteBuf(); src.loop = true;
    const bp = filt('bandpass', f0, 1.8), g = G(0), pan = ctx.createStereoPanner();
    src.connect(bp); bp.connect(g); g.connect(pan); pan.connect(vehicleBus);
    bp.frequency.setValueAtTime(f0 * (1 + m), t0); bp.frequency.exponentialRampToValueAtTime(f0 * (1 + m * 0.85), tp - T * 0.08);
    bp.frequency.exponentialRampToValueAtTime(f0 * (1 - m * 0.85), tp + T * 0.1); bp.frequency.exponentialRampToValueAtTime(f0 * (1 - m), t0 + T);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, tp); g.gain.exponentialRampToValueAtTime(0.0001, t0 + T); g.gain.setValueAtTime(0, t0 + T + 0.001);
    pan.pan.setValueAtTime(clamp(side * 0.25, -1, 1), t0); pan.pan.linearRampToValueAtTime(clamp(side * 0.95, -1, 1), tp); pan.pan.linearRampToValueAtTime(clamp(side * 0.6, -1, 1), t0 + T);
    if (size > 1.2) { // a big object pushes air: add a low thud at the moment it passes
      const lp = filt('lowpass', 140, 0.8), lg = G(0, pan); src.connect(lp); lp.connect(lg);
      lg.gain.setValueAtTime(0.0001, tp - T * 0.2); lg.gain.exponentialRampToValueAtTime(peak * 1.6, tp); lg.gain.exponentialRampToValueAtTime(0.0001, tp + T * 0.3); lg.gain.setValueAtTime(0, tp + T * 0.3 + 0.001);
    }
    src.start(t0, rnd() * 2); src.stop(t0 + T + 0.05);
    src.onended = () => { try { pan.disconnect(); } catch (e) { /* gone */ } };
    return T;
  };

  // ---- on foot ----
  const FOOTSTEPS = false;
  const SURFACES = { wood: 'wood', carpet: 'carpet', rug: 'carpet', stone: 'stone', marble: 'stone', wet: 'wet', pavement: 'wet', asphalt: 'wet' };
  let lastStep = -1;
  // Footsteps are off for the whole game: the player found the walking noise annoying. Scenes may still call step(); it plays nothing.
  inst.step = function (surface, loudness, pan, at) {
    if (!FOOTSTEPS) return null;
    const s = SURFACES[surface] || 'wood'; let v = (rnd() * 5) | 0; if (v === lastStep) v = (v + 1 + ((rnd() * 3) | 0)) % 5; lastStep = v;
    const l = loudness == null ? 1 : loudness;
    return play(sample('step_' + s + v, () => footstep(sr, s, v)), footBus, { gain: 0.6 * l * (0.85 + 0.3 * rnd()), rate: (0.95 + 0.1 * rnd()) * (0.94 + 0.06 * Math.min(1.5, l)), pan: pan, at: at });
  };
  inst.door = function (kind, o) {
    o = o || {}; const k = kind === 'close' ? 'close' : 'open', heavy = !!o.heavy;
    return play(sample('door_' + k + heavy, () => doorSound(sr, k, heavy)), footBus, { gain: (o.gain == null ? 1 : o.gain) * 0.8, rate: 0.97 + 0.06 * rnd(), pan: o.pan, at: o.at });
  };
  inst.rustle = function (amount, at) {
    const v = (rnd() * 3) | 0;
    return play(sample('rustle' + v, () => rustle(sr, v)), footBus, { gain: 0.5 * (amount == null ? 1 : amount), rate: 0.9 + 0.2 * rnd(), at: at });
  };
  inst.phone = function (kind, o) {
    o = o || {};
    const buf = kind === 'sms' ? sample('sms', () => phoneSms(sr)) : sample('buzz', () => phoneBuzz(sr));
    return play(buf, o.world ? footBus : uiBus, { gain: (o.gain == null ? 1 : o.gain) * (kind === 'sms' ? 0.7 : 0.8), pan: o.pan, at: o.at });
  };
  inst.ui = function (kind, at) {
    const k = ['move', 'select', 'back', 'confirm', 'tick'].indexOf(kind) < 0 ? 'tick' : kind;
    return play(sample('ui_' + k, () => uiSound(sr, k)), uiBus, { gain: 0.6, at: at });
  };
  // Ambience beds: fireplace crackle, room tone and a club crowd, each a seamless loop.
  // The crowd is in the same room as the music, so the wall (music.openness)
  // muffles both: behind a closed door it is a faint murmur with no glasses.
  const crowdGain = G(1, ambBus), crowdLP = slow(filt('lowpass', 20000, 0.6, crowdGain)), crowdIn = G(1, crowdLP);
  inst._crowd = { lp: crowdLP, gain: crowdGain };
  const amb = {};
  let clubBuild = null, wantClub = null;
  const buildClub = () => clubBuild || (clubBuild = buildSliced(clubGen(sr), 4).then((pcm) => {
    sample('amb_club', () => pcm);
    if (wantClub && wantClub.level) inst.ambience({ club: wantClub.level, clubPan: wantClub.pan }, wantClub.fade);
  }));
  inst.ambience = function (o, fade, at) {
    const makers = { fire: () => fireLoop(sr), room: () => roomLoop(sr), club: () => clubLoop(sr) }, base = { fire: 0.75, room: 0.5, club: 0.8 };
    for (const k in makers) {
      if (o[k] == null) continue;
      if (k === 'club' && !offline && !cache.amb_club) {    // not built yet: build it in slices, then fade it in
        wantClub = { level: o[k], pan: o.clubPan == null ? wantClub && wantClub.pan : o.clubPan, fade: fade };
        if (o[k]) buildClub();
        continue;
      }
      if (!amb[k]) {
        if (!o[k]) continue;
        const src = ctx.createBufferSource(); src.buffer = sample('amb_' + k, makers[k]); src.loop = true;
        const g = G(0), p = ctx.createStereoPanner(); src.connect(g); g.connect(p); p.connect(k === 'club' ? crowdIn : ambBus); src.start(at || 0, offline ? 0 : rnd() * 3);
        amb[k] = { src: src, g: g, p: p };
      }
      const f = fade == null ? 1.2 : fade;
      setT(amb[k].g.gain, clamp(o[k], 0, 2) * base[k], f / 3 + 0.005, at);
      if (o[k + 'Pan'] != null) setT(amb[k].p.pan, o[k + 'Pan'], 0.2, at);
      clearTimeout(amb[k].off);
      if (!o[k] && !offline) { // a bed faded to nothing stops playing
        const a = amb[k]; a.off = setTimeout(() => { try { a.src.stop(); } catch (e) { /* stopped */ } a.p.disconnect(); if (amb[k] === a) delete amb[k]; }, (f * 2 + 0.3) * 1000);
      }
    }
  };
  // Build the heavier buffers ahead of time so the first use does not hitch.
  inst.preload = function (what) {
    (what || ['steps', 'amb', 'ir']).forEach((w) => {
      if (w === 'steps' && FOOTSTEPS) ['wood', 'carpet', 'stone', 'wet'].forEach((s) => { for (let v = 0; v < 5; v++) sample('step_' + s + v, () => footstep(sr, s, v)); });
      if (w === 'amb') { sample('amb_fire', () => fireLoop(sr)); sample('amb_room', () => roomLoop(sr)); }
      if (w === 'club') { if (offline) sample('amb_club', () => clubLoop(sr)); else buildClub(); }
      if (w === 'ir') Object.keys(IRS).forEach(ir);
    });
  };

  // ---- housekeeping tick: music look-ahead and automatic dialogue ducking ----
  inst._tick = function () {
    if (inst.music) inst.music._pump();
    if (!offline) {
      dlgTap.getFloatTimeDomainData(dlgData);
      let e = 0; for (let i = 0; i < dlgData.length; i++) e += dlgData[i] * dlgData[i];
      if (Math.sqrt(e / dlgData.length) > 0.012) duckHold = now() + 0.35;
      if (!manualDuck) applyDuck(now() < duckHold);
    }
  };
  slow(wallLP1); slow(wallLP2);
  inst._wall = { gain: wallGain, shelf: wallShelf, lp1: wallLP1, lp2: wallLP2 };
  inst.output = outGain;                       // final node before the speakers: tap it for meters
  inst._ir = ir;
  inst.music = makeMusic(inst);
  inst.scene = makeScenes(inst);
  if (!offline) inst._timer = setInterval(inst._tick, 40);
  inst.space('room', 0.18);
  return inst;
}
// Chrome's DynamicsCompressor adds make-up gain; this trims it back to unity for
// quiet signals (measured, see audio/README.md "Checks").
const COMP_TRIM = 0.748;

// ==== 7 music ==============================================================
// Four original cues.  Nothing is pre-recorded: a bar scheduler asks the cue to
// place one bar of notes at a time on the audio clock (bar n starts at exactly
// t0 + n * barDur, so loops cannot drift).  Each cue has intro / loop / outro
// sections; with variation on, fills and ornaments are re-rolled every pass.
function makeMusic(inst) {
  const ctx = inst.ctx, sr = inst.sampleRate, G = inst._G, filt = inst._filt, offline = inst.offline;
  const M = { current: null, players: [], vary: true };
  let openness = 1;
  const hit = (name) => inst._sample('drum_' + name, () => drumHit(name, sr));
  const breakBuf = () => inst._sample('break', () => renderBreak(sr));

  // ---- one playing cue ----
  function Player(name, o) {
    const def = this.def = CUES[name]; this.name = name;
    this.out = G(0, inst.musicIn);
    this.bus = G(def.gain, this.out);
    this.pumpGain = G(1, this.bus);                 // side-chain style dip on the kick
    this.drums = G(1, this.bus);
    const conv = ctx.createConvolver(); conv.buffer = inst._ir(def.ir || 'plate'); conv.connect(G(def.rev == null ? 1.2 : def.rev, this.bus));
    this.revSend = G(1, conv);
    this.barDur = 240 / def.bpm; this.s16 = this.barDur / 16;
    const dl = ctx.createDelay(2), fb = G(def.fb == null ? 0.36 : def.fb, dl), dlp = filt('lowpass', 3200, 0.7, fb);
    dl.delayTime.value = (def.delayBeats || 0.75) * 60 / def.bpm; dl.connect(dlp); dl.connect(G(0.3, this.revSend));
    if (def.wide) {                                  // echoes alternate left and right
      const m = ctx.createChannelMerger(2), d2 = ctx.createDelay(1); d2.delayTime.value = dl.delayTime.value / 2; dl.connect(m, 0, 0); dl.connect(d2); d2.connect(m, 0, 1); m.connect(G(0.8, this.pumpGain));
    } else dl.connect(G(0.8, this.pumpGain));
    this.dlySend = G(1, dl);
    this.t0 = o.at; this.next = 0; this.from = o.from == null ? 0 : ((Math.floor(o.from) % def.loop) + def.loop) % def.loop; this.introBars = o.intro === false || o.from != null ? 0 : def.intro;
    this.outroAt = o.bars != null ? this.introBars + o.bars : null; this.done = false; this.dead = false;
    this.vary = o.vary == null ? M.vary : o.vary;
    this.live = new Set(); this.x = def.setup ? def.setup(this, G, filt) : {};
  }
  Player.prototype.keep = function (node, until) {
    this.live.add(node); node.onended = () => this.live.delete(node); if (until != null) node.stop(until); return node;
  };
  Player.prototype.section = function (n) {
    const d = this.def;
    if (this.outroAt != null && n >= this.outroAt) return n - this.outroAt < d.outro ? ['outro', n - this.outroAt, 0] : null;
    if (n < this.introBars) return ['intro', n + d.intro - this.introBars, 0];
    const m = n - this.introBars + this.from; return ['loop', m % d.loop, Math.floor(m / d.loop)];
  };
  Player.prototype.pump = function (until) {
    while (!this.done && !this.dead && this.t0 + this.next * this.barDur < until) {
      const s = this.section(this.next);
      if (!s) { this.done = true; this.endTime = this.t0 + this.next * this.barDur + 6; break; }
      this.def.bar(env(this, this.next, s[0], s[1], s[2]));
      this.next++;
    }
  };
  Player.prototype.fadeIn = function (fade, at) {
    const g = this.out.gain; g.setValueAtTime(0, at);
    if (fade > 0.02) g.linearRampToValueAtTime(1, at + fade); else g.setValueAtTime(1, at);
  };
  Player.prototype.kill = function (fade, at) {
    if (this.dead) return; this.dead = true;
    const t = at == null ? ctx.currentTime : at, f = Math.max(0.02, fade == null ? 1.5 : fade);
    if (this.out.gain.cancelAndHoldAtTime) this.out.gain.cancelAndHoldAtTime(t); else this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0, t, f / 4);
    const end = t + f * 1.6;
    this.live.forEach((n) => { try { n.stop(end); } catch (e) { /* not started */ } });
    this.endTime = end + 0.1;
  };
  Player.prototype.dispose = function () { try { this.out.disconnect(); } catch (e) { /* gone */ } this.live.clear(); };

  // ---- the vocabulary a cue writes its bars with ----
  function env(p, n, section, k, pass) {
    const def = p.def, E = { p: p, n: n, section: section, k: k, pass: pass, t: p.t0 + n * p.barDur, bar: p.barDur, s: p.s16, swing: def.swing || 0 };
    E.rnd = rng((p.vary ? n * 7919 + 13 : (section.length * 131 + k) * 7919 + 5) + def.bpm);
    E.vary = p.vary;
    E.at = (step) => E.t + step * E.s + ((step & 1) && step === Math.floor(step) ? E.swing * E.s : 0);
    // a rendered drum hit
    E.hit = (name, step, gain, o) => {
      o = o || {};
      const s = ctx.createBufferSource(); s.buffer = hit(name); s.playbackRate.value = o.rate || 1;
      const g = G(gain, o.dest || p.drums); s.connect(g);
      if (o.rev) g.connect(G(o.rev, p.revSend));
      s.start(E.at(step)); p.keep(s);
    };
    // side-chain dip at the given steps
    E.duck = (steps, depth, rel) => { for (const st of steps) { const t = E.at(st); p.pumpGain.gain.setTargetAtTime(depth, Math.max(0, t - 0.012), 0.004); p.pumpGain.gain.setTargetAtTime(1, t + 0.012, rel || 0.09); } };
    const oscs = (type, f, t, end, dest, cents) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; if (cents) o.detune.value = cents; o.connect(dest); o.start(t); p.keep(o, end); return o; };
    const sends = (g, o) => { if (o.rev) g.connect(G(o.rev, p.revSend)); if (o.dly) g.connect(G(o.dly, p.dlySend)); };
    // warm sustained chord: detuned pairs per note through one low-pass
    E.pad = (midis, step, len, o) => {
      o = o || {};
      const t = E.at(step), dur = len * E.s, att = Math.min(o.attack || 0.5, dur * 0.9), rel = o.release || 1.2, end = t + dur + rel * 2;
      const g = G(0, o.dest || p.pumpGain), lvl = (o.gain || 0.3) / midis.length * (o.wide ? 1.3 : 1);
      // wide: the two halves of each detuned pair go left and right, each through its own low-pass
      const mg = o.wide ? ctx.createChannelMerger(2) : null, lp = filt('lowpass', o.cutoff || 900, 0.5, mg ? null : g), lpR = mg ? filt('lowpass', o.cutoff || 900, 0.5) : lp;
      if (mg) { lp.connect(mg, 0, 0); lpR.connect(mg, 0, 1); mg.connect(g); }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + att); g.gain.setTargetAtTime(0, t + dur, rel / 3);
      if (o.sweep) [lp, lpR].forEach((q) => { q.frequency.setValueAtTime(o.cutoff, t); q.frequency.linearRampToValueAtTime(o.sweep, t + dur); });
      for (const m of midis) { const f = mtof(m), d = o.detune == null ? 7 : o.detune; oscs(o.wave || 'sawtooth', f, t, end, lp, -d); oscs(o.wave || 'sawtooth', f, t, end, lpR, d); if (o.sub) { const sb = G(0.5, lp); if (mg) sb.connect(lpR); oscs('sine', f / 2, t, end, sb, 0); } }
      sends(g, o);
    };
    // A monophonic synth line for one bar: one set of oscillators whose pitch
    // steps from note to note under a re-triggered envelope (cheap, and it is
    // how the hardware did it).  events: [step, length, midi, velocity, slideTo]
    //   'sub' sine + a little second harmonic   'reese' detuned saws + sub
    //   'house' round plucked bass              'pluck' bright arpeggio voice
    E.line = (kind, events, o) => {
      o = o || {}; if (!events.length) return;
      const last = events[events.length - 1], tA = E.at(events[0][0]), tEnd = E.at(last[0]) + last[1] * E.s + 0.35;
      const g = G(0, o.dest || p.pumpGain), voices = []; g.gain.setValueAtTime(0, tA);
      const add = (type, mult, dest, cents) => voices.push([oscs(type, 110, tA, tEnd, dest, cents), mult]);
      const K = { reese: [420, 1.4, 0.6, 2.2, 0.12], house: [240, 1.1, 0.6, 3.5, 0.05], pluck: [1400, 2.4, 1, 5, 0.03] }[kind];
      let lp = null; const c = o.cutoff || (K ? K[0] : 0);
      if (kind === 'sub') { add('sine', 1, g, 0); add('sine', 2, G(0.16, g), 0); add('triangle', 3, G(0.035, g), 0); }
      else {
        lp = filt('lowpass', c, K[1], G(K[2], g));
        if (kind !== 'pluck') add('sine', 1, G(0.52, g), 0);
        add('sawtooth', 1, lp, kind === 'pluck' ? -5 : -13);
        add(kind === 'pluck' ? 'square' : 'sawtooth', 1, kind === 'pluck' ? G(0.35, lp) : lp, kind === 'pluck' ? 5 : 13);
        if (kind === 'reese') add('sawtooth', 2, G(0.3, lp), 5);
      }
      for (const ev of events) {
        const t = E.at(ev[0]), dur = ev[1] * E.s - 0.012, f = mtof(ev[2]), vel = ev[3];
        for (const v of voices) {
          v[0].frequency.setValueAtTime(f * v[1], t);
          if (ev[4] != null) { v[0].frequency.setValueAtTime(f * v[1], t + dur * 0.45); v[0].frequency.exponentialRampToValueAtTime(mtof(ev[4]) * v[1], t + dur); }
        }
        if (kind === 'pluck') { g.gain.setTargetAtTime(vel, t, 0.002); g.gain.setTargetAtTime(0, t + 0.006, o.decay || 0.07); }
        else { g.gain.setTargetAtTime(vel, t, 0.004); g.gain.setTargetAtTime(0, t + dur, 0.02); }
        if (lp) { lp.frequency.setValueAtTime(Math.min(c * K[3], 14000), t); lp.frequency.setTargetAtTime(c, t, K[4]); }
      }
      sends(g, o);
    };
    // Filtered chord stabs: the chord is held for the bar and gated per stab.
    // events: [step, length, velocity]
    E.stabs = (midis, events, o) => {
      o = o || {}; if (!events.length) return;
      const last = events[events.length - 1], tA = E.at(events[0][0]), tEnd = E.at(last[0]) + last[1] * E.s + 0.45, c = o.cutoff || 900;
      const g = G(0, o.dest || p.pumpGain), lp = filt('lowpass', c, o.q || 1.8, g); g.gain.setValueAtTime(0, tA);
      for (const m of midis) { oscs('sawtooth', mtof(m), tA, tEnd, lp, -6); oscs('square', mtof(m), tA, tEnd, G(0.4, lp), 6); }
      for (const ev of events) {
        const t = E.at(ev[0]), dur = ev[1] * E.s, lvl = ev[2] / midis.length;
        lp.frequency.setValueAtTime(Math.min(c * 3, 12000), t); lp.frequency.setTargetAtTime(c, t, 0.05);
        g.gain.setTargetAtTime(lvl, t, 0.002); g.gain.setTargetAtTime(0, t + 0.008, dur / 2.2);
      }
      sends(g, o);
    };
    // electric-piano / bell: two-operator FM.  ratio 1 = EP, 3.5 = bell
    E.fm = (midi, step, len, vel, o) => {
      o = o || {};
      const t = E.at(step), dur = len * E.s, f = mtof(midi), ratio = o.ratio || 1, dec = o.decay || Math.max(0.25, dur * 0.7), end = t + dur + (o.release || 0.12) * 6 + 0.05;
      const g = G(0, o.dest || p.pumpGain);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.004); g.gain.setTargetAtTime(vel * (o.sustain == null ? 0.25 : o.sustain), t + 0.004, dec / 2); g.gain.setTargetAtTime(0, t + dur, o.release || 0.12);
      const car = oscs('sine', f, t, end, g, 0), idx = G(0, car.frequency), mod = oscs('sine', f * ratio, t, end, idx, 0), i0 = (o.index == null ? 1.4 : o.index) * f;
      idx.gain.setValueAtTime(i0, t); idx.gain.setTargetAtTime(i0 * 0.15, t, o.indexDecay || 0.18);
      void mod;
      if (o.tine) { // the tine: a short bright partial two octaves up
        const tg = G(0, g), tn = oscs('sine', f * 4, t, Math.min(end, t + 0.5), tg, 0); void tn;
        tg.gain.setValueAtTime(o.tine, t); tg.gain.setTargetAtTime(0, t, 0.05);
      }
      sends(g, o);
    };
    // Rhodes-like chord: one FM voice per note, the top note a little louder,
    // optionally strummed.  Meant for a cue's tremolo bus (see liquidRig).
    E.rhodes = (midis, step, len, vel, o) => {
      o = Object.assign({ index: 2.1, indexDecay: 0.22, sustain: 0.3, release: 0.16, tine: 0.3 }, o);
      midis.forEach((m, i) => E.fm(m, step + (o.strum || 0) * i, len - (o.strum || 0) * i, vel / Math.sqrt(midis.length) * (i === midis.length - 1 ? 1.2 : 1), o));
    };
    // Vocal-like line ("ooh"): two detuned saws and a triangle with delayed
    // vibrato and a glide into the note, meant to be played into a formant bank.
    E.vox = (midi, step, len, vel, o) => {
      o = o || {};
      const t = E.at(step), dur = len * E.s, f = mtof(midi), att = o.attack || 0.09, rel = o.release || 0.18, end = t + dur + rel * 5;
      const g = G(0, o.dest || p.pumpGain);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + att); g.gain.setTargetAtTime(vel * 0.75, t + att, 0.5); g.gain.setTargetAtTime(0, t + dur, rel);
      const vs = [oscs('sawtooth', f, t, end, g, -8), oscs('sawtooth', f, t, end, g, 8), oscs('triangle', f, t, end, G(0.6, g), 0)];
      const vd = G(0), vib = oscs('sine', 5.2, t, end, vd, 0); void vib;
      vd.gain.setValueAtTime(0, t + 0.14); vd.gain.linearRampToValueAtTime(f * 0.007, t + 0.5);
      vs.forEach((os) => { vd.connect(os.frequency); if (o.from != null) { os.frequency.setValueAtTime(mtof(o.from), t); os.frequency.exponentialRampToValueAtTime(f, t + 0.1); } });
    };
    // singing lead with delayed vibrato
    E.lead = (midi, step, len, vel, o) => {
      o = o || {};
      const t = E.at(step), dur = len * E.s, f = mtof(midi), end = t + dur + 0.5;
      const g = G(0, o.dest || p.pumpGain), lp = filt('lowpass', o.cutoff || 2600, 0.8, g);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.03); g.gain.setTargetAtTime(0, t + dur, 0.09);
      const a = oscs('triangle', f, t, end, lp, 0), b = oscs('sine', f * 2, t, end, G(0.22, lp), 0), c = oscs('sawtooth', f, t, end, G(0.12, lp), 4);
      const vd = G(0), vib = oscs('sine', 5.6, t, end, vd, 0); void vib;
      vd.gain.setValueAtTime(0, t + 0.12); vd.gain.linearRampToValueAtTime(f * 0.006, t + 0.4);
      vd.connect(a.frequency); vd.connect(b.frequency); vd.connect(c.frequency);
      if (o.from != null) [a, c].forEach((os) => { os.frequency.setValueAtTime(mtof(o.from), t); os.frequency.exponentialRampToValueAtTime(f, t + 0.07); });
      sends(g, o);
    };
    // one slice of the rendered break.  rate 1.25 turns 136 BPM into 170.
    E.slice = (index, step, len16, gain, o) => {
      o = o || {};
      const src = ctx.createBufferSource(), rate = (o.rate || 1) * def.bpm / BREAK_BPM, t = E.t + step * E.s, dur = len16 * E.s, sl = 30 / BREAK_BPM;
      src.buffer = breakBuf(); src.playbackRate.value = rate;
      const g = G(0, o.dest || p.drums);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.0015); g.gain.setValueAtTime(gain, t + dur - 0.004); g.gain.linearRampToValueAtTime(0, t + dur);
      src.connect(g); src.start(t, index * sl); p.keep(src, t + dur + 0.004);
    };
    return E;
  }

  // ---- transport ----
  // half a second ahead; further while the page is hidden (timers slow down) and just after the start (the scene is still loading)
  const horizon = () => ctx.currentTime + (!offline && (ctx.currentTime < 4 || (typeof document !== 'undefined' && document.hidden)) ? 2.6 : 0.5);
  M._pump = function () {
    const until = horizon();
    for (let i = M.players.length - 1; i >= 0; i--) {
      const p = M.players[i]; p.pump(until);
      if ((p.dead || p.done) && !offline && ctx.currentTime > p.endTime) { p.dispose(); M.players.splice(i, 1); if (M.current === p) M.current = null; }
    }
  };
  // Start a cue (cross-fading from whatever is playing).
  //   o.fade seconds, o.intro false to skip the intro, o.from = loop bar to start on (implies no intro), o.bars = loop bars before an automatic outro,
  //   o.at start time, o.vary false for an exactly repeating loop
  M.play = function (name, o) {
    o = Object.assign({}, o);
    if (!CUES[name]) throw new Error('Sound13: unknown music cue "' + name + '"');
    const cur = M.current;
    if (cur && cur.name === name && !cur.dead && cur.outroAt == null && !o.restart) return cur;
    if (!offline && o.at == null) M.preload(name);          // build the drums first: the clock runs while we do
    const at = o.at == null ? ctx.currentTime + 0.15 : o.at, fade = o.fade == null ? (cur ? 2.5 : 0.02) : o.fade;
    if (cur) cur.kill(fade, at);
    o.at = at;
    const p = M.files[name] && !o.generate ? new FilePlayer(name, M.files[name], o) : new Player(name, o); p.fadeIn(fade, at);
    M.players.push(p); M.current = p; M._pump();
    return p;
  };
  // Stop.  {outro:true} lets the cue play its ending from the next bar line; otherwise fade.
  M.stop = function (o) {
    o = o || {}; const p = M.current; if (!p) return;
    if (o.outro && !p.dead && !p.file) { if (p.outroAt == null) p.outroAt = Math.max(p.next, 0); } else { p.kill(o.fade == null ? 1.5 : o.fade, o.at); M.current = null; }
  };
  // 0 = heard through a wall (bass thump only), 1 = in the room.
  M.openness = function (x, tc, at) {
    if (x == null) return openness;
    openness = clamp(x, 0, 1);
    const w = inst._wall, t = at == null ? ctx.currentTime : at, k = tc == null ? 0.12 : Math.max(0.005, tc);
    const f = 140 * Math.pow(20000 / 140, Math.pow(openness, 1.3));
    w.lp1.frequency.setTargetAtTime(f, t, k); w.lp2.frequency.setTargetAtTime(Math.min(20000, f * 1.7), t, k);
    w.shelf.gain.setTargetAtTime(9 * Math.pow(1 - openness, 1.5), t, k); w.gain.gain.setTargetAtTime(0.28 + 0.72 * Math.pow(openness, 0.8), t, k);   // quieter outside, so that going in is a lift
    inst._crowd.lp.frequency.setTargetAtTime(260 * Math.pow(20000 / 260, Math.pow(openness, 1.2)), t, k); inst._crowd.gain.gain.setTargetAtTime(0.12 + 0.88 * Math.pow(openness, 1.4), t, k);
    return openness;
  };
  // Where the music is: use it to pulse lights on the beat.
  M.state = function () {
    const p = M.current; if (!p) return { cue: null, section: 'stopped', bar: 0, beat: 0, phase: 0, bpm: 0, openness: openness };
    const pos = Math.max(0, (ctx.currentTime - p.t0) / p.barDur), n = Math.floor(pos), s = p.section(n), beats = (pos - n) * 4;
    return { cue: p.name, section: s ? s[0] : 'ended', bar: s ? s[1] : 0, beat: Math.floor(beats), phase: beats % 1, bpm: p.def.bpm, openness: openness };
  };
  // ---- pre-rendered loops ----
  // M.register('altair', source, {bpm: 174, bars: 64}) makes M.play('altair')
  // play that file instead of generating the cue (far cheaper).  source is a
  // URL, an ArrayBuffer of an encoded file, or an AudioBuffer.  If it cannot be
  // loaded the generated cue plays instead.
  M.files = {};
  M.register = function (name, source, o) { M.files[name] = Object.assign({ source: source, buffer: null }, o); };
  const loadFile = (f) => f.buffer || (f.buffer = (f.source && typeof f.source.getChannelData === 'function') ? Promise.resolve(f.source)
    : (typeof f.source === 'string' ? fetch(f.source).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }) : Promise.resolve(f.source))
      .then((ab) => new Promise((res, rej) => { const pr = ctx.decodeAudioData(ab.slice(0), res, rej); if (pr && pr.catch) pr.catch(rej); })));
  function FilePlayer(name, f, o) {
    this.name = name; this.file = f; this.def = { bpm: f.bpm || 0, loop: f.bars || 1 }; this.barDur = f.bpm ? 240 / f.bpm : 1;
    this.out = G(0, inst.musicIn); this.t0 = o.at; this.dead = false; this.done = false; this.outroAt = null; this.next = 0; this.endTime = Infinity; this.src = null;
    loadFile(f).then((buf) => {
      if (this.dead) return;
      const src = this.src = ctx.createBufferSource(), want = f.bpm && f.bars ? f.bars * 240 / f.bpm : buf.duration;
      // a decoder that leaves the MP3 encoder delay in makes the buffer longer than the loop: skip it
      const extra = buf.duration - want, lead = extra > 0.02 ? Math.min(extra, 1105 / (f.sampleRate || 48000)) : 0;
      src.buffer = buf; src.loop = f.loop !== false; src.loopStart = lead; src.loopEnd = Math.min(buf.duration, lead + want);
      src.connect(G(f.gain == null ? 1 : f.gain, this.out));
      this.t0 = Math.max(o.at, ctx.currentTime + 0.03); const skip = this.barDur * (((o.from || 0) % this.def.loop + this.def.loop) % this.def.loop); src.start(this.t0, lead + skip); this.startAt = this.t0; this.t0 -= skip;
      if (this.pendingFade != null) { this.out.gain.setValueAtTime(0, this.startAt); this.out.gain.linearRampToValueAtTime(1, this.startAt + Math.max(0.02, this.pendingFade)); }
    }).catch((err) => {
      if (typeof console !== 'undefined') console.warn('Sound13: could not load music file for "' + name + '", generating it instead', err);
      delete M.files[name];
      if (!this.dead && M.current === this) { this.dead = true; this.endTime = 0; M.current = null; M.play(name, Object.assign({}, o, { at: null, generate: true })); }
    });
  }
  FilePlayer.prototype.pump = function () {};
  FilePlayer.prototype.section = function (n) { return ['loop', ((n % this.def.loop) + this.def.loop) % this.def.loop, Math.floor(n / this.def.loop)]; };
  FilePlayer.prototype.fadeIn = function (fade) { this.pendingFade = fade; };
  FilePlayer.prototype.kill = function (fade, at) {
    if (this.dead) return; this.dead = true;
    const t = at == null ? ctx.currentTime : at, f = Math.max(0.02, fade == null ? 1.5 : fade);
    if (this.out.gain.cancelAndHoldAtTime) this.out.gain.cancelAndHoldAtTime(t); else this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0, t, f / 4);
    if (this.src) { try { this.src.stop(t + f * 1.6); } catch (e) { /* not started */ } }
    this.endTime = t + f * 1.6 + 0.1;
  };
  FilePlayer.prototype.dispose = function () { try { this.out.disconnect(); } catch (e) { /* gone */ } };
  M.preload = function (name) { if (M.files[name]) { loadFile(M.files[name]).catch(() => {}); return; } const d = CUES[name]; if (d) { (d.hits || []).forEach(hit); if (d.usesBreak) breakBuf(); inst._ir(d.ir || 'plate'); } };
  M.cues = Object.keys(CUES);
  return M;
}

// ---- shared by the two liquid drum and bass cues (altair, city) ----
// The rig: every harmonic part runs through low-pass filters that the
// arrangement sweeps (breakdowns, builds); the Rhodes goes through a stereo
// tremolo; "ooh" and choir parts go through fixed vowel formants; the drums
// have their own filters for the build.
function liquidRig(p, G, filt, o) {
  const ctx = p.out.context, x = { lps: [], cut: 18000 };
  const bus = (rev, dly) => { const lp = filt('lowpass', 18000, 0.8, p.pumpGain); if (rev) lp.connect(G(rev, p.revSend)); if (dly) lp.connect(G(dly, p.dlySend)); x.lps.push(lp); return G(1, lp); };
  x.keys = bus(0.32, 0.1); x.pad = bus(0.4, 0); x.air = bus(0.7, 0.35);
  const pan = ctx.createStereoPanner(), lfo = ctx.createOscillator(), depth = G(o.trem == null ? 0.4 : o.trem, pan.pan);
  lfo.frequency.value = o.tremHz || 4.7; lfo.connect(depth); lfo.start(p.t0); p.keep(lfo);
  pan.connect(x.keys); x.ep = G(1, pan);
  const formants = (dest, set) => { const inp = G(1); set.forEach(([f, q, g]) => { const b = filt('bandpass', f, q); inp.connect(b); b.connect(G(g, dest)); }); return inp; };
  x.ooh = formants(x.air, [[360, 2.6, 1.0], [800, 3.2, 0.55], [2600, 5, 0.1]]);
  x.choir = formants(x.pad, [[600, 2.5, 1.0], [1050, 3.5, 0.6], [2700, 5, 0.2]]);
  x.dhp = filt('highpass', 20, 0.7, p.drums); x.dr = G(1, x.dhp);
  const seat = (v) => { const q = ctx.createStereoPanner(); q.pan.value = v; q.connect(G(1.2, x.dr)); return q; };
  x.hatP = seat(0.28); x.shkP = seat(-0.4); x.rideP = seat(0.45); x.arpP = ctx.createStereoPanner(); x.arpP.pan.value = -0.35; x.arpP.connect(x.air);
  x.brk = G(1, filt('highpass', o.breakHp || 320, 0.7, x.dr));
  // a few milliseconds of delay on one side opens the break out without touching the kick and snare under it
  { const m = ctx.createChannelMerger(2), d = ctx.createDelay(0.05), side = G(0.5, filt('highpass', 2500, 0.7, d)), inv = G(-1); d.delayTime.value = 0.009; x.brk.connect(side); d.connect(m, 0, 0); d.connect(inv); inv.connect(m, 0, 1); m.connect(x.dr); }
  // sweep(t, to, seconds): move the filters from where they are to `to`
  x.sweep = (t, to, dur) => { x.lps.forEach((lp) => { lp.frequency.setValueAtTime(x.cut, t); lp.frequency.exponentialRampToValueAtTime(to, t + Math.max(0.02, dur)); }); x.cut = to; };
  x.drumHp = (t, from, to, dur) => { x.dhp.frequency.setValueAtTime(from, t); x.dhp.frequency.exponentialRampToValueAtTime(to, t + dur); };
  return x;
}
// One bar of liquid drum and bass.  L says how much of each part plays.
function liquidBar(E, def, L) {
  const p = E.p, x = p.x, r = E.rnd, k = E.k, h = k % 8, prog = L.prog || def.prog, ci = prog[h % prog.length], ch = def.chords[ci], root = ch[0], notes = ch[1], maj = ch[2] === 'maj', D = x.dr;
  const nextRoot = def.chords[h === 7 && L.nextChord != null ? L.nextChord : prog[(h + 1) % prog.length]][0];
  let span = 1; while (h + span < prog.length && prog[h + span] === ci) span++;                 // bars this chord lasts from here
  const fresh = h === 0 || prog[h - 1] !== ci || L.fresh;
  if (L.crash) E.hit('crash', 0, 0.26 * L.crash, { rev: 0.4 });
  if (L.riser) E.hit('riser', 0, 0.4 * L.riser, { rate: 2.9 / (E.bar * 2), rev: 0.3 });
  // drums: a rolling two-step.  Kick on 1 and the "and" of 3, snare on 2 and 4.
  if (L.kick) {
    E.hit('kickDnb', 0, 0.7 * L.kick, { dest: D });
    if (!L.half) E.hit('kickDnb', 10, 0.62 * L.kick, { dest: D });
    if (L.kick >= 1 && h % 4 === 3 && !L.fill) E.hit('kickDnb', 7, 0.3, { dest: D });
    E.duck(L.half ? [0] : [0, 10], 0.5, 0.08);
  }
  if (L.half) { E.hit('rim', 8, 0.4 * L.half, { rev: 0.4, dest: D }); }
  if (L.snare) {
    E.hit('snareDnb', 4, 0.62 * L.snare, { rev: 0.14, dest: D });
    if (L.fill === 1) [[11, 0.2], [12, 0.5], [13, 0.28], [14, 0.4], [15, 0.54]].forEach(([s, g]) => E.hit('snareDnb', s, g * L.snare, { rev: 0.16, dest: D }));
    else E.hit('snareDnb', 12, 0.62 * L.snare, { rev: 0.14, dest: D });
  }
  if (L.ghost) {                                             // ghost snares between the backbeats
    E.hit('snareDnb', 7, 0.1 * L.ghost, { rate: 1.12, dest: D });
    if (!E.vary || r() < 0.7) E.hit('snareDnb', 9, 0.07 * L.ghost, { rate: 1.16, dest: D });
    if (L.fill !== 1 && (!E.vary || r() < 0.6)) E.hit('snareDnb', 15, 0.09 * L.ghost, { rate: 1.12, dest: D });
    if (h % 2 && L.fill !== 1) E.hit('snareDnb', 14, 0.05 * L.ghost, { rate: 1.2, dest: D });
  }
  if (L.fill === 2) {                                        // a roll that climbs into the next bar
    const g = L.roll == null ? 1 : L.roll;
    for (let s = 0; s < 12; s++) E.hit('snareDnb', s, (0.07 + 0.03 * s) * g, { rate: 1 + s * 0.008, rev: 0.2, dest: D });
    for (let s = 12; s < 16; s += 0.5) E.hit('snareDnb', s, (0.3 + 0.045 * (s - 12)) * g, { rate: 1.1 + (s - 12) * 0.02, rev: 0.2, dest: D });
  }
  if (L.hats) {                                              // closed hats on the eighths, accents off the beat, shuffled ghosts
    for (let s = 0; s < 16; s += 2) E.hit(s === 14 && h % 2 ? 'hatO' : 'hatC', s, (s % 4 === 2 ? 1.0 : 0.6) * L.hats, { dest: x.hatP });
    [3, 7, 11, 15].forEach((s, i) => { if (!(E.vary && r() < 0.25)) E.hit('hatC', s, (i % 2 ? 0.44 : 0.3) * L.hats, { rate: 1.07, dest: x.hatP }); });
    if (h % 4 === 1) E.hit('hatO', 6, 0.55 * L.hats, { dest: x.hatP });
  }
  if (L.shaker) for (let s = 0; s < 16; s++) E.hit('shaker', s, (s % 2 ? 0.4 : 0.2) * L.shaker * (0.8 + 0.4 * r()), { dest: x.shkP });
  if (L.ride) for (let s = 0; s < 16; s += 2) E.hit('ride', s, (s % 4 ? 0.22 : 0.38) * L.ride, { dest: x.rideP });
  if (L.brk) { const base = k % 2 ? 8 : 0; for (let i = 0; i < 8; i++) E.slice(base + i, i * 2, 2, 0.9 * L.brk, { dest: x.brk }); }
  if (L.rain) { if (k % 2 === 0) E.hit('rain', 0, 0.3 * L.rain, { rate: 2.9 / (E.bar * 2 + 0.12) }); }
  // bass: a sine sub that moves, with a reese layer on top for the second drop
  if (L.sub === 'long') E.line('sub', [[0, 15.5, root, 0.24]]);
  else if (L.sub || L.reese) {
    const gap = nextRoot - root, approach = gap === 0 ? 12 : Math.abs(gap) <= 2 ? 0 : gap + (gap > 0 ? -2 : 2);
    const shape = k % 2 ? [[0, 7, 0], [8, 3, 7], [11, 3, maj ? 9 : 10, 12], [14, 1, 12], [15, 1, approach]] : [[0, 5, 0], [6, 2, 0], [8, 2, 12], [10, 4, 7], [14, 2, maj ? 4 : 5]];   // a major chord takes its third and sixth, a minor one its fourth and flat seventh
    const line = (v) => shape.map(([s, l, m, sl]) => [s, l, root + m, (m ? 0.8 : 1) * v, sl == null ? null : root + sl]);
    if (L.sub) E.line('sub', line(0.32 * L.sub));
    if (L.reese) E.line('reese', line(0.28 * L.reese), { cutoff: 300 + 170 * (0.5 - 0.5 * Math.cos(TAU * k / 8)) });
  }
  // harmony
  if (L.ep === 'comp') {
    const hitsAt = k % 2 ? [[0, 3, 0.44], [4, 5, 0.34], [10, 5, 0.46], [15, 1, 0.24]] : [[0, 6, 0.5], [6, 4, 0.36], [11, 4, 0.43]];
    hitsAt.forEach(([s, l, v]) => E.rhodes(notes, s, l, v * (L.epGain || 1), { dest: x.ep }));
  } else if (L.ep === 'sparse') {
    if (fresh || k % 2 === 0) E.rhodes(notes, 0, 14, 0.42 * (L.epGain || 1), { dest: x.ep, strum: 0.5, sustain: 0.4 });
    if (k % 2) E.rhodes([notes[3] + 12, notes[1] + 12], 6, 8, 0.22 * (L.epGain || 1), { dest: x.ep, strum: 2 });
  }
  if (fresh) {
    const len = span * 16;
    if (L.pad) E.pad(notes, 0, len, { gain: 0.34 * L.pad, cutoff: 1400, attack: 0.5, release: 1.5, detune: 9, wide: true, dest: x.pad });
    if (L.strings) E.pad([notes[2] + 12, notes[3] + 12], 0, len, { gain: 0.16 * L.strings, cutoff: 4200, attack: 1.2, release: 2, detune: 12, wide: true, dest: x.pad });
    if (L.choir) E.pad([notes[0], notes[2], notes[3]], 0, len, { gain: 0.42 * L.choir, cutoff: 5000, attack: 0.9, release: 1.8, detune: 10, wide: true, dest: x.choir });
  }
  if (L.arp) E.line('pluck', [[0, 0], [3, 2], [6, 3], [8, 1], [11, 2], [14, 3]].map(([s, i]) => [s, 1, notes[i] + 12, (s % 8 === 0 ? 0.3 : 0.22) * L.arp]), { cutoff: 2000, dest: x.arpP });
  if (L.lead && def.melody) {
    const mel = (L.melody || def.melody)[h];
    mel.forEach(([s, l, m], i) => {
      if (E.vary && i > 0 && r() < 0.12) return;
      if (def.voice === 'ooh') E.vox(m, s, l, 0.42 * L.lead, { dest: x.ooh, from: i === 0 ? m - 2 : mel[i - 1][2] }), L.bells && E.fm(m, s, l, 0.085 * L.bells, { ratio: 3.5, index: 0.8, decay: 0.6, sustain: 0.1, release: 0.2, dest: x.air });
      else { E.fm(m, s, l, 0.2 * L.lead, { index: 1.8, indexDecay: 0.25, decay: 0.8, sustain: 0.2, release: 0.3, tine: 0.3, dest: x.air }); E.fm(m + 12, s, l, 0.05 * L.lead, { ratio: 3.5, index: 0.8, decay: 0.5, dest: x.air }); }
    });
  }
  if (L.drops) {                                             // droplets: high bell notes that fall into the delay
    const top = [notes[3] + 24, notes[1] + 24, notes[2] + 24, notes[0] + 36], steps = [[1, 9], [5, 13], [3, 10, 14], [6]][k % 4];
    steps.forEach((s, i) => { if (!(E.vary && r() < 0.3)) E.fm(top[(k + i * 2) % 4], s, 1, 0.075 * L.drops * (0.7 + 0.6 * r()), { ratio: 3.5, index: 0.9, decay: 0.22, sustain: 0.05, release: 0.1, dest: x.air }); });
  }
}

const drumHit = (name, sr) => DRUMS[name](sr, rng(name.length * 977 + name.charCodeAt(0) * 31 + name.charCodeAt(name.length - 1)));

// ---- the four cues ----
// Notes are MIDI numbers, positions are sixteenth-note steps within the bar.
const CUES = {
  // ALTAIR (alternative): deep house, 122 BPM, D minor.  Warm pad, filtered chord
  // stabs that open and close over sixteen bars, round bass, soft four-on-the-floor.
  altairHouse: {
    bpm: 122, intro: 4, loop: 16, outro: 4, gain: 0.5, swing: 0.14, ir: 'plate', rev: 1.0, delayBeats: 0.75, fb: 0.34,
    hits: ['kickHouse', 'clap', 'hatC', 'hatO', 'shaker', 'rim'],
    chords: [[38, [53, 57, 60, 64]], [38, [53, 57, 60, 64]], [34, [50, 53, 57, 60]], [36, [52, 55, 57, 62]], [31, [53, 57, 58, 62]], [31, [53, 57, 58, 62]], [33, [55, 60, 62, 64]], [33, [55, 57, 61, 64]]],
    bar(E) {
      const { section: sec, k } = E, C = this.chords, r = E.rnd;
      const L = { kick: 1, clap: 1, hatO: 1, hatC: 1, shaker: 1, bass: 1, stab: 1, pad: 1, motif: 0, fill: 0 };
      let ch, cut = 620 * Math.pow(2, 2.5 * (0.5 - 0.5 * Math.cos(TAU * k / 16)));
      if (sec === 'intro') {
        ch = C[4 + k]; cut = 520 + 70 * k;
        L.kick = k >= 1 ? 0.7 : 0; L.hatC = k >= 1; L.bass = k >= 2; L.hatO = k >= 2; L.clap = k >= 3; L.stab = k >= 3 ? 0.7 : 0; L.shaker = 0.6; L.fill = k === 3;
      } else if (sec === 'loop') { ch = C[k % 8]; L.motif = k >= 8; L.fill = k % 8 === 7; }
      else { ch = C[[0, 1, 2, 0][k]]; cut = 900 - 150 * k; L.kick = k < 2 ? 1 - 0.3 * k : 0; L.clap = k === 0; L.hatO = k === 0; L.hatC = k < 2; L.shaker = k < 2 ? 0.6 : 0; L.bass = k < 2; L.stab = k < 3 ? 0.8 : 0; L.motif = k === 2; }
      const root = ch[0], notes = ch[1], last = sec === 'outro' && k === 3;
      if (L.pad) E.pad(notes, 0, last ? 20 : 16, { gain: last ? 0.4 : 0.34, cutoff: last ? 1500 : 1000 + cut * 0.4, attack: last ? 0.3 : 0.6, release: last ? 3.2 : 1.4, rev: 0.35, sub: last });
      if (last) { E.fm(notes[3] + 12, 0, 12, 0.14, { ratio: 3.5, decay: 1.6, rev: 0.8, dly: 0.3 }); E.line('house', [[0, 14, root, 0.5]]); return; }
      if (L.kick) { for (let b = 0; b < 4; b++) if (!(L.fill && b === 3)) E.hit('kickHouse', b * 4, 0.58 * L.kick); E.duck([0, 4, 8, 12], 0.45, 0.1); }
      if (L.clap) { E.hit('clap', 4, 0.72, { rev: 0.25 }); E.hit('clap', 12, 0.72, { rev: 0.25 }); }
      if (L.fill) { E.hit('clap', 13, 0.14, { rev: 0.3 }); E.hit('clap', 14, 0.22, { rev: 0.3 }); E.hit('clap', 15, 0.3, { rev: 0.3 }); E.hit('rim', 11, 0.3, { rev: 0.2 }); }
      if (L.hatO) for (let b = 0; b < 4; b++) E.hit('hatO', b * 4 + 2, 0.44, { rate: 1.04 });
      if (L.hatC) for (let s = 0; s < 16; s++) if (s % 4 !== 2) E.hit('hatC', s, [0.4, 0.17, 0, 0.26][s % 4] * (0.85 + 0.3 * r()));
      if (L.shaker) for (let s = 1; s < 16; s += 2) E.hit('shaker', s, 0.17 * L.shaker * (0.8 + 0.4 * r()));
      if (sec === 'loop' && E.vary && r() < 0.4) E.hit('rim', r.pick([7, 10, 13]), 0.22, { rev: 0.3 });
      if (L.bass) E.line('house', [[0, 2, 0], [3, 1, 0], [6, 2, 0], [10, 1, 0], [11, 1, 12], [14, 2, k % 2 ? 7 : 0]].map(([s, l, up]) => [s, l, root + up, up ? 0.3 : 0.38]), { cutoff: 260 + cut * 0.14 });
      if (L.stab) E.stabs(notes, [[3, 2, 0.5], [6, 2, 0.38], [11, 2, 0.46], [14, 1.5, 0.32]].map(([s, l, v]) => [s, l, v * L.stab * 1.15]), { cutoff: cut, rev: 0.3, dly: 0.22 });
      if (L.motif) {
        const ph = (k % 2 === 0) ? [[2, 2, 69], [5, 1, 72], [8, 3, 74], [12, 2, 72]] : [[4, 2, 77], [7, 1, 76], [10, 4, 72]];
        ph.forEach(([s, l, m]) => { if (!(E.vary && r() < 0.2)) E.fm(m + (E.vary && r() < 0.15 ? 12 : 0), s, l, 0.27, { index: 1.6, rev: 0.45, dly: 0.35 }); });
      }
    },
  },

  // ALTAIR: liquid drum and bass for the lounge, 174 BPM, in A flat / C minor,
  // in the manner of 2005-06.  A rolling two-step with ghost snares and
  // shuffled hats, a sine sub that moves, Rhodes ninth chords through a
  // tremolo, string and choir pads, an "ooh" line.  The 64-bar loop is
  //   0-15 first drop | 16-31 the line comes in | 32-39 breakdown | 40-47 build
  //   48-55 second drop, on a second progression that starts from Fm9
  //   56-63 home progression with everything playing, the last two bars turn round
  //   into the top of the loop
  altair: {
    bpm: 174, intro: 8, loop: 64, outro: 4, gain: 0.5, swing: 0.1, ir: 'plate', rev: 1.0, delayBeats: 0.75, fb: 0.42, wide: true, usesBreak: true,
    hits: ['kickDnb', 'snareDnb', 'hatC', 'hatO', 'shaker', 'ride', 'rim', 'crash', 'riser'],
    // Abmaj9, Gm11, Cm9, Fm9, Bb9sus: bass note, then a rootless voicing
    chords: [[32, [55, 58, 60, 63], 'maj'], [31, [53, 58, 60, 62]], [36, [58, 62, 63, 67]], [29, [56, 60, 63, 67]], [34, [56, 60, 63, 65]]],
    prog: [0, 0, 1, 1, 2, 2, 3, 4],
    progB: [3, 3, 1, 1, 0, 0, 2, 4],
    melodyB: [
      [[0, 6, 72], [6, 2, 75], [8, 8, 79]], [[0, 10, 80], [12, 4, 79]], [[0, 8, 77], [8, 2, 75], [10, 6, 74]], [[0, 12, 70]],
      [[0, 6, 72], [6, 2, 74], [8, 8, 75]], [[0, 4, 79], [4, 10, 75]], [[0, 8, 74], [8, 8, 79]], [[0, 10, 77], [10, 2, 75], [12, 4, 72]],
    ],
    voice: 'ooh',
    melody: [
      [[0, 8, 75], [8, 2, 74], [10, 6, 72]], [[0, 12, 70]], [[0, 6, 74], [6, 2, 77], [8, 8, 74]], [[0, 4, 72], [4, 10, 70]],
      [[0, 8, 79], [8, 2, 77], [10, 6, 75]], [[0, 12, 74]], [[0, 6, 72], [6, 2, 75], [8, 8, 79]], [[0, 10, 77], [10, 2, 75], [12, 4, 74]],
    ],
    setup(p, G, filt) { return liquidRig(p, G, filt, { trem: 0.4, tremHz: 4.7 }); },
    bar(E) {
      const { section: sec, k } = E, x = E.p.x, t = E.t, B = E.bar;
      const L = { kick: 1, snare: 1, ghost: 1, hats: 1, shaker: 1, ride: 0, brk: 0.5, sub: 1, reese: 0, ep: 'comp', epGain: 1.15, pad: 1, strings: 0, choir: 0, arp: 0, lead: 0, crash: 0, fill: 0, riser: 0 };
      if (sec === 'intro') {
        Object.assign(L, { kick: 0, snare: 0, ghost: 0, hats: k >= 4 ? 0.7 : 0, shaker: k >= 2 ? 0.7 : 0, brk: k >= 4 ? 0.45 : 0, sub: k >= 4 ? 'long' : 0, ep: k >= 2 ? 'sparse' : 0, choir: 0.8, riser: k === 6, fill: k === 7 ? 2 : 0 });
        if (k === 0) { x.cut = 500; x.sweep(t, 16000, B * 8); }
        if (k === 4) x.drumHp(t, 2500, 40, B * 4);
      } else if (sec === 'loop') {
        if (k === 0 || k === 48) { if (x.cut < 17000) x.sweep(t, 18000, 0.03); x.dhp.frequency.setValueAtTime(20, t); }
        if (k < 16) { L.crash = k % 8 === 0; L.arp = k >= 8 ? 0.8 : 0; L.fill = k % 8 === 7 ? 1 : 0; }
        else if (k < 32) { L.crash = k === 16; L.lead = 1; L.strings = 1; L.arp = 0.6; L.reese = k >= 24 ? 0.6 : 0; L.sub = k >= 24 ? 0.8 : 1; L.ride = k >= 24 ? 0.8 : 0; L.fill = k % 8 === 7 ? 1 : 0; }
        else if (k < 40) {                                   // breakdown: the drums fall away and the filter closes
          Object.assign(L, { kick: 0, snare: 0, ghost: 0, hats: 0, shaker: k >= 36 ? 0.4 : 0, brk: 0, sub: 'long', ep: 'sparse', choir: 1, strings: 1, lead: k >= 34 ? 0.8 : 0, crash: k === 32 ? 0.8 : 0 });
          if (k === 32) x.sweep(t, 700, B * 3);
          if (k === 36) x.sweep(t, 1800, B * 4);
        } else if (k < 48) {                                 // build: filter and break open over eight bars, one held breath, drop
          Object.assign(L, { prog: this.progB, melody: this.melodyB, nextChord: 3, kick: 0, snare: 0, ghost: k >= 44 ? 0.8 : 0, hats: k >= 44 ? 0.9 : 0.5, shaker: 0.6, brk: k >= 42 ? 0.35 + 0.07 * (k - 42) : 0, sub: k < 47 ? 'long' : 0, ep: k >= 44 ? 'comp' : 'sparse', choir: 1, strings: 1, arp: k >= 44 ? 0.6 : 0, lead: 0, riser: k === 46, fill: k === 47 ? 2 : 0 });
          if (k === 40) x.sweep(t, 18000, B * 7.5);
          if (k === 42) x.drumHp(t, 2600, 70, B * 5.5);
        } else {
          L.crash = k % 8 === 0; L.ride = 1; L.hats = 1.1; L.brk = 0.6; L.sub = 0.8; L.reese = 0.7; L.strings = 1; L.arp = 0.8; L.lead = 1; L.bells = 1; L.fill = k === 55 ? 1 : 0;
          if (k < 56) { L.prog = this.progB; L.melody = this.melodyB; L.nextChord = 0; }
          if (k >= 62) { Object.assign(L, { kick: k === 62 ? 0.8 : 0, snare: 0, ghost: 0, ride: 0, reese: 0, bells: 0, lead: 0, hats: 0.6, brk: 0.3, sub: k === 62 ? 'long' : 0, ep: 'sparse', riser: k === 62, fill: k === 63 ? 2 : 0, roll: 0.8 }); if (k === 62) x.sweep(t, 2200, B * 2); }
        }
      } else {                                               // outro: Fm9, Bb9sus, then home
        Object.assign(L, { prog: [3, 4, 0, 0], kick: k === 0 ? 0.8 : 0, half: 0, snare: 0, ghost: 0, hats: k < 2 ? 0.6 : 0, shaker: k < 2 ? 0.6 : 0, brk: 0, sub: k < 3 ? 'long' : 0, ep: k < 3 ? 'sparse' : 0, choir: k < 3 ? 1 : 0, strings: 1, crash: k === 0 ? 0.7 : 0 });
        if (k === 0) x.sweep(t, 1400, B * 3);
        if (k === 3) { const c = this.chords[0]; E.pad(c[1], 0, 20, { gain: 0.34, cutoff: 1500, attack: 0.3, release: 3.2, detune: 9, sub: true, wide: true, dest: x.pad }); E.fm(87, 0, 12, 0.12, { ratio: 3.5, decay: 1.6, dest: x.air }); E.line('sub', [[0, 14, 32, 0.4]]); return; }
      }
      liquidBar(E, this, L);
    },
  },

  // CITY: night drive between the school and the clubs.  Atmospheric drum and
  // bass at 170 BPM in C sharp minor: slower-moving, sadder, with rain on the
  // windscreen (a tick-and-hiss texture and falling bell notes in the delay).
  //   0-15 groove | 16-23 breakdown | 24-39 full, with the reese | 40-47 wind down, half time, back to the top
  city: {
    bpm: 170, intro: 8, loop: 48, outro: 4, gain: 0.5, swing: 0.08, ir: 'hall', rev: 1.1, delayBeats: 0.75, fb: 0.5, wide: true, usesBreak: true,
    hits: ['kickDnb', 'snareDnb', 'hatC', 'hatO', 'shaker', 'ride', 'rim', 'crash', 'riser', 'rain'],
    // C#m9, Amaj9, F#m11, G#m7
    chords: [[37, [59, 63, 64, 68]], [33, [56, 59, 61, 64], 'maj'], [30, [57, 59, 61, 64]], [32, [54, 59, 63, 66]]],
    prog: [0, 0, 1, 1, 2, 2, 3, 3],
    progB: [2, 2, 3, 3, 1, 1, 0, 3],
    melodyB: [
      [[0, 6, 73], [6, 2, 76], [8, 8, 80]], [[0, 10, 78], [12, 4, 76]], [[0, 6, 75], [6, 10, 78]], [[2, 10, 71]],
      [[0, 4, 73], [4, 4, 76], [8, 8, 80]], [[0, 12, 76]], [[0, 6, 75], [6, 10, 71]], [[0, 4, 71], [4, 4, 75], [8, 8, 78]],
    ],
    voice: 'bell',
    melody: [
      [[0, 3, 76], [4, 2, 75], [8, 8, 71]], [[2, 2, 68], [6, 10, 73]], [[0, 3, 76], [4, 2, 73], [8, 8, 71]], [[2, 2, 68], [6, 10, 69]],
      [[0, 3, 73], [4, 2, 71], [8, 8, 69]], [[2, 2, 64], [6, 10, 68]], [[0, 3, 71], [4, 2, 75], [8, 8, 78]], [[0, 6, 75], [8, 8, 71]],
    ],
    setup(p, G, filt) { return liquidRig(p, G, filt, { trem: 0.55, tremHz: 3.4, breakHp: 450 }); },
    bar(E) {
      const { section: sec, k } = E, x = E.p.x, t = E.t, B = E.bar;
      const L = { kick: 0.9, snare: 0.85, ghost: 1, hats: 0.75, shaker: 0.7, ride: 0, brk: 0.35, sub: 0.9, reese: 0, ep: 'comp', epGain: 1.05, pad: 1.1, strings: 0.9, choir: 0, arp: 0, lead: 0, crash: 0, fill: 0, riser: 0, rain: 1, drops: 1 };
      if (sec === 'intro') {
        Object.assign(L, { kick: 0, snare: 0, ghost: 0, hats: k >= 6 ? 0.5 : 0, shaker: k >= 4 ? 0.5 : 0, brk: 0, sub: k >= 4 ? 'long' : 0, ep: k >= 2 ? 'sparse' : 0, choir: 0.7, riser: k === 6, fill: k === 7 ? 2 : 0, roll: 0.6 });
        if (k === 0) { x.cut = 600; x.sweep(t, 16000, B * 8); }
      } else if (sec === 'loop') {
        if (k === 0 || k === 24) { if (x.cut < 17000) x.sweep(t, 18000, 0.03); x.dhp.frequency.setValueAtTime(20, t); }
        if (k < 16) { L.crash = k === 0 ? 0.8 : 0; L.lead = k >= 8 ? 1 : 0; L.fill = k === 15 ? 1 : 0; }
        else if (k < 24) {                                   // breakdown
          Object.assign(L, { kick: 0, snare: 0, ghost: 0, hats: k >= 20 ? 0.5 : 0, shaker: k >= 20 ? 0.5 : 0, brk: k >= 20 ? 0.5 : 0, sub: k < 23 ? 'long' : 0, ep: 'sparse', choir: 0.9, strings: 1, drops: 1.4, riser: k === 22, fill: k === 23 ? 2 : 0, roll: 0.7 });
          if (k === 16) x.sweep(t, 900, B * 2);
          if (k === 20) { x.sweep(t, 18000, B * 4); x.drumHp(t, 2400, 60, B * 3.5); }
        } else if (k < 40) { L.crash = k % 8 === 0 ? 0.9 : 0; L.kick = 1; L.snare = 1; L.hats = 0.95; L.ride = 0.8; L.brk = 0.5; L.sub = 0.8; L.reese = 0.7; L.strings = 1; L.arp = 0.8; L.lead = 1; L.fill = k % 8 === 7 ? 1 : 0; if (k === 31) L.nextChord = 2; if (k >= 32) { L.prog = this.progB; L.melody = this.melodyB; L.bells = 0; L.nextChord = 0; } }
        else if (k < 44) { L.arp = 0.6; L.strings = 1; L.fill = k === 43 ? 1 : 0; }
        else {                                               // half time, then nothing but rain and the pad
          Object.assign(L, { kick: k < 46 ? 0.8 : 0, half: k < 46 ? 1 : 0, snare: 0, ghost: 0, hats: k < 46 ? 0.5 : 0.3, brk: 0, sub: k < 47 ? 'long' : 0, ep: 'sparse', choir: 0.8, strings: 1, drops: 1.4, riser: k === 46, fill: k === 47 ? 2 : 0, roll: 0.6 });
          if (k === 46) x.sweep(t, 2000, B * 2);
        }
      } else {
        Object.assign(L, { prog: [2, 3, 0, 0], kick: k === 0 ? 0.8 : 0, half: k === 0 ? 1 : 0, snare: 0, ghost: 0, hats: k < 2 ? 0.4 : 0, shaker: 0, brk: 0, sub: k < 3 ? 'long' : 0, ep: k < 3 ? 'sparse' : 0, choir: k < 3 ? 0.8 : 0, strings: 1, rain: 1, drops: k < 3 ? 1.4 : 0 });
        if (k === 0) x.sweep(t, 1200, B * 3);
        if (k === 3) { const c = this.chords[0]; E.pad(c[1], 0, 20, { gain: 0.32, cutoff: 1300, attack: 0.3, release: 3.4, detune: 9, sub: true, wide: true, dest: x.pad }); E.fm(88, 0, 12, 0.1, { ratio: 3.5, decay: 1.8, dest: x.air }); E.line('sub', [[0, 14, 37, 0.38]]); return; }
      }
      liquidBar(E, this, L);
    },
  },

  // SIBERIA: jungle / breakbeat drum and bass, 170 BPM, F minor.  The drums are
  // the rendered break cut into eighth notes and re-ordered bar by bar.
  siberia: {
    bpm: 170, intro: 8, loop: 16, outro: 4, gain: 0.45, ir: 'hall', rev: 0.9, delayBeats: 0.75, fb: 0.45, usesBreak: true,
    hits: ['kickDnb', 'snareDnb', 'crash', 'riser'],
    chops: {
      A: [0, 1, 2, 3, 4, 5, 6, 7], B: [8, 9, 10, 11, 12, 13, 14, 15], C: [0, 1, 2, 2, 4, 5, 2, 3], D: [0, 0, 2, 3, 13, 13, 14, 15],
      E: [8, 9, 2, 3, 13, 5, 14, 7], F: [0, 1, 2, 13, [14, 2], [14, 2], [15, 2], [2, 4]], G: [0, 1, 2, 3, [6, 2], 5, 14, [15, 2]], H: [0, 1, 2, 3],
    },
    order: 'ABACABDFAEACABGF',
    setup(p, G, filt) {
      const hp = filt('highpass', 30, 0.9, p.drums), brk = G(1, hp);
      brk.connect(G(0.12, p.revSend));
      return { hp: hp, brk: brk };
    },
    bar(E) {
      const { section: sec, k } = E, r = E.rnd, x = E.p.x, s8 = 2;
      let chop = null, sub = 1, layer = 1, pad = 1, blips = k % 4 === 2;
      if (sec === 'intro') {
        sub = 0; layer = 0; blips = k % 2 === 1;
        if (k >= 4) { chop = 'ABAF'[k - 4]; if (k === 4) { x.hp.frequency.setValueAtTime(2400, E.t); x.hp.frequency.exponentialRampToValueAtTime(60, E.t + E.bar * 4); } }
        else if (k === 0) x.hp.frequency.setValueAtTime(2400, E.t);
        if (k === 6) E.hit('riser', 0, 0.5, { rate: 2.9 / (E.bar * 2), rev: 0.3 });
      } else if (sec === 'loop') {
        chop = this.order[k];
        if (k === 0) { x.hp.frequency.setValueAtTime(30, E.t); }
        if (E.vary && k % 4 !== 0 && k % 8 !== 7 && r() < 0.3) chop = r.pick(['C', 'D', 'E', 'G']);
        if (k % 8 === 0) E.hit('crash', 0, 0.3, { rev: 0.4 });
        if (k % 8 === 6) E.hit('riser', 0, 0.3, { rate: 2.9 / (E.bar * 2), rev: 0.3 });
      } else { chop = ['A', 'H', null, null][k]; sub = k < 3; layer = k === 0; pad = k < 3; blips = k === 2; if (k === 2) E.hit('kickDnb', 0, 0.8, { rev: 0.6 }); if (k === 3) return; }
      const fill = chop === 'F' || chop === 'G';
      if (chop) this.chops[chop].forEach((c, i) => {
        if (Array.isArray(c)) { const n = c[1], l = s8 / n; for (let j = 0; j < n; j++) E.slice(c[0], i * s8 + j * l, l, 1.1 * (0.75 + 0.25 * j / n), { dest: x.brk, rate: n === 4 ? 1 + j * 0.04 : 1 }); }
        else E.slice(c, i * s8, s8, 1.1, { dest: x.brk });
      });
      if (layer && !fill) { E.hit('kickDnb', 0, 0.44); E.hit('kickDnb', 10, 0.38); E.hit('snareDnb', 4, 0.4, { rev: 0.12 }); E.hit('snareDnb', 12, 0.4, { rev: 0.12 }); }
      // harmony: Fm9 x4, Dbmaj7 x2, Ebsus, C7b9
      const h = k % 8, chordAt = { 0: [[56, 60, 63, 67], 64], 4: [[56, 60, 61, 65], 32], 6: [[56, 58, 63], 16], 7: [[58, 61, 64], 16] };
      if (pad && sec !== 'outro' && chordAt[h]) E.pad(chordAt[h][0], 0, chordAt[h][1], { gain: 0.32, cutoff: 800, sweep: 1500, attack: 0.9, release: 1.6, rev: 0.6, detune: 11 });
      if (sec === 'outro' && k === 0) E.pad([56, 60, 63, 67], 0, 44, { gain: 0.22, cutoff: 800, sweep: 400, attack: 0.6, release: 2.5, rev: 0.7, detune: 11 });
      if (sub) {
        let line;
        if (sec === 'outro') line = k === 2 ? [[0, 14, 29, 22]] : [[0, 7, 29], [10, 5, 29]];
        else if (h < 4) line = k % 2 ? [[0, 5, 29], [6, 3, 27], [10, 6, 29, 36]] : [[0, 7, 29], [10, 4, 29], [14, 2, 32]];
        else if (h === 4) line = [[0, 7, 37], [10, 4, 37], [14, 2, 39]];
        else if (h === 5) line = [[0, 6, 37], [8, 3, 32], [12, 4, 37]];
        else if (h === 6) line = [[0, 6, 39], [8, 2, 39], [11, 5, 39, 43]];
        else line = [[0, 6, 36], [8, 3, 36], [12, 4, 40]];
        E.line('sub', line.map(([s, l, m, sl]) => [s, l, m, 0.32, sl]), { dest: E.p.bus });
      }
      if (blips) {
        const pool = h === 7 ? [82, 85, 88] : h >= 4 && h < 6 ? [80, 84, 89] : [84, 87, 79, 91];
        [3, 9, 14].forEach((s, i) => { if (!(E.vary && r() < 0.3)) E.fm(E.vary ? r.pick(pool) : pool[i % pool.length], s, 1, 0.17, { ratio: 3.5, index: 1.2, decay: 0.35, rev: 0.6, dly: 0.6, dest: E.p.bus }); });
      }
      if (sec === 'loop' && (h === 3 || h === 7)) E.stabs(h === 3 ? [65, 68, 72] : [64, 70, 73], [[h === 3 ? 10 : 6, 2, 0.34]], { cutoff: 1700, rev: 0.5, dly: 0.7, dest: E.p.bus });
    },
  },

  // RACE: driving liquid drum and bass for the night race, 174 BPM, E minor.
  // Clean two-step drums, rolling reese bass, running arpeggio, a lead that
  // arrives in the second half of the loop.
  race: {
    bpm: 174, intro: 8, loop: 16, outro: 4, gain: 0.5, ir: 'plate', rev: 1.0, delayBeats: 0.75, fb: 0.4,
    hits: ['kickDnb', 'snareDnb', 'hatC', 'hatO', 'shaker', 'ride', 'rim', 'crash', 'riser'],
    chords: [[28, [55, 59, 62, 66]], [36, [55, 59, 62, 64]], [33, [55, 59, 60, 64]], [38, [54, 57, 59, 64]]],
    lead: [
      [[0, 6, 71], [6, 2, 74], [8, 8, 76]], [[0, 4, 74], [4, 2, 71], [6, 10, 69]],
      [[0, 6, 67], [6, 2, 71], [8, 8, 74]], [[0, 6, 72], [6, 2, 71], [8, 8, 67]],
      [[0, 6, 69], [6, 2, 72], [8, 8, 76]], [[0, 4, 79], [4, 4, 76], [8, 8, 74]],
      [[0, 8, 78], [8, 8, 74]], [[0, 12, 76], [12, 2, 74], [14, 2, 71]],
    ],
    bar(E) {
      const { section: sec, k } = E, r = E.rnd, h = k % 8, ch = this.chords[h >> 1], root = ch[0], notes = ch[1];
      const L = { drums: 1, hats: 1, ride: 0, bass: 1, ep: 1, arp: 0.6, lead: 0, fill: 0, pad: 1, crash: 0 };
      let arpCut = 1300;
      if (sec === 'intro') {
        L.drums = 0; L.hats = k >= 2 ? 0.8 : 0; L.bass = k >= 4 ? 2 : 0; L.ep = k >= 4; arpCut = 500 + 230 * k; L.arp = 0.5 + 0.03 * k; L.fill = k === 7 ? 2 : 0;
        if (k >= 4) { E.hit('kickDnb', 0, 0.6); E.hit('rim', 4, 0.3, { rev: 0.3 }); E.hit('rim', 12, 0.3, { rev: 0.3 }); }
        if (k === 6) E.hit('riser', 0, 0.45, { rate: 2.9 / (E.bar * 2), rev: 0.3 });
      } else if (sec === 'loop') { L.ride = k >= 8; L.lead = k >= 8; L.arp = k >= 8 ? 0.75 : 0.55; arpCut = k >= 8 ? 2100 : 1300; L.fill = h === 7 ? 1 : 0; L.crash = h === 0; }
      else { L.hats = k === 0; L.drums = k < 2; L.bass = k < 2; L.arp = k < 3 ? 0.5 : 0; L.ep = k < 3; L.lead = 0; L.fill = 0; L.crash = k === 2; arpCut = 1300 - 300 * k; }
      const fin = sec === 'outro' && k === 3;
      const c0 = sec === 'outro' ? this.chords[0] : ch, rt = c0[0], nt = c0[1];
      if (h % 2 === 0 || sec === 'outro') { if (!(sec === 'outro' && k % 2)) E.pad(nt, 0, fin ? 20 : 32, { gain: 0.32, cutoff: fin ? 1700 : 1150, attack: 0.5, release: fin ? 3 : 1.5, rev: 0.4, detune: 9, sub: fin }); }
      if (fin) { E.pad(nt, 0, 20, { gain: 0.2, cutoff: 1500, attack: 0.4, release: 3, rev: 0.5, detune: 9 }); E.fm(76, 0, 10, 0.16, { ratio: 3.5, decay: 1.4, rev: 0.8, dly: 0.4 }); E.line('sub', [[0, 12, 28, 0.5]], { dest: E.p.bus }); return; }
      if (L.crash) E.hit('crash', 0, 0.26, { rev: 0.4 });
      if (L.drums) {
        const cutAt = sec === 'outro' && k === 1 ? 8 : 16;
        [[0, 0.7], [10, 0.6]].forEach(([s, g]) => { if (s < cutAt) E.hit('kickDnb', s, g); });
        if (L.fill === 1) [[12, 0.3], [13, 0.4], [14, 0.52], [15, 0.66]].forEach(([s, g]) => E.hit('snareDnb', s, g, { rev: 0.15 }));
        else if (12 < cutAt) E.hit('snareDnb', 12, 0.62, { rev: 0.14 });
        if (4 < cutAt) E.hit('snareDnb', 4, 0.62, { rev: 0.14 });
        if (cutAt === 16) { E.hit('snareDnb', 7, 0.1, { rate: 1.12 }); if (!E.vary || r() < 0.6) E.hit('snareDnb', 15, 0.09, { rate: 1.12 }); if (E.vary && r() < 0.3) E.hit('snareDnb', 9, 0.08, { rate: 1.15 }); }
        E.duck([0, 10], 0.6, 0.07);
      }
      if (L.fill === 2) for (let s = 0; s < 16; s++) E.hit('snareDnb', s, 0.1 + 0.035 * s, { rate: 1 + s * 0.006, rev: 0.2 });
      if (L.hats) { for (let s = 0; s < 16; s += 2) E.hit(s === 14 && h % 2 ? 'hatO' : 'hatC', s, (s % 4 ? 0.44 : 0.3) * L.hats); for (let s = 1; s < 16; s += 2) E.hit('shaker', s, 0.2 * L.hats * (0.8 + 0.4 * r())); }
      if (L.ride) for (let s = 0; s < 16; s += 4) E.hit('ride', s, 0.24);
      if (L.bass === 2) E.line('sub', [[0, 15, root, 0.5]], { dest: E.p.bus });
      else if (L.bass) E.line('reese', [[0, 3, 0], [4, 1, 0], [6, 2, 0], [10, 3, 0], [14, 2, h % 2 ? 12 : 7]].map(([s, l, up]) => [s, l, rt + up, up ? 0.34 : 0.42]), { cutoff: 380 + (sec === 'loop' && k >= 8 ? 160 : 0) });
      if (L.ep) [[0, 5, 0.3], [6, 3, 0.22], [11, 4, 0.26]].forEach(([s, l, v]) => nt.forEach((m) => E.fm(m, s, l, v / 2, { index: 1.3, rev: 0.4, dly: 0.12 })));
      if (L.arp) E.line('pluck', [0, 1, 2, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1].map((i, s) => [s, 1, i === 4 ? nt[0] + 24 : nt[i] + 12, (s % 4 === 0 ? 0.3 : s % 2 === 0 ? 0.21 : 0.15) * L.arp]), { cutoff: arpCut, dly: 0.3, rev: 0.2 });
      if (L.lead) this.lead[h].forEach(([s, l, m], i) => { if (!(E.vary && i > 0 && r() < 0.12)) E.lead(m, s, l, 0.27, { rev: 0.4, dly: 0.35, from: i === 0 ? m - 2 : null }); });
      if (sec === 'outro' && k === 2) { E.lead(71, 0, 6, 0.18, { rev: 0.5, dly: 0.4 }); E.lead(76, 8, 14, 0.18, { rev: 0.5, dly: 0.4, from: 74 }); }
    },
  },

  // DORM: a quiet ambient pad for the dormitory at night.  60 BPM is only a
  // grid: slow chords in D major, a low drone and a few far-away bell notes.
  dorm: {
    bpm: 60, intro: 1, loop: 8, outro: 2, gain: 0.5, ir: 'plate', rev: 1.6, delayBeats: 1.5, fb: 0.4, hits: [],
    chords: [[38, [62, 66, 69, 73]], [35, [62, 64, 66, 69]], [31, [59, 62, 66, 69]], [33, [59, 62, 64, 66]]],
    scale: [74, 76, 78, 81, 83, 86],
    bar(E) {
      const { section: sec, k } = E, r = E.rnd, D = E.p.bus;
      if (sec === 'intro') { const c = this.chords[3]; E.pad(c[1], 0, 16, { gain: 0.14, wave: 'triangle', cutoff: 1100, attack: 3, release: 3, rev: 0.7, detune: 6, dest: D }); E.line('sub', [[0, 16, c[0] + 12, 0.1]], { dest: D }); return; }
      if (sec === 'outro') { if (k === 0) { const c = this.chords[0]; E.pad(c[1], 0, 20, { gain: 0.2, wave: 'triangle', cutoff: 1200, sweep: 600, attack: 2, release: 4, rev: 0.8, detune: 6, dest: D }); E.pad([38, 50], 0, 20, { gain: 0.14, wave: 'sine', cutoff: 400, attack: 2, release: 4, detune: 2, dest: D }); E.fm(86, 4, 8, 0.05, { ratio: 3.5, index: 0.9, decay: 2.2, rev: 1, dest: D }); } return; }
      if (k % 2 === 0) {
        const c = this.chords[k >> 1];
        E.pad(c[1], 0, 32, { gain: 0.2, wave: 'triangle', cutoff: 1000, sweep: 1500, attack: 2.6, release: 4, rev: 0.7, detune: 6, dest: D });
        E.pad([c[1][1] + 12, c[1][3] + 12], 4, 26, { gain: 0.08, wave: 'sine', cutoff: 2400, attack: 3.5, release: 4, rev: 0.9, detune: 4, dest: D });
        E.pad([c[0], c[0] + 12], 0, 32, { gain: 0.11, wave: 'sine', cutoff: 400, attack: 2.4, release: 4, detune: 2, dest: D });
      }
      const count = E.vary ? (r() < 0.45 ? 1 : r() < 0.3 ? 2 : 0) : [1, 0, 2, 1, 0, 1, 2, 0][k];
      for (let i = 0; i < count; i++) {
        const s = E.vary ? r.pick([2, 5, 6, 10, 13, 14]) : [2, 10, 6, 14][(k + i * 2) % 4], m = E.vary ? r.pick(this.scale) : this.scale[(k * 2 + i * 3) % 6];
        E.fm(m, s, 6, 0.065 + 0.02 * r(), { ratio: 3.5, index: 0.8, indexDecay: 0.3, decay: 2.0, sustain: 0.1, rev: 1, dly: 0.5, dest: D });
      }
    },
  },
};

// ==== 8 scenes, facade, start on gesture ===================================
// A scene is a mixer preset.  A key that is absent leaves that setting alone,
// so 'cutscene' can silence the car without touching the music.
//   music: cue name or null     open: music openness 0..1   musicLevel: 0..1
//   room / fire: ambience beds  space: reverb impulse       send: reverb amount
//   vehicle: vehicle bus level  tunnel: tunnel reverb 0..1
//   from: loop bar to start on.  Seen from outside, the club has been playing for hours: no quiet intro
const SCENES = {
  silent: { music: null, room: 0, fire: 0, vehicle: 0, tunnel: 0 },
  menu: { music: 'dorm', open: 1, musicLevel: 1, room: 0, fire: 0, vehicle: 0, tunnel: 0 },
  'dorm-night': { music: 'dorm', open: 1, musicLevel: 0.85, room: 0.9, fire: 0, space: 'room', send: 0.16, vehicle: 0, tunnel: 0 },
  'dorm-hall': { music: 'dorm', open: 1, musicLevel: 0.6, room: 1, fire: 0, space: 'hall', send: 0.3, vehicle: 0, tunnel: 0 },
  'common-room': { music: 'dorm', open: 1, musicLevel: 0.7, room: 0.6, fire: 1, space: 'hall', send: 0.2, vehicle: 0, tunnel: 0 },
  'campus-night': { music: null, room: 0, fire: 0, space: 'street', send: 0.1, vehicle: 0.7, tunnel: 0 },
  'altair-street': { music: 'altair', from: 0, open: 0, musicLevel: 1, room: 0, fire: 0, club: 1.5, space: 'street', send: 0.12, vehicle: 0.8, tunnel: 0 },
  'altair-door': { music: 'altair', from: 0, open: 0.35, musicLevel: 1, room: 0, fire: 0, club: 1.5, space: 'street', send: 0.12, vehicle: 0.4, tunnel: 0 },
  'altair-corridor': { music: 'altair', from: 0, open: 0.6, musicLevel: 1, room: 0.2, fire: 0, club: 1.5, space: 'hall', send: 0.25, vehicle: 0, tunnel: 0 },
  altair: { music: 'altair', open: 1, musicLevel: 1, room: 0.2, fire: 0, club: 1.5, space: 'club', send: 0.22, vehicle: 0, tunnel: 0 },
  'siberia-street': { music: 'siberia', from: 0, open: 0, musicLevel: 1, room: 0, fire: 0, space: 'street', send: 0.12, vehicle: 0.8, tunnel: 0 },
  'siberia-door': { music: 'siberia', from: 0, open: 0.3, musicLevel: 1, room: 0, fire: 0, club: 0.9, space: 'hall', send: 0.3, vehicle: 0.3, tunnel: 0 },
  siberia: { music: 'siberia', open: 1, musicLevel: 1, room: 0.2, fire: 0, club: 0.9, space: 'club', send: 0.25, vehicle: 0, tunnel: 0 },
  drive: { music: null, room: 0, fire: 0, club: 0, space: 'street', send: 0.08, vehicle: 1 },
  'city-drive': { music: 'city', open: 1, musicLevel: 0.85, room: 0, fire: 0, club: 0, space: 'street', send: 0.08, vehicle: 1 },
  race: { music: 'race', open: 1, musicLevel: 0.9, room: 0, fire: 0, space: 'street', send: 0.08, vehicle: 1 },
  cutscene: { vehicle: 0, tunnel: 0 },
};
// Going from page to page, the same cue goes on where it was instead of starting again.
const CARRY = 'xiii.cue';
function leaveBar(inst) {
  try { const m = inst.music.state(); if (m.cue && m.section === 'loop') global.sessionStorage.setItem(CARRY, JSON.stringify({ cue: m.cue, bar: m.bar, beat: m.beat, at: Date.now() })); } catch (e) { /* no storage */ }
}
function carriedBar(cue) {
  try {
    const c = JSON.parse(global.sessionStorage.getItem(CARRY) || 'null'), age = c ? (Date.now() - c.at) / 1000 : 1e9;
    if (c && c.cue === cue && age >= 0 && age < 12) return (c.bar + Math.round((age + c.beat * 60 / CUES[cue].bpm) / (240 / CUES[cue].bpm))) % CUES[cue].loop;
  } catch (e) { /* no storage */ }
  return null;
}
// The pages of the game whose sound is known in advance.  When the player arrives on one of them from another scene, its
// sound starts as soon as this file has been read, while the page is still loading; the page's own scene() call takes over.
const PAGES = [[/Altair-Street\.html$/, 'altair-street'], [/Sign-Altair\.html$/, 'altair-corridor', 0.16], [/Sign-Siberia\.html$/, 'siberia-door', 0.1]];
function makeScenes(inst) {
  const scene = function (name, o) {
    const s = SCENES[name]; if (!s) throw new Error('Sound13: unknown scene "' + name + '"');
    o = o || {}; const fade = o.fade == null ? 1.5 : o.fade, at = o.at;
    if ('music' in s) { if (s.music) { const from = !inst.offline && !inst.music.current ? carriedBar(s.music) : null; inst.music.play(s.music, { fade: fade, at: at, intro: o.intro, vary: o.vary, from: from == null ? s.from : from }); } else inst.music.stop({ fade: fade, at: at }); }
    if (s.open != null) inst.music.openness(s.open, fade / 4, at);
    if (s.musicLevel != null) inst.musicIn.gain.setTargetAtTime(s.musicLevel, at == null ? inst.ctx.currentTime : at, fade / 3 + 0.005);
    if (s.room != null || s.fire != null || s.club != null) inst.ambience({ room: s.room, fire: s.fire, club: s.club == null ? 0 : s.club }, fade, at);
    if (s.space || s.send != null) inst.space(s.space, s.send);
    if (s.vehicle != null) inst.vehicle.level(s.vehicle, fade / 3 + 0.005);
    if (s.tunnel != null) inst.vehicle.tunnel(s.tunnel, fade / 3 + 0.005, at);
    scene.current = name; return name;
  };
  scene.current = null;
  return scene;
}

// ---- the public object ----
// Every call is safe before the first user gesture: state (scene, volumes,
// engines, ambience) is remembered and applied when the AudioContext starts;
// one-shot effects requested before then are simply dropped.
let live = null, started = false, readyResolve;
// Did the player come here from another scene?  Then the browser has already had its key press and the sound may start at once.
const arrived = (() => { try { return !!(global.navigator.userActivation && global.navigator.userActivation.hasBeenActive) || /[#&](from|m|next)=/.test(global.location.hash); } catch (e) { return false; } })();
const queue = [], proxies = [];
const state = { volume: { master: 0.9, music: 0.8, effects: 0.9, dialogue: 1 }, muted: false };
const whenLive = (fn) => { if (live) return fn(live); queue.push(fn); return undefined; };
const ifLive = (fn) => (live && live.ctx.state === 'running' ? fn(live) : undefined);

function EngineProxy(type, o) { this.type = type; this.o = o; this.last = {}; this.real = null; this.dead = false; this.def = ENGINES[type]; }
EngineProxy.prototype.attach = function (i) { if (this.dead) return; this.real = i.engine(this.type, this.o); this.real.update(this.last); };
EngineProxy.prototype.update = function (o) { if (this.real) this.real.update(o); else Object.assign(this.last, o); };
EngineProxy.prototype.shift = function (dir) { if (this.real) this.real.shift(dir); };
EngineProxy.prototype.stop = function (fade) { this.dead = true; if (this.real) this.real.stop(fade); };

const Sound13 = {
  version: '1.0.0',
  ready: false,                         // true once audio is running and the engine worklet is loaded
  ctx: null,
  engineTypes: Object.keys(ENGINES),
  cues: Object.keys(CUES),
  scenes: SCENES,
  whenReady: null,
  // Create / resume the AudioContext.  Called automatically on the first
  // pointer, touch or key event; call it yourself from a "click to start" button.
  start() {
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return Sound13.whenReady;
    if (!live) {
      const ctx = new AC({ latencyHint: 'interactive' });
      live = create(ctx, { volume: state.volume, muted: state.muted });
      Sound13.ctx = ctx; Sound13.instance = live;
      queue.splice(0).forEach((fn) => { try { fn(live); } catch (e) { if (global.console) console.error(e); } });
      proxies.forEach((p) => p.attach(live));
      live.ready.then((ok) => { Sound13.ready = true; Sound13.engineMode = ok ? 'worklet' : 'oscillator'; readyResolve(live); });
    }
    if (live.ctx.state !== 'running') live.ctx.resume().catch(() => {});
    started = true;
    return Sound13.whenReady;
  },
  pause(on) { started = !on; if (live) { if (on) live.ctx.suspend(); else live.ctx.resume(); } },
  volume(o) { if (o) Object.assign(state.volume, o); if (live) live.volume(o); return Object.assign({}, state.volume); },
  mute(on) { if (on == null) return state.muted; state.muted = !!on; if (live) live.mute(on); return state.muted; },
  scene(name, o) { if (!SCENES[name]) throw new Error('Sound13: unknown scene "' + name + '"'); state.scene = name; if (!live && arrived) Sound13.start(); return whenLive((i) => i.scene(name, o)); },
  defineScene(name, preset) { SCENES[name] = preset; },
  // Leaving for another page: fade everything over `seconds` (call it where the picture starts to fade).
  // A page that forgets is faded over 60 ms as it unloads, so there is no click.  fadeBack undoes it.
  fadeOut(seconds) { if (live) { leaveBar(live); live.fadeOut(seconds); } },
  fadeBack(seconds) { if (live) live.fadeBack(seconds); },
  // engines
  engine(type, o) { if (!ENGINES[type]) throw new Error('Sound13: unknown engine "' + type + '"'); const p = new EngineProxy(type, o); proxies.push(p); if (live) p.attach(live); return p; },
  vehicle: {
    use(type, o) { state.vehicleType = type; whenLive((i) => i.vehicle.use(type, o)); },
    update(o) { if (live) live.vehicle.update(o); },
    tunnel(amount, tc) { whenLive((i) => i.vehicle.tunnel(amount, tc)); },
    level(v, tc) { whenLive((i) => i.vehicle.level(v, tc)); },
    set speedMax(v) { whenLive((i) => { i.vehicle.speedMax = v; }); },
  },
  collision(intensity, pan) { ifLive((i) => i.collision(intensity, pan)); },
  whoosh(o) { ifLive((i) => i.whoosh(o)); },
  // on foot
  step(surface, loudness, pan) { ifLive((i) => i.step(surface, loudness, pan)); },
  door(kind, o) { ifLive((i) => i.door(kind, o)); },
  rustle(amount) { ifLive((i) => i.rustle(amount)); },
  phone(kind, o) { ifLive((i) => i.phone(kind, o)); },
  ui(kind) { ifLive((i) => i.ui(kind)); },
  ambience(o, fade) { whenLive((i) => i.ambience(o, fade)); },
  space(name, send) { whenLive((i) => i.space(name, send)); },
  preload(what) { whenLive((i) => i.preload(what)); },
  // music
  music: {
    play(name, o) { if (!CUES[name]) throw new Error('Sound13: unknown music cue "' + name + '"'); whenLive((i) => i.music.play(name, o)); },
    stop(o) { whenLive((i) => i.music.stop(o)); },
    openness(x, tc) { if (x == null) return live ? live.music.openness() : 1; whenLive((i) => i.music.openness(x, tc)); return x; },
    state() { return live ? live.music.state() : { cue: null, section: 'stopped', bar: 0, beat: 0, phase: 0, bpm: 0, openness: 1 }; },
    preload(name) { whenLive((i) => i.music.preload(name)); },
    // play a pre-rendered loop in place of a generated cue: register('altair', 'music/altair-liquid.mp3', {bpm: 174, bars: 64})
    register(name, source, o) { whenLive((i) => i.music.register(name, source, o)); },
    set vary(v) { whenLive((i) => { i.music.vary = !!v; }); },
  },
  // dialogue: duck by hand, for a fixed time, or route speech through the
  // dialogue bus and the music ducks by itself
  duck(on) { whenLive((i) => i.duck(on)); },
  say(seconds) { ifLive((i) => i.say(seconds)); },
  get dialogueInput() { return live ? live.dialogueInput : null; },
  connectDialogue(el) {
    return whenLive((i) => { const n = (el instanceof global.AudioNode) ? el : i.ctx.createMediaElementSource(el); n.connect(i.dialogueInput); return n; });
  },
  // Optional: call once per frame for tighter music scheduling (a 40 ms timer runs regardless).
  update() { if (live) live._tick(); },
  // Render with an OfflineAudioContext: used by the demo's self-test and the checks.
  //   const buffer = await Sound13.offline(4, (s, ctx) => { s.music.play('altair', {at: 0}); });
  async offline(seconds, setup, o) {
    o = o || {};
    const sr = o.sampleRate || 48000, OC = global.OfflineAudioContext || global.webkitOfflineAudioContext;
    const ctx = new OC(2, Math.ceil(seconds * sr), sr), inst = create(ctx, Object.assign({ offline: true }, o));
    await inst.ready;
    if (setup) await setup(inst, ctx);
    inst._tick();
    // schedule music the way the live timer does: a little ahead, bar by bar
    for (let t = 0.25; t < seconds; t += 0.25) ctx.suspend(t).then(() => { inst._tick(); ctx.resume(); });
    return ctx.startRendering();
  },
  _: { ENGINES, CUES, DRUMS, IRS, create, engineTables, footstep, doorSound, rustle, phoneBuzz, phoneSms, uiSound, collisionSound, fireLoop, roomLoop, clubLoop, clubGen, CLUB_SECONDS, renderBreak, makeIR, rng, BREAK_BPM, BREAK_PATTERN, drumHit },
};
Sound13.whenReady = new Promise((res) => { readyResolve = res; });

// Start on the first user gesture (browsers refuse to play audio before one).
if (typeof global.addEventListener === 'function') {
  const kick = () => {
    Sound13.start();
    if (live && live.ctx.state === 'running') ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'keydown', 'click'].forEach((ev) => global.removeEventListener(ev, kick, true));
  };
  ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'keydown', 'click'].forEach((ev) => global.addEventListener(ev, kick, true));
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (live && started && !document.hidden && live.ctx.state === 'suspended') live.ctx.resume().catch(() => {}); });
}
if (typeof global.addEventListener === 'function') {
  let back = 0;
  const leaving = () => { if (!live) return; if (!live.closing()) leaveBar(live); live.fadeOut(0.06); clearTimeout(back); back = setTimeout(() => live.fadeBack(), 4000); };   // still here after 4 s: it was not a page change
  global.addEventListener('beforeunload', leaving); global.addEventListener('pagehide', leaving);
  if (global.navigation && global.navigation.addEventListener) global.navigation.addEventListener('navigate', (ev) => { if (!ev.hashChange && ev.downloadRequest == null && !(ev.destination && ev.destination.sameDocument)) leaving(); });
  global.addEventListener('pageshow', (ev) => { if (ev.persisted && live) live.fadeBack(); });
}
global.Sound13 = Sound13;
if (arrived && global.location && !/[?&]test/.test(global.location.search)) {
  const page = PAGES.find((p) => p[0].test(decodeURIComponent(global.location.pathname)));
  if (page && /[#&](from|m|next)=/.test(global.location.hash)) { try { Sound13.scene(page[1], { fade: 0.4 }); if (page[2] != null) Sound13.music.openness(page[2], 0.01); } catch (e) { /* the page will start it */ } }
}
})(typeof window !== 'undefined' ? window : globalThis);

// "Deploy Day": the theme song for Ship It! Slots, written as code.
// Run: npm run theme   ->  assets/audio/theme.mp3   (loopable, ~74 s, soft and unobtrusive)
import { writeFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// lamejs only works from its bundled file; load it into a sandbox.
const ctx = {}; vm.createContext(ctx);
vm.runInContext(readFileSync('node_modules/lamejs/lame.all.js', 'utf8'), ctx);
const lamejs = ctx.lamejs;

const SR = 22050, BPM = 104, BEAT = 60 / BPM, S16 = BEAT / 4, BARS = 32, BAR = BEAT * 4;
const LEN = Math.round(BARS * BAR * SR);
const mix = new Float32Array(LEN);          // dry bus
const fxb = new Float32Array(LEN);          // delay send
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---- voices -------------------------------------------------------------
function note(t0, dur, midi, { wave = 'tri', vol = .2, a = .005, d = .1, s = .5, r = .12, send = 0, detune = 0, lp = 0 }) {
  const f = mtof(midi), i0 = Math.round(t0 * SR), n = Math.round((dur + r) * SR);
  let lpState = 0; const k = lp ? 1 - Math.exp(-2 * Math.PI * lp / SR) : 1;
  for (let i = 0; i < n; i++) {
    const idx = (i0 + i) % LEN, t = i / SR;
    let env;
    if (t < a) env = t / a;
    else if (t < a + d) env = 1 - (1 - s) * ((t - a) / d);
    else if (t < dur) env = s;
    else env = s * Math.max(0, 1 - (t - dur) / r);
    const ph = (f * t) % 1, ph2 = (f * (1 + detune) * t) % 1;
    const w = x => wave === 'sine' ? Math.sin(2 * Math.PI * x)
      : wave === 'tri' ? 4 * Math.abs(x - .5) - 1
      : wave === 'pulse' ? (x < .25 ? 1 : -1) * .6 : 0;
    let v = w(ph) + (detune ? w(ph2) : 0); if (detune) v *= .5;
    if (lp) { lpState += k * (v - lpState); v = lpState; }
    v *= env * vol; mix[idx] += v; fxb[idx] += v * send;
  }
}
function hat(t0, vol) {
  const i0 = Math.round(t0 * SR), n = Math.round(.05 * SR); let hp = 0, prev = 0;
  for (let i = 0; i < n; i++) { const x = rnd() * 2 - 1; hp = .92 * (hp + x - prev); prev = x; mix[(i0 + i) % LEN] += hp * vol * Math.exp(-i / (SR * .012)); }
}
function kick(t0, vol) {
  const i0 = Math.round(t0 * SR), n = Math.round(.22 * SR); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = 48 + 90 * Math.exp(-t * 28); ph += f / SR; mix[(i0 + i) % LEN] += Math.sin(2 * Math.PI * ph) * vol * Math.exp(-t * 14); }
}

// ---- score ----------------------------------------------------------------
// Section A (bars 0-15): Am - F - C - G twice. Section B (bars 16-31): F - G - Em - Am, F - G - C - G.
// Then it loops back to A, so a long session hears a 74 s piece, not a 37 s one. Notes are MIDI numbers.
const CH = [
  { root: 45, tones: [57, 60, 64, 67] },   // Am7
  { root: 41, tones: [57, 60, 65, 69] },   // Fmaj7
  { root: 48, tones: [55, 59, 64, 67] },   // Cmaj7
  { root: 43, tones: [55, 59, 62, 67] },   // G
  { root: 40, tones: [55, 59, 64, 71] },   // Em7
];
const PROG = [0, 1, 2, 3, 0, 1, 2, 3, /* B: */ 1, 3, 4, 0, 1, 3, 2, 3];   // one entry per two bars
const PENT = [69, 72, 74, 76, 79, 81, 84];   // A minor pentatonic-ish, bright register
// motif: [16th-step in 2 bars, scale degree index, length in 16ths]
const MOTIF_A = [[0, 3, 3], [3, 2, 1], [4, 1, 4], [10, 0, 2], [12, 2, 3], [16, 3, 3], [19, 4, 1], [20, 3, 6], [28, 2, 2]];
const MOTIF_C = [[0, 5, 2], [2, 4, 2], [4, 3, 4], [8, 4, 2], [10, 2, 2], [12, 3, 4], [16, 2, 3], [19, 3, 1], [20, 4, 4], [26, 5, 2], [28, 4, 4]];
const MOTIF_B = [[0, 4, 3], [3, 3, 1], [4, 2, 4], [10, 1, 2], [12, 3, 3], [16, 5, 3], [19, 4, 1], [20, 3, 4], [26, 2, 2], [28, 3, 2]];

for (let bar = 0; bar < BARS; bar++) {
  const ch = CH[PROG[Math.floor(bar / 2)]], t = bar * BAR, second = (bar >= 8 && bar < 16) || bar >= 24;
  // bass: root, root an octave up, fifth
  [[0, 0], [6, 12], [8, 0], [14, 7]].forEach(([st, off]) => note(t + st * S16, S16 * 3, ch.root + off, { wave: 'tri', vol: .21, a: .006, d: .1, s: .55, r: .08 }));
  // pad: slow soft chord
  if (bar % 2 === 0) ch.tones.forEach(m => note(t, BAR * 2 - .1, m - 12, { wave: 'sine', vol: .045, a: .6, d: .5, s: .8, r: .7, detune: .004 }));
  // plucky arpeggio, eighth notes
  for (let e = 0; e < 8; e++) {
    const m = ch.tones[[0, 1, 2, 3, 2, 1, 2, 3][e]] + (second && e % 2 ? 12 : 0);
    note(t + e * S16 * 2, S16 * 1.5, m, { wave: 'tri', vol: second ? .06 : .045, a: .004, d: .15, s: .1, r: .1, send: .55 });
  }
  // light drums from bar 3
  if (bar >= 2 && !(bar >= 16 && bar < 18)) { kick(t, .22); kick(t + BEAT * 2, .17); if (bar >= 4) kick(t + BEAT * 2 + S16 * 3, .1); for (let b = 0; b < 4; b++) hat(t + b * BEAT + BEAT / 2, .05); }
}
// melody: enters at bar 4 (soft), full in the second half
[[4, MOTIF_A, .09, 0], [6, MOTIF_B, .09, 0], [8, MOTIF_A, .11, 0], [10, MOTIF_B, .11, 0], [12, MOTIF_A, .11, 12], [14, MOTIF_B, .12, 0],
  [18, MOTIF_C, .09, 0], [20, MOTIF_C, .1, 0], [22, MOTIF_B, .1, 0], [24, MOTIF_C, .11, 12], [26, MOTIF_C, .11, 0], [28, MOTIF_B, .11, 0], [30, MOTIF_A, .09, 0]].forEach(([bar, motif, vol, up]) => {
  motif.forEach(([st, deg, len]) => note(bar * BAR + st * S16, len * S16 * .92, PENT[deg] + up - 12, { wave: 'pulse', vol, a: .01, d: .12, s: .6, r: .15, send: .5, lp: 2600 }));
});

// ---- delay (3/8 note), wrapped so the loop is seamless ---------------------
const dl = Math.round(BEAT * .75 * SR), fb = .38;
const dly = new Float32Array(LEN);
for (let pass = 0; pass < 2; pass++) for (let i = 0; i < LEN; i++) { const j = (i + dl) % LEN; dly[j] = fxb[i] * .5 + dly[i] * fb; }
// ---- master: gentle low-pass, soft clip, normalise to -7 dBFS ---------------
let lp = 0; const kk = 1 - Math.exp(-2 * Math.PI * 7500 / SR), out = new Float32Array(LEN);
for (let i = 0; i < LEN; i++) { lp += kk * (mix[i] + dly[i] - lp); out[i] = Math.tanh(lp * 1.1); }
let peak = 0; for (const v of out) peak = Math.max(peak, Math.abs(v));
const pcm = new Int16Array(LEN); for (let i = 0; i < LEN; i++) pcm[i] = Math.round(out[i] / peak * .45 * 32767);

// short fades so the MP3 loop point never clicks
const fin = Math.round(.008 * SR), fout = Math.round(.008 * SR);
for (let i = 0; i < fin; i++) pcm[i] = Math.round(pcm[i] * i / fin);
for (let i = 0; i < fout; i++) pcm[LEN - 1 - i] = Math.round(pcm[LEN - 1 - i] * i / fout);

// ---- encode MP3 ---------------------------------------------------------------
const enc = new lamejs.Mp3Encoder(1, SR, 48), parts = [];
for (let i = 0; i < LEN; i += 1152) { const b = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (b.length) parts.push(Buffer.from(b)); }
const tail = enc.flush(); if (tail.length) parts.push(Buffer.from(tail));
const mp3 = Buffer.concat(parts);
writeFileSync('assets/audio/theme.mp3', mp3);
console.log(`theme.mp3: ${(LEN / SR).toFixed(1)} s, ${(mp3.length / 1024).toFixed(0)} KB`);

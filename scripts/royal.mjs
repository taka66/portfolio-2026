// Render the original Last Call fanfare with node scripts/royal.mjs (requires ffmpeg).
import { spawnSync } from "node:child_process";
const rate = 44100,
  length = rate * 8,
  left = new Float32Array(length),
  right = left.slice();
const { sin, exp, PI, min, tanh } = Math,
  tau = PI * 2,
  hz = (n) => 440 * 2 ** ((n - 69) / 12);
let seed = 17;
function noise() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}
function mix(at, dur, amp, fn, pan = 0) {
  const start = Math.round(at * rate);
  for (let j = 0; j < dur * rate && start + j < length; j++) {
    const t = j / rate,
      v = amp * fn(t) * min(1, t * 900, (dur - t) * 120);
    left[start + j] += v * (1 - pan);
    right[start + j] += v * (1 + pan);
  }
}
function brass(at, n, dur, vol = 0.13, pan = 0) {
  const f = hz(n);
  mix(
    at,
    dur,
    vol,
    (t) => {
      const a =
        tau *
        f *
        (t -
          0.0008 * (1 - exp(-t * 90)) +
          0.00012 * sin(33 * t) * min(1, t * 3));
      const env =
        min(1, t * 85) * (0.67 + 0.33 * exp(-15 * t)) * min(1, (dur - t) * 16);
      return (
        env *
        (sin(a) +
          0.53 * sin(2 * a) +
          0.32 * sin(3 * a) +
          0.18 * sin(4 * a) +
          0.14 * sin(5 * a))
      );
    },
    pan,
  );
}
function glint(at, n, vol = 0.09, pan = 0) {
  mix(
    at,
    0.56,
    vol,
    (t) => {
      const a = tau * t * hz(n);
      return (
        exp(-9 * t) *
        (sin(a + 1.7 * exp(-22 * t) * sin(a * 2.01)) + 0.24 * sin(a * 3.01))
      );
    },
    pan,
  );
}
function bass(at, n, dur = 0.18) {
  mix(at, dur, 0.34, (t) => {
    const a = tau * hz(n) * (t + 0.002 * (1 - exp(-100 * t)));
    return (
      exp(-2.8 * t) *
      tanh(
        1.4 * sin(a) +
          0.65 * sin(2 * a) +
          0.36 * sin(3 * a) +
          0.32 * exp(-18 * t) * sin(5 * a),
      )
    );
  });
}
function kick(t, v = 1) {
  mix(
    t,
    0.31,
    0.56 * v,
    (x) => exp(-12 * x) * sin(tau * (48 * x + 3.8 * (1 - exp(-47 * x)))),
  );
  mix(t, 0.03, 0.12 * v, (x) => noise() * exp(-145 * x));
}
function snare(t, v = 1) {
  mix(
    t,
    0.22,
    0.23 * v,
    (x) =>
      sin(tau * (181 * x + 0.83 * (1 - exp(-80 * x)))) * exp(-26 * x) +
      noise() * exp(-17 * x),
  );
}
function cym(t, d = 0.08, v = 0.075) {
  let last = 0;
  mix(
    t,
    d,
    v,
    (x) => {
      const r = noise(),
        h = r - last;
      last = r;
      return h * exp((-4 * x) / d);
    },
    0.24,
  );
}
function stab(t, ch, d, v = 0.07) {
  ch.forEach((n, i) => brass(t + i * 0.003, n, d, v, (i % 2 ? 1 : -1) * 0.32));
}
const hits = [0.98, 1.2, 1.4, 1.58, 1.74, 1.88],
  drop = 2.47;
kick(0);
stab(0, [50, 57, 60, 65, 69], 0.29, 0.095);
for (let i = 0; i < 12; i++) {
  const t = 0.91 * (1 - (1 - i / 12) ** 1.5);
  snare(t, 0.21 + i * 0.045);
  glint(
    t,
    [62, 65, 69, 72, 74, 77, 81, 84, 86, 89, 93, 96][i],
    0.048,
    i % 2 ? 0.4 : -0.4,
  );
}
mix(0.04, 0.91, 0.058, (t) => sin(tau * (130 * t + 420 * t * t)) * t);
kick(0.76);
cym(0.76, 0.5, 0.1);
hits.forEach((t, i) => {
  const n = [67, 69, 71, 72, 74, 77][i];
  kick(t, 0.82);
  bass(t, [31, 33, 35, 36, 38, 41][i], 0.13);
  stab(t, [n - 12, n - 5, n], 0.135, 0.11);
  glint(t, n + 12, 0.15, i % 2 ? 0.28 : -0.28);
});
for (let i = 0; i < 5; i++) snare(1.9 + i * 0.041, 0.38 + 0.1 * i);
mix(
  2.1,
  0.24,
  0.058,
  (t) => t * 4 * (noise() + sin(tau * (300 * t + 1300 * t * t))),
);
// A short rest before the seventh reveal. Three bars of double-time brass.
const b = 0.375;
const chords = [
  [53, 57, 60, 64, 67],
  [55, 59, 62, 65, 69],
  [52, 55, 59, 62, 67],
  [57, 60, 64, 67, 72],
  [50, 53, 57, 60, 64],
  [55, 59, 62, 65, 69],
  [48, 55, 60, 64, 69, 74],
];
const roots = [29, 31, 28, 33, 38, 31, 36];
for (let i = 0; i < 6; i++) {
  const at = drop + i * 2 * b;
  kick(at);
  kick(at + 1.5 * b, 0.66);
  snare(at + b);
  cym(at + b, 0.26);
  for (let j = 0; j < 4; j++) cym(at + (j * b) / 2, 0.08, j % 2 ? 0.09 : 0.045);
  bass(at, roots[i], 0.27);
  bass(at + 0.75 * b, roots[i] + 12, 0.13);
  bass(at + 1.5 * b, roots[i] + 7, 0.15);
  stab(at, chords[i], 0.24);
  stab(at + 1.5 * b, chords[i], 0.16, 0.048);
}
for (const [tick, n, d] of [
  [0, 81, 3],
  [3, 79, 1],
  [4, 81, 2],
  [6, 84, 2],
  [8, 83, 4],
  [13, 79, 1],
  [14, 77, 2],
  [16, 76, 3],
  [19, 74, 1],
  [20, 76, 2],
  [22, 79, 2],
  [24, 81, 5],
  [30, 79, 2],
  [32, 77, 2],
  [34, 76, 2],
  [36, 74, 2],
  [38, 77, 2],
  [40, 79, 3],
  [43, 83, 1],
  [44, 86, 3],
  [48, 84, 9],
]) {
  let at = drop + (tick * b) / 4;
  brass(at, n, (d * b) / 4, 0.135);
  brass(at + 0.009, n - 12, (d * b) / 4, 0.085, -0.16);
  glint(at + 0.018, n, 0.07, 0.27);
}
cym(drop, 1, 0.145);
cym(drop + 8 * b, 0.7, 0.095);
for (let i = 0; i < 8; i++) snare(drop + (10 + i / 4) * b, 0.25 + i * 0.096);
const end = drop + 12 * b;
kick(end);
bass(end, 36, 0.71);
stab(end, chords[6], 0.65, 0.086);
cym(end, 0.96, 0.135);
[72, 76, 79, 84, 88, 91, 96].forEach((n, i) =>
  glint(end + i * 0.052, n, 0.116, i % 2 ? 0.5 : -0.5),
);
const out = new Float32Array(length * 2);
for (let i = 0; i < length; i++) {
  const a = left[i],
    b = right[i];
  left[i] += (right[i - 6791] || 0) * 0.13 + (left[i - 2347] || 0) * 0.1;
  right[i] += (left[i - 8351] || 0) * 0.13 + (right[i - 3187] || 0) * 0.1;
  const t = i / rate;
  const fade =
    min(1, (length - i) / 8000) *
    (t < drop ? 0.48 + 0.25 * min(1, t / 1.95) : 1);
  out[2 * i] = tanh((a * 0.3 + left[i]) * 1.6) * fade;
  out[2 * i + 1] = tanh((b * 0.3 + right[i]) * 1.6) * fade;
}
const result = spawnSync(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "f32le",
    "-ar",
    String(rate),
    "-ac",
    "2",
    "-i",
    "pipe:0",
    "-af",
    "volume=-5dB",
    "-b:a",
    "128k",
    "public/arcade/royal.mp3",
  ],
  { input: Buffer.from(out.buffer) },
);
if (result.status !== 0) throw result.error ?? Error(result.stderr.toString());

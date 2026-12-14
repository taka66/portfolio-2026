// Original eight-bar electric piano trio. Run node scripts/lounge.mjs from the repo root.
import { spawnSync } from "node:child_process";
const rate = 44100,
  beat = 0.625,
  frames = rate * 20,
  buf = new Float32Array(frames * 2),
  tau = Math.PI * 2;
const { sin, exp, min, tanh } = Math;
let seed = 36;
function noise() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}
function voice(at, n, d, amp, fn, pan = 0) {
  const f = 440 * 2 ** ((n - 69) / 12),
    start = Math.round(at * beat * rate);
  for (let j = 0; j < rate * d; j++) {
    const t = j / rate,
      k = ((start + j) % frames) * 2,
      a = tau * f * t;
    const v = amp * fn(t, a) * min(1, t * 420, (d - t) * 25);
    buf[k] += v * (1 - pan);
    buf[k + 1] += v * (1 + pan);
  }
}
function keys(at, n, v, pan) {
  voice(
    at,
    n,
    1.95,
    v,
    (t, a) =>
      exp(-2.65 * t) *
      (sin(a + 0.85 * exp(-8 * t) * sin(2 * a)) +
        0.23 * sin(a * 1.003) +
        0.17 * exp(-6 * t) * sin(a * 7)) *
      (0.91 + 0.09 * sin(28 * t)),
    pan,
  );
}
const progression = [
  [38, 53, 60, 64, 69],
  [31, 53, 59, 64, 69],
  [36, 52, 59, 62, 67],
  [33, 55, 61, 64, 70],
  [38, 53, 60, 64, 69],
  [31, 53, 59, 63, 70],
  [36, 52, 57, 62, 67],
  [33, 55, 61, 64, 69],
];
const lead = [
  [0, 76],
  [0.67, 77],
  [1, 81],
  [2.66, 79],
  [3, 76],
  [4.67, 74],
  [5, 71],
  [6, 69],
  [7.66, 71],
  [8, 72],
  [9.68, 76],
  [10, 79],
  [11, 83],
  [12, 82],
  [13.66, 81],
  [14, 76],
  [15.66, 73],
  [16, 74],
  [17, 69],
  [18.66, 72],
  [19, 76],
  [20, 75],
  [21.66, 74],
  [22, 70],
  [23, 67],
  [24, 69],
  [24.66, 72],
  [25, 76],
  [26, 74],
  [27.65, 71],
  [28, 69],
  [30, 73],
  [31.65, 74],
];
for (const [i, n] of lead) {
  keys(i, n, 0.128, 0.21);
  keys(i + 0.34, n, 0.026, -0.39);
}
progression.forEach(([root, ...ch], i) => {
  const bar = i * 4;
  for (const [offset, amp] of [
    [0, 0.072],
    [1.67, 0.047],
    [3.33, 0.031],
  ])
    ch.forEach((n, j) => keys(bar + offset + j * 0.018, n, amp, -0.27));
  for (const [off, n] of [
    [0, root],
    [1.66, root + 7],
    [2, root + 12],
    [3, progression[(i + 1) % 8][0] - 1],
  ]) {
    voice(
      bar + off,
      n,
      0.58,
      0.29,
      (t, a) =>
        exp(-4 * t) *
        (sin(a + 0.55 * (1 - exp(-65 * t))) +
          0.45 * sin(2 * a) +
          0.18 * sin(3 * a)),
    );
  }
  for (let j = 0; j < 4; j++) {
    const at = bar + j;
    if (!(j % 2))
      voice(
        at,
        30,
        0.27,
        0.3,
        (t) => sin(tau * (51 * t + 1.5 * (1 - exp(-62 * t)))) * exp(-14 * t),
      );
    else {
      voice(
        at + 0.02,
        80,
        0.13,
        0.1,
        (t, a) => exp(-29 * t) * (sin(a) + noise()),
      );
      voice(at, 60, 0.29, 0.05, (t) => noise() * exp(-12 * t), -0.36);
    }
    for (const off of [0, 0.66]) {
      let last = 0;
      voice(
        at + off,
        90,
        0.2,
        off ? 0.024 : 0.045,
        (t, a) => {
          const x = noise(),
            v = x - last;
          last = x;
          return exp(-20 * t) * (v + 0.26 * sin(a * 4.7));
        },
        0.4,
      );
    }
  }
});
for (let i = 0; i < buf.length; i++) buf[i] = 0.67 * tanh(buf[i] * 1.8);
const res = spawnSync(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "f32le",
    "-ar",
    "44100",
    "-ac",
    "2",
    "-i",
    "pipe:0",
    "-b:a",
    "112k",
    "public/arcade/lounge.mp3",
  ],
  { input: Buffer.from(buf.buffer) },
);
if (res.status !== 0) throw res.error ?? Error(res.stderr.toString());

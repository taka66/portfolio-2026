import { pixelItem } from "./itemArt";
import type { Guest, Shift } from "./game";

export const colors: Record<string, string> = {
  k: "#21152f",
  w: "#fff8db",
  s: "#bbb3cd",
  y: "#ffd548",
  o: "#ff8c23",
  r: "#fc3921",
  b: "#96351d",
};
export const smoke = [
  ".............s..",
  "............w...",
  ".............s..",
  "..............w.",
  ".............y..",
  "kkkkkkkkkkkkkrok",
  "kyyyowwwwwwwkyyk",
  "kooobssssssskork",
  "kkkkkkkkkkkkkkk",
];
export const litTip = pixelItem(smoke, colors);

// Bake a loop once. Narrower, faster wisps curl above the bright base.
const frames = 24,
  width = 32,
  height = 44;
let fire: HTMLCanvasElement | undefined;
function fireSheet() {
  const sheet = document.createElement("canvas");
  sheet.width = width * frames;
  sheet.height = height;
  const pen = sheet.getContext("2d")!;
  const pixels = pen.createImageData(sheet.width, height);
  for (let f = 0; f < frames; f++) {
    const phase = (f * Math.PI * 2) / frames;
    for (let y = 0; y < height; y++) {
      const h = (height - 5 - y) / 36;
      const drift =
        h * (3 * Math.sin(phase * 2 - h * 7) + 2 * Math.cos(phase - h * 11));
      for (let x = 0; x < width; x++) {
        const u = x - width / 2 - drift;
        const wave =
          Math.sin(u * 0.92 + phase - h * 9) +
          Math.sin(u * 1.6 - phase * 3 + h * 15) * 0.45;
        const heat =
          1.12 -
          Math.abs(u) / 11 -
          Math.max(h, -h * 7) +
          wave * (0.1 + 0.14 * h) +
          0.12 * Math.cos(u * 0.48 + phase * 2 - h * 6);
        const i = (y * sheet.width + f * width + x) * 4;
        const glow = Math.max(0, 1 - Math.hypot(u / 16, h - 0.22));
        pixels.data[i] = 255;
        pixels.data[i + 1] = 32 + heat * 255;
        pixels.data[i + 2] = Math.max(0, heat - 0.62) * 480;
        pixels.data[i + 3] = Math.max(
          glow * glow * 105,
          Math.min(245, heat * 780),
        );
      }
    }
  }
  pen.putImageData(pixels, 0, 0);
  return sheet;
}
function plume(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  phase: number,
) {
  const frame = Math.floor(phase * frames) % frames;
  c.drawImage(
    (fire ??= fireSheet()),
    frame * width,
    0,
    width,
    height,
    Math.round(x - size / 2),
    Math.round(y - size * 1.2),
    size,
    (size * height) / width,
  );
}
function sparks(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  count: number,
) {
  for (let i = 0; i < count; i++) {
    const age = (t * (1.2 + (i % 3) * 0.23) + i * 0.618) % 1;
    const drift = 12 * Math.sin(i * 7 + age * 2) + age * 7;
    c.fillStyle = age < 0.4 ? "#fff4a1" : age < 0.8 ? "#ff9426" : "#ef4b1888";
    c.fillRect(
      Math.round(x + drift),
      Math.round(y - age * 41),
      2,
      age < 0.6 ? 3 : 1,
    );
  }
}
export function drawBurn(
  c: CanvasRenderingContext2D,
  g: Guest,
  time: number,
  reduce: boolean,
) {
  const t = (reduce ? 0 : time) + g.seed;
  plume(c, g.x - 8, g.y + 6, 19, t);
  plume(c, g.x + 7, g.y + 4, 22, t + 0.47);
  sparks(c, g.x, g.y, t, 4);
}
export function drawHeat(
  c: CanvasRenderingContext2D,
  s: Shift,
  reduce: boolean,
) {
  const { p, asa, time } = s;
  if (time >= asa.hotUntil) return;
  const r = asa.heatRadius(s),
    t = reduce ? 0 : time;
  c.save();
  if (asa.extraDiners)
    for (const b of s.traits.buddies) {
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6 + t;
        plume(
          c,
          b.x + 46 * Math.cos(angle),
          b.y + 46 * Math.sin(angle),
          10,
          t + i * 0.38,
        );
      }
    }
  const halo = r + 14;
  const light = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, halo);
  light.addColorStop(0, "#ff701826");
  light.addColorStop(0.6, "#fc570a12");
  light.addColorStop((r - 3) / halo, "#ff691b66");
  light.addColorStop(1, "#ff440000");
  c.globalCompositeOperation = "lighter";
  c.fillStyle = light;
  c.fillRect(p.x - halo, p.y - halo, 2 * halo, 2 * halo);
  c.restore();
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16 + 0.018 * Math.sin(t * 8 + i);
    const size =
      12 + 4 * Math.sin(i * 17 + t * 6) + 3 * Math.sin(i * 9 - t * 4);
    plume(
      c,
      p.x + (r - 3) * Math.cos(a),
      p.y + (r - 3) * Math.sin(a),
      size,
      t + i * 0.38,
    );
  }
  for (const side of [-1, 1]) {
    const serving = time < asa.mealUntil;
    plume(
      c,
      p.x + side * (serving ? 30 : 23),
      p.y + 4,
      serving ? 19 : 32,
      t + side * 0.22 + 1,
    );
    plume(c, p.x + side * 13, p.y + 15, 18, t + side * 0.29 + 1);
    sparks(c, p.x + side * 27, p.y - 9, t + side + 1, serving ? 3 : 7);
  }
}

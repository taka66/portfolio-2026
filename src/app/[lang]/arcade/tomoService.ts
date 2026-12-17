import type { Shift } from "./game";
import { bar, stools } from "./karaoke";
import { clamp } from "./field";

// Near eye in each 96px cell. The cheek stays one pixel left and
// four pixels below the eye, even while leaning over the counter.
const eyes = [
  [46, 14], [46, 14], [46, 14], [46, 14],
  null, null, null, null,
  [51, 13], [51, 13], [51, 13], [51, 13],
  [50, 13], [53, 15], [56, 17], [59, 20],
] as const;

const station = 42;
const aisle = bar.prep - 21;
const sideEyes = [[51, 13], [51, 13], [50, 13], [50, 13]] as const;
function nearEye(frame: number) {
  if (frame < 16) return eyes[frame];
  if (frame < 24) return eyes[8];
  if (frame < 28) return sideEyes[frame - 24];
  if (frame < 30) return eyes[frame - 16];
  if (frame < 40) return eyes[0];
  if (frame < 44) return [44, 13];
  return null;
}
const size = 74;
const px = (n: number) => Math.round(n * size / 96);
const cycle = 12;

const mealDuration = 24;
const lap = stools.length * cycle + mealDuration;
// Walk around the end of the counter and approach the table from the open side.
const route = [
  [0, aisle, station], [1, aisle, 153], [1.5, -78, 153], [5.5, -78, 153],
  [8.5, -78, 475], [12.4, 353, 475], [13.7, 353, 318],
  [15, 353, 318], [16.4, 353, 475], [19.8, aisle, 475],
  [mealDuration, aisle, station],
] as const;

// Keep all four footfalls in phase as the waiter turns a corner.
function walk(dx: number, dy: number, carrying: boolean, step: number) {
  if (dx) return { frame: (carrying ? 24 : 40) + step, flip: carrying ? dx < 0 : dx > 0 };
  if (dy > 0) return { frame: (carrying ? 32 : 36) + step, flip: false };
  return { frame: (carrying ? 44 : 4) + step, flip: false };
}

function mealPose(t: number) {
  const index = route.findIndex(([end]) => end > t);
  const [start, ax, ay] = route[index - 1];
  const [end, bx, by] = route[index];
  const progress = (t - start) / (end - start);
  const step = Math.floor(t * 9) % 4;
  const frying = t >= 1.5 && t < 5.5;
  const pose = frying
    ? { frame: 16 + Math.floor((t - 1.5) * 8) % 8, flip: true }
    : t >= 13.7 && t < 15
      ? { frame: t < 14 ? 28 : t < 14.55 ? 29 : 14, flip: false }
      : walk(bx - ax, by - ay, t >= 5.5 && t < 13.7, step);
  return {
    ...pose,
    x: Math.round(ax + progress * (bx - ax)),
    y: Math.round(ay + progress * (by - ay)),
    counter: null,
    served: t >= 14.55,
    trayX: 0,
  };
}

export function servicePose(time: number, reduce: boolean) {
  const phase = reduce ? 0 : time % lap;
  if (phase >= cycle && phase < cycle + mealDuration)
    return mealPose(phase - cycle);
  const drinks = phase < cycle ? phase : phase - mealDuration;
  const t = drinks % cycle;
  const counter = stools[Math.floor(drinks / cycle)];
  const travel = (counter - station) / 96;
  const arrival = 3 + travel;
  const back = cycle - travel;
  const easing = (v: number) => {
    const k = clamp(v, 0, 1);
    return k * k * (3 - 2 * k);
  };
  const depth =
    station +
    (counter - station) *
      (easing((t - 3) / travel) - easing((t - back) / travel));
  const pass = t - arrival;
  // Step past the tray before wiping the next stretch of the counter.
  const sidestep =
    19 * easing((pass - 0.85) / 0.45) * easing((back - t) / 0.32);
  let frame: number;
  if (t < 1) frame = 8;
  else if (t < 1.4 || (t >= 2.65 && t < 2.85)) frame = 9;
  else if (t < 2.65) frame = t < 1.72 || t > 2.4 ? 10 : 11;
  else if (t < 3) frame = 12;
  else if (t >= back) frame = 4 + (Math.floor((counter - depth) / 10) % 4);
  else if (pass < 0) frame = Math.floor((depth - station) / 10) % 4;
  else if (pass < 0.28) frame = 12;
  else if (pass < 0.85) frame = 13;
  else if (pass < 1.55) frame = 14;
  else if (pass < 3.3) frame = 14 + (Math.floor((pass - 1.55) * 4) % 2);
  else frame = pass % 2 < 1.35 ? 8 : 14;
  // Lean over the bar while handing off a drink.
  const reach = Math.round(6 * easing(pass / 0.35) * (1 - easing((pass - 0.85) / 0.5)));
  const x = aisle + reach;
  return {
    frame,
    x,
    flip: false,
    y: Math.round(depth + sidestep),
    counter,
    trayX: bar.prep + 3 + Math.round(33 * easing((pass - 0.85) / 0.35)),
    served: pass >= 0.85 && t < back + 0.35,
  };
}

export function drawTomoService(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  reduce: boolean,
) {
  if (!s.floor.club || s.finale || s.tomo) return;
  const { frame, x, y, counter, served, flip, trayX } = servicePose(s.time, reduce);
  // Keep the face and its mark on the same native pixel grid.
  const left = (flip ? -x : x) - size / 2;
  const top = y - px(41);
  const sx = (frame % 4) * 96;
  const sy = Math.floor(frame / 4) * 96;
  c.save();
  c.fillStyle = "#28132956";
  c.fillRect(x - 15, top + px(90), 30, 3);
  if (flip) c.scale(-1, 1);
  c.drawImage(sheet, sx, sy, 96, 96, left, top, size, size);
  const eye = nearEye(frame);
  if (eye) {
    c.fillStyle = "#230e19";
    c.fillRect(left + px(eye[0] - 1), top + px(eye[1] + 4), 1, 1);
  }
  c.restore();
  if (served && counter === null) {
    // The plate remains on the low table while Tomo walks back.
    c.drawImage(sheet, 164, 700, 18, 10, 368, 298, 15, 9);
  } else if (served && counter !== null) {
    c.save();
    c.fillStyle = "#512b2066";
    c.fillRect(trayX, counter - 2, 17, 3);
    c.drawImage(sheet, 166, 309, 18, 17, trayX, counter - 14, 14, 13);
    c.restore();
  }
}

import type { Shift } from "./game";
import { bar, stools } from "./karaoke";
import { clamp } from "./field";

// The right cheek is on screen left in front views. The left-facing
// cooking and return frames omit the mark because that cheek is hidden.
const size = 74;
const station = 42;
const aisle = bar.prep - 21;
const polish = (t: number) => Math.floor(t * 5) % 2 ? 58 : 16;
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

function mealPose(t: number) {
  const index = route.findIndex(([end]) => end > t);
  const [start, ax, ay] = route[index - 1];
  const [end, bx, by] = route[index];
  const progress = (t - start) / (end - start);
  const step = Math.floor(t * 9) % 4;
  const stride = Math.floor(t * 13) % 8;
  const carrying = t >= 5.5 && t < 13.7;
  const frying = t >= 1.5 && t < 5.5;
  let frame: number;
  if (frying) frame = 24 + Math.floor((t - 1.5) * 8) % 8;
  else if (t >= 13.7 && t < 15) {
    frame = t < 14.55 ? 40 + Math.floor((t - 13.7) * 4) : 22;
  } else if (bx !== ax) frame = (carrying ? 32 : 48) + stride;
  else if (by > ay) frame = (carrying ? 8 : 44) + step;
  else frame = (carrying ? 12 : 4) + step;
  return {
    frame,
    flip: frying || bx < ax,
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
  if (t < 1) frame = reduce ? 16 : polish(t);
  else if (t < 1.4 || (t >= 2.65 && t < 2.85)) frame = 17;
  else if (t < 2.65) frame = t < 1.72 || t > 2.4 ? 18 : 19;
  else if (t < 3) frame = 20;
  else if (t >= back) frame = 4 + (Math.floor((counter - depth) / 10) % 4);
  else if (pass < 0) frame = Math.floor((depth - station) / 10) % 4;
  else if (pass < 0.28) frame = 20;
  else if (pass < 0.85) frame = 21;
  else if (pass < 1.55) frame = 22;
  else if (pass < 3.3) frame = 22 + (Math.floor((pass - 1.55) * 4) % 2);
  else frame = polish(t);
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
  const left = (flip ? -x : x) - size / 2;
  const top = y - 32;
  const sx = (frame % 8) * size;
  const sy = Math.floor(frame / 8) * size;
  c.save();
  c.fillStyle = "#28132956";
  c.fillRect(x - 15, top + 69, 30, 3);
  if (flip) c.scale(-1, 1);
  c.drawImage(sheet, sx, sy, size, size, left, top, size, size);
  c.restore();
  if (served && counter === null) {
    // The plate remains on the low table while Tomo walks back.
    c.drawImage(sheet, 0, 7 * size, 14, 7, 368, 298, 14, 7);
  } else if (served && counter !== null) {
    c.save();
    c.fillStyle = "#512b2066";
    c.fillRect(trayX, counter - 2, 17, 3);
    c.drawImage(sheet, size, 7 * size, 14, 11, trayX, counter - 12, 14, 11);
    c.restore();
  }
}

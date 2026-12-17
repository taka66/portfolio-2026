import type { Shift } from "./game";
import { clamp } from "./field";

// Near eye in each 96px cell. The cheek stays one pixel left and
// four pixels below the eye, even while leaning over the counter.
const eyes = [
  [51, 13], [51, 13], [50, 13], [50, 13],
  null, null, null, null,
  [51, 13], [51, 13], [51, 13], [51, 13],
  [50, 13], [53, 15], [56, 17], [59, 20],
] as const;

const stools = [143, 333, 236];
const station = 74;
const counterEdge = (y: number) => Math.round(-15 - y * 0.044);
const cycle = 12;

export function servicePose(time: number, reduce: boolean) {
  const t = reduce ? 0 : time % cycle;
  const counter = stools[Math.floor(time / cycle) % stools.length];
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
  // The counter slopes slightly left towards the front of the room.
  const reach = Math.round(6 * easing(pass / 0.35) * (1 - easing((pass - 0.85) / 0.5)));
  const x = counterEdge(depth + sidestep) - 21 + reach;
  return {
    frame,
    x,
    y: Math.round(depth + sidestep),
    counter,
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
  const { frame, x, y, counter, served } = servicePose(s.time, reduce);
  // Keep the face and its mark on the same native pixel grid.
  const left = x - 48;
  const top = y - 41;
  const sx = (frame % 4) * 96;
  const sy = Math.floor(frame / 4) * 96;
  c.save();
  c.fillStyle = "#28132956";
  c.fillRect(x - 22, top + 90, 39, 4);
  c.drawImage(sheet, sx, sy, 96, 62, left, top, 96, 62);
  // Clip the legs to the aisle between the sink and the oak counter.
  const inset = Math.max(0, -66 - left);
  const width = counterEdge(top + 92) - left - inset;
  const step = frame === 13 ? 4 : 0;
  c.drawImage(sheet, sx + inset, sy + 62, width, 34,
    left + inset + step, top + 62, width - step, 34);
  const eye = eyes[frame];
  if (eye) {
    c.fillStyle = "#230e19";
    c.fillRect(left + eye[0] - 1, top + eye[1] + 4, 2, 2);
  }
  if (served) {
    const trayX = counterEdge(counter) + 3;
    c.fillStyle = "#512b2066";
    c.fillRect(trayX + 2, counter - 4, 21, 3);
    c.drawImage(sheet, 166, 309, 18, 17, trayX + 4, counter - 20, 18, 17);
  }
  c.restore();
}

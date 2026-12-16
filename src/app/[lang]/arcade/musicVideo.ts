import { clamp, W } from "./field";
import type { Point, Shift } from "./game";

export const beat = 0.5;
export const takes = 8;
export type Stage = Point & { start: number; count: number };

export function stageAt(p: Point, time: number): Stage {
  return {
    x: clamp(p.x, 85, W - 85),
    y: p.y < 110 ? p.y + 79 : p.y - 65,
    start: time,
    count: 0,
  };
}

export function performer(stage: Stage, right: boolean) {
  return { x: stage.x + (right ? 36 : -36), y: stage.y };
}

export function drawBand(
  c: CanvasRenderingContext2D,
  stage: Stage,
  time: number,
  asa: HTMLImageElement,
  kawa: HTMLImageElement,
  reduce: boolean,
  finale?: HTMLImageElement,
) {
  const age = time - stage.start;
  c.save();
  for (const right of [false, true]) {
    const { x, y } = performer(stage, right);
    const accent = right ? "#53eaff" : "#ff63ab";
    const active = (stage.count % 2 === 0) === right;
    const frame = right
      ? 12 + (reduce ? 0 : Math.floor(age * 8) % 4)
      : 8 + (reduce ? 0 : Math.floor(age * 4) % 2);
    c.save();
    c.translate(x, y);
    if (right) c.scale(-1, 1);
    c.fillStyle = "#1d113ecc";
    c.fillRect(-30, 16, 60, 7);
    c.fillStyle = accent;
    c.fillRect(-29, 19, 58, 2);
    if (active && !reduce) {
      const light = c.createLinearGradient(0, -54, 0, 18);
      light.addColorStop(0, accent + "00");
      light.addColorStop(1, accent + "70");
      c.fillStyle = light;
      c.beginPath();
      c.moveTo(-9, -54);
      c.lineTo(9, -54);
      c.lineTo(30, 18);
      c.lineTo(-30, 18);
      c.fill();
    }
    if (finale && age >= 3.25)
      chordPose(c, finale, right ? 2 : 1, age - 3.25, reduce, 70);
    else
      c.drawImage(
        right ? asa : kawa,
        (frame % 4) * 96,
        Math.floor(frame / 4) * 96,
        96,
        96,
        -32,
        -43,
        64,
        64,
      );
    c.restore();
  }
  c.restore();
}

// The last cell is reserved for the camera in the skill menu.
export function drawCamera(
  c: CanvasRenderingContext2D,
  s: Shift,
  reduce: boolean,
  sheet: HTMLImageElement,
) {
  const frame =
    s.moving && !reduce
      ? [1, 0, 2, 0][Math.floor((s.stride * 2) / Math.PI) % 4]
      : 0;
  const cell = sheet.width / 2;
  c.drawImage(
    sheet,
    (frame % 2) * cell,
    Math.floor(frame / 2) * cell,
    cell,
    cell,
    -35,
    -50,
    80,
    80,
  );
  if (!reduce && Math.floor(s.time * 4) % 2) {
    c.fillStyle = "#ff3045";
    c.fillRect([12, 16, 17][frame], [-40, -38, -38][frame], 2, 2);
  }
}

// Three frames per performer: wind-up, accent, held final pose.
export function chordPose(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  row: number,
  age: number,
  reduce: boolean,
  size = 76,
) {
  const frame = reduce || age >= 0.4 ? 2 : age < 0.18 ? 0 : 1;
  const lift = frame === 1 && row !== 0 ? 9 : 0;
  c.drawImage(
    sheet,
    frame * 96,
    row * 96,
    96,
    96,
    -size / 2,
    size * -0.68 - lift,
    size,
    size,
  );
}

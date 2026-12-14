import { tables } from "./tables";

const drum = tables[1];
const pickup = drum.x - 36;
const landing = drum.y - 14;
const serve = 464;
const gate = 664;
const route = [
  [0, 760, -34],
  [1.1, gate, -34],
  [1.8, gate, 22],
  [3, pickup, 78],
  [3.9, pickup, landing],
  [5.2, pickup, landing],
  [7.3, serve, 14],
  [8.9, serve, 14],
  [11, gate, 22],
  [11.7, gate, -34],
  [12.8, 760, -34],
];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
export function djTrip(time: number, reduce: boolean) {
  const t = (time - 7) % 48;
  if (reduce || t < 0 || t >= 12.8) return null;
  const i = route.findIndex(([end]) => end > t);
  const [start, x, y] = route[i - 1],
    [end, u, v] = route[i];
  const f = (t - start) / (end - start);
  const vault = i === 2 || i === 9;
  const rise = vault ? Math.sin(f * Math.PI) : 0;
  const reach =
    i === 5
      ? clamp(1 - Math.abs(t - 4.6) / 0.55)
      : i === 7
        ? clamp(1 - Math.abs(t - 8.1) / 0.65)
        : 0;
  return {
    x: Math.round(x + (u - x) * f),
    y: Math.round(y + (v - y) * f),
    behind: i === 1 || i === 10 || (i === 2 && f < 0.5) || (i === 9 && f > 0.5),
    jump: Math.round(24 * rise),
    reach,
    face: i === 2 || (i === 7 && reach <= 0.18) || u < x ? -1 : 1,

    frame: vault
      ? 4
      : i === 5
        ? reach > 0.18
          ? 5
          : 1
        : i === 7
          ? reach > 0.18
            ? 7
            : 6
          : Math.floor((Math.hypot(u - x, v - y) * f) / 12) % 4,
    carrying: t >= 4.6 && t < 8.1,
    served: t >= 8.1,
  };
}

type Pose = NonNullable<ReturnType<typeof djTrip>>;
const ink = "#24152c";
function bottle(c: CanvasRenderingContext2D, x: number, y: number) {
  c.fillStyle = ink;
  c.fillRect(x - 5, y - 16, 10, 16);
  c.fillRect(x - 3, y - 23, 6, 9);
  c.fillStyle = "#12705b";
  c.fillRect(x - 3, y - 15, 6, 13);
  c.fillRect(x - 1, y - 20, 2, 6);
  c.fillStyle = "#ffd47e";
  c.fillRect(x - 3, y - 11, 6, 6);
  c.fillRect(x - 2, y - 23, 4, 2);
  c.fillStyle = "#fcfff2";
  c.fillRect(x - 3, y - 14, 1, 7);
}

// Feet are the origin. Arms and shoes have separate poses for walking and serving.
export function drawDj(
  c: CanvasRenderingContext2D,
  atlas: HTMLImageElement,
  p: Pose,
) {
  const { x, y, reach, face, frame, jump } = p;
  c.save();
  if (p.behind) {
    c.beginPath();
    c.rect(0, -175, 860, 118);
    c.clip();
  } else {
    c.fillStyle = "#341c3944";
    c.beginPath();
    c.ellipse(x, y, 16, 4, 0, 0, 7);
    c.fill();
  }

  // Frames share the same foot line. Advance gait by distance, not by render FPS.
  const lift = frame === 4 ? jump : frame === 7 ? Math.round(reach * 4) : 0;
  c.translate(x, y - lift);
  c.scale(face, 1.06);
  const hand = [
    [19, -38],
    [15, -35],
    [19, -38],
    [13, -35],
    [22, -22],
    [28, -11],
    [-16, -30],
    [16, -62],
  ][frame];
  if (p.carrying) bottle(c, hand[0], hand[1] + 12);
  c.drawImage(
    atlas,
    (frame % 4) * 96,
    Math.floor(frame / 4) * 96,
    96,
    96,
    -45,
    -80,
    90,
    90,
  );
  c.restore();
}

export function onDrum(time: number, reduce: boolean) {
  return reduce || time < 7 || (time - 7) % 48 < 4.6 || (time - 7) % 48 >= 38;
}
export function drawService(
  c: CanvasRenderingContext2D,
  time: number,
  reduce: boolean,
) {
  if (onDrum(time, reduce)) return bottle(c, drum.x - 8, drum.y - 13);
  const t = (time - 7) % 48;
  if (t < 8.1 || t >= 38) return;
  c.save();
  c.globalAlpha = clamp(38 - t);
  bottle(c, serve + 16, -40);
  if (t < 8.55) {
    const k = (t - 8.1) / 0.45;
    for (const side of [-1, 1]) {
      c.fillStyle = "#fff7bf";
      c.fillRect(serve + 16 + side * (8 + 7 * k), -54 - 8 * k, 2, 5 - 4 * k);
    }
  }
  c.restore();
}

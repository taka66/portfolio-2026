import { clamp, W } from "./field";
import type { Shift } from "./game";

export type Patron = 0 | 1 | 2 | 3 | 4 | 5;
const men = [0, 1, 0, 2, 3, 0, 1, 2, 0, 3] as const;

export function addPatrons(s: Shift, kind: number, index: number) {
  const pair = index % 11 === 10 && s.guests.length < 159;
  s.add(kind);
  const first = s.guests[s.guests.length - 1];
  if (!pair) {
    first.patron = men[index % men.length];
    return 1;
  }
  s.add(kind);
  const friend = s.guests[s.guests.length - 1];
  first.patron = 4;
  friend.patron = 5;
  const center = clamp(first.x, 36, W - 36);
  first.x = center - 21;
  friend.x = center + 21;
  friend.y = first.y;
  friend.seed = first.seed;
  friend.skin = first.skin;
  for (const g of [first, friend]) {
    g.max = g.hp = Math.round(g.hp * 1.25);
    g.toastAt = s.time + 2.5;
  }
  return 2;
}

export function drawPatron(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  row: Patron,
  frame: number,
  x: number,
  y: number,
  face: number,
  size: number,
) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(face, 1);
  c.drawImage(
    img,
    320 + frame * 64,
    960 + row * 64,
    64,
    64,
    -size / 2,
    -size / 2,
    size,
    size,
  );
  c.restore();
}

export function drawDrinkers(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  hoodie: HTMLImageElement,
  t: number,
  reduce: boolean,
  fighting = false,
) {
  const sip = (offset: number) => !reduce && (t + offset) % 5 < 1.25;
  // The regular in black stays on the customer side of the counter.
  if (!fighting) c.drawImage(hoodie, sip(1) ? 96 : 0, 192, 96, 96, 14, -44, 72, 72);
  drawPatron(c, img, 0, sip(3) ? 3 : 2, 120, -6, -1, 56);
  drawPatron(c, img, 2, sip(0) ? 3 : 2, 405, -6, 1, 56);
  drawPatron(c, img, 3, sip(0.4) ? 3 : 2, 468, -6, -1, 56);
}

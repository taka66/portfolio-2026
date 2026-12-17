import type { Point } from "./game";

// Rounded footprints leave the corners of each seating group easy to turn.
export const karaokeEntrance = { x: 490, y: 90 };
export const seating = [
  { x: 330, y: 276, rx: 111, ry: 100 },
  { x: 725, y: 292, rx: 103, ry: 113 },
  { x: 355, y: 83, rx: 68, ry: 49 },
  { x: 626, y: 83, rx: 68, ry: 49 },
];

export function clearSeats(p: Point, body: number) {
  // Treat the kitchen as a wall, but leave the aisle below its end open.
  if (p.x < 78 + body && p.y < 418 + body) {
    if (78 - p.x < 418 - p.y) p.x = 78 + body;
    else p.y = 418 + body;
  }
  for (const seat of seating) {
    const x = p.x - seat.x,
      y = p.y - seat.y;
    const w = seat.rx + body,
      h = seat.ry + body;
    if (Math.abs(x) >= w || Math.abs(y) >= h) continue;
    const distance = Math.hypot(x / w, y / h);
    if (distance >= 1) continue;
    p.x = seat.x + (distance ? x / distance : w);
    p.y = seat.y + (distance ? y / distance : 0);
  }
}

// In seat-local coordinates the ellipse is a circle. Aim for its tangent
// then convert the heading back to world coordinates.
export function aroundSeats(
  p: Point,
  goal: Point,
  body: number,
  heading: number,
) {
  if (p.x < 80 + body && p.y < 420 + body && goal.x < 78 + body)
    return Math.PI / 2;
  if (p.y < 420 + body && p.x < 78 + body && goal.y < 418 + body) return 0;
  for (const seat of seating) {
    const w = seat.rx + body + 2,
      h = seat.ry + body + 2;
    if (Math.abs(seat.x - p.x) > w + 40 || Math.abs(seat.y - p.y) > h + 40)
      continue;
    const x = (seat.x - p.x) / w,
      y = (seat.y - p.y) / h;
    const vx = (goal.x - p.x) / w,
      vy = (goal.y - p.y) / h;
    const length = Math.hypot(vx, vy);
    const dot = x * vx + y * vy,
      cross = vx * y - vy * x;
    if (dot <= 0 || dot >= length * length || Math.abs(cross) >= length)
      continue;
    const angle =
      Math.atan2(y, x) -
      (cross >= 0 ? 1 : -1) * Math.asin(Math.min(1, 1 / Math.hypot(x, y)));
    return Math.atan2(h * Math.sin(angle), w * Math.cos(angle));
  }
  return heading;
}

import type { Point } from "./game";

// Rounded footprints leave the corners of each seating group easy to turn.
export const karaokeEntrance = { x: 490, y: 90 };
// Start within sight of the bartender even on portrait phones.
export const karaokeStart = { x: 154, y: 163 };
export const bar = { prep: 2, left: 34, right: 76, bottom: 437 };
export const stools = [73, 394, 234, 154, 314];
export const seating = [
  { x: 332, y: 277, rx: 70, ry: 68 },
  { x: 699, y: 286, rx: 64, ry: 78 },
  { x: 354, y: 100, rx: 44, ry: 31 },
  { x: 626, y: 106, rx: 80, ry: 68 },
  // Anchor each stool to the counter so nobody gets stuck in the gap.
  ...stools.map((y) => ({ x: bar.right, y, rx: 40, ry: 18 })),
];

export function clearSeats(p: Point, body: number) {
  // The window wall starts near (788, 13) and widens toward the foreground.
  // Only constrain the upper corner, leaving the aisle by the rack open.
  const wallX = 788 + 0.42 * Math.max(0, p.y - 13);
  p.x = Math.min(p.x, wallX - body);

  // Treat the kitchen as a wall, but leave the aisle below its end open.
  if (p.x < bar.right + body && p.y < bar.bottom + body) {
    if (bar.right - p.x < bar.bottom - p.y) p.x = bar.right + body;
    else p.y = bar.bottom + body;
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
  if (p.x < bar.right + 2 + body && p.y < bar.bottom + 2 + body && goal.x < bar.right + body)
    return Math.PI / 2;
  if (p.y < bar.bottom + 2 + body && p.x < bar.right + body && goal.y < bar.bottom + body) return 0;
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

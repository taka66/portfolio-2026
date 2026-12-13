export const water = 16,
  club = 17;
export function walkCell(skin: number, step: number) {
  const frame = Math.floor(step) & 3;
  if (skin === water || skin === club) return (skin - water + 1) * 4 + frame;
  if (!(frame & 1)) return -1;
  return skin < 8 ? 20 + skin - 4 : 12 + skin - 8;
}

// Local chest coordinates in each 175px frame, with the far shoulder occluded.
const chest = [
  [64, 72, 0, 1],
  [75, 74, 0.39, 0.88],
  [80, 78, 0.43, 0.65],
  [83, 79, 0.34, 0.77],
];
export function jersey(
  c: CanvasRenderingContext2D,
  pose: number,
  dir: number,
  size: number,
  bob: number,
  width: number,
) {
  const [x, y, angle, squash] = chest[pose];
  const unit = size / 175;
  c.translate(x * unit - width / 2, y * unit - size * 0.64 - bob);
  c.rotate(angle);
  c.scale(dir * squash * unit, unit);
  c.fillStyle = "#211835";
  for (const x of [-11, 1]) {
    c.fillRect(x + 1, -7, 8, 3);
    c.fillRect(x, -6, 3, 12);
    c.fillRect(x, -1, 9, 3);
    c.fillRect(x + 7, 0, 3, 6);
    c.fillRect(x + 1, 5, 8, 3);
  }
}

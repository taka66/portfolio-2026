// Row-major 32px cells in throws.webp. All positions are impact centres.
const cells = {
  bottle: 0,
  cascade: 1,
  jager: 2,
  shot: 3,
  mic: 4,
  ticket: 5,
  ice: 6,
  star: 7,
  lemon: 8,
};
export function projectile(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  type: keyof typeof cells,
  size = 32,
  x = 0,
  y = 0,
) {
  const i = cells[type];
  c.drawImage(
    sheet,
    (i % 5) * 32,
    Math.floor(i / 5) * 32,
    32,
    32,
    x - size / 2,
    y - size / 2,
    size,
    size,
  );
}

export function flyingCap(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  time: number,
  reduce: boolean,
  size = 56,
) {
  const frame = reduce ? 2 : (2 + Math.floor(time * 24)) % 12;
  c.drawImage(
    sheet,
    (frame % 4) * 48,
    Math.floor(frame / 4) * 36,
    48,
    36,
    -size / 2,
    -size * 0.375,
    size,
    size * 0.75,
  );
}

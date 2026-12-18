import type { Guest } from "./game";

export function drawLuckyGuest(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  g: Guest,
  tier: number,
  dir: number,
  step: number,
  size: number,
) {
  const frame = Math.floor(step) % 4;
  c.save();
  c.translate(Math.round(g.x), Math.round(g.y));
  c.scale(dir, 1);
  c.fillStyle = "#341c3955";
  c.beginPath();
  c.ellipse(0, size * 0.36, size * 0.3, 5, 0, 0, Math.PI * 2);
  c.fill();
  if (g.flash > 0) c.globalAlpha = 0.65;
  c.drawImage(
    sheet,
    frame * 96,
    tier * 96,
    96,
    96,
    -size / 2,
    Math.round(-size * 0.6),
    size,
    size,
  );
  c.restore();
}

export function drawPayout(
  c: CanvasRenderingContext2D,
  kind: "bills" | "champagne" | "coins",
  x: number,
  y: number,
  age: number,
  reduce: boolean,
) {
  const t = reduce ? 0.38 : age;
  const spray = kind === "champagne";
  const count = spray ? 48 : kind === "coins" ? 15 : 9;
  const box = (a: number, b: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(a, b, w, h);
  };
  for (let i = 0; i < count; i++) {
    // Champagne bubbles leave in a continuous jet behind the cork.
    const u = t - (spray ? i * 0.01 : (i % 4) * 0.035);
    if (u < 0) continue;
    const angle = i * 2.4;
    const side = Math.sin(angle);
    const spin = angle + u * 12;
    const dx = spray ? (i === 0 ? 88 : side * 110) * u : side * u * 84;
    const dy = spray
      ? u * (295 * u - (i === 0 ? 267 : 190 + 39 * Math.sin(i * 5)))
      : u * (155 * u - 137 - 36 * Math.cos(angle));
    c.save();
    c.translate(Math.round(x + dx), Math.round(y - 6 + dy));
    if (kind === "bills") {
      c.rotate(side + u * side * 3);
      const h = Math.round(2 + 3 * Math.abs(Math.sin(spin)));
      box(-9, -h, 18, 2 * h, "#392737");
      box(-8, 1 - h, 16, 2 * h - 2, "#fff1c8");
      box(-7, 2 - h, 14, 2 * h - 4, "#87ba88");
      box(-2, 1 - h, 4, 2 * h - 2, "#385747");
      box(-1, -1, 2, 2, "#efdea6");
    } else if (kind === "coins") {
      const w = Math.round(1 + 5 * Math.abs(Math.cos(spin)));
      box(-w, -4, 2 * w, 9, "#752e0d");
      box(1 - w, -6, 2 * w - 2, 12, "#ac4f0f");
      box(1 - w, -4, 2 * w - 2, 8, "#ffba19");
      if (w >= 4) box(2 - w, -3, 2 * w - 4, 6, "#ffdf35");
      box(1 - w, -4, Math.max(1, w - 1), 2, "#fffbd1");
    } else if (i === 0) {
      c.rotate(u * 10);
      box(-4, -6, 8, 12, "#633020");
      box(-3, -5, 6, 10, "#dc9245");
      box(-5, -6, 10, 4, "#ffd790");
    } else {
      const r = 1 + (i % 3);
      box(-r, -r, 2 * r + 1, 2 * r + 1, i % 2 ? "#f5b12b" : "#ffecac");
      box(-r, -r, r + 1, r + 1, "#ffffff");
    }
    c.restore();
  }
}

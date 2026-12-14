import type { Guest } from "./game";
import { equipment } from "./ledger";
import { tables } from "./tables";

// Keep each fitting on the wall, counter or an existing table, outside walkable space.
export function drawFixtures(
  c: CanvasRenderingContext2D,
  owned: number,
  time: number,
) {
  const ink = "#302138",
    light = "#fff8df",
    steel = "#a69aae",
    amber = "#ffc05b";
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  if (owned & equipment.ice) {
    box(20, -49, 47, 45, ink);
    box(22, -47, 43, 40, steel);
    box(22, -47, 41, 6, light);
    box(24, -39, 39, 17, ink);
    box(26, -37, 35, 13, "#39729a");
    for (let i = 0; i < 4; i++) {
      const x = 27 + i * 8,
        y = -31 - (i % 2) * 3;
      box(x, y, 7, 7, "#7addff");
      box(x, y, 6, 2, light);
      box(x, y, 2, 5, light);
    }
    for (let i = 0; i < 3; i++) box(27, -19 + i * 4, 20, 2, ink);
    box(54, -18, 6, 5, "#6fffc4");
  }
  if (owned & equipment.beer) {
    c.save();
    c.translate(64, 0);
    box(124, -51, 44, 6, ink);
    box(126, -50, 40, 2, steel);
    box(132, -89, 13, 38, ink);
    box(134, -87, 9, 36, amber);
    box(136, -85, 3, 32, light);
    box(135, -82, 24, 10, ink);
    box(137, -80, 20, 5, amber);
    box(152, -77, 6, 12, ink);
    box(153, -75, 3, 8, steel);
    box(151, -95, 7, 15, ink);
    box(152, -94, 5, 9, "#ff5567");
    box(149, -64, 13, 14, ink);
    box(151, -62, 9, 10, amber);
    box(151, -63, 9, 4, light);
    box(152, -58, 2, 5, light);
    c.restore();
  }
  if (owned & equipment.speakers) {
    for (const x of [657, 821]) {
      box(x, -56, 32, 51, ink);
      box(x + 2, -54, 28, 46, "#58435b");
      for (const [y, r] of [
        [-43, 7],
        [-22, 12],
      ]) {
        for (let j = -r; j <= r; j++) {
          const w = Math.round(Math.sqrt(r * r - j * j));
          box(x + 16 - w, y + j, 2 * w, 1, ink);
        }
        box(x + 12, y - 4, 8, 8, Math.sin(time * 15) > 0 ? "#60ffdf" : steel);
        box(x + 13, y - 3, 5, 2, light);
      }
      box(x + 4, -53, 24, 2, steel);
    }
  }
  if (owned & equipment.camera) {
    c.save();
    c.translate(48, 0);
    box(8, -145, 6, 19, ink);
    box(4, -135, 29, 15, ink);
    box(5, -134, 25, 9, steel);
    box(6, -134, 24, 3, light);
    box(27, -132, 9, 11, ink);
    box(30, -130, 4, 6, "#89ffff");
    box(9, -124, 4, 3, "#ff405d");
    c.restore();
  }
  if (owned & equipment.vip) {
    const { x, y } = tables[1];
    box(x - 19, y - 10, 38, 17, ink);
    box(x - 17, y - 8, 34, 13, "#91204f");
    box(x - 17, y + 4, 34, 2, amber);
    // 3×5 lettering
    const letters = ["101101101101010", "111010010010111", "111101111100100"];
    letters.forEach((bits, i) => {
      for (let j = 0; j < 15; j++)
        if (bits[j] === "1")
          box(
            x - 11 + i * 8 + (j % 3) * 2,
            y - 7 + Math.floor(j / 3) * 2,
            2,
            2,
            amber,
          );
    });
  }
}

// Limit the HUD to the closest threat on each edge.
export function warnings(
  guests: Guest[],
  left: number,
  top: number,
  w: number,
  h: number,
) {
  const nearest: (Guest | undefined)[] = [];
  const distance: number[] = [];
  for (const g of guests) {
    if (
      g.hp <= 0 ||
      g.dazed > 0 ||
      !(g.vip || g.kind === 4 || g.kind === 1 || g.role === 0 || g.rush)
    )
      continue;
    const x = g.x - left,
      y = g.y - top;
    const dx = Math.max(-x, x - w, 0),
      dy = Math.max(-y, y - h, 0);
    if (!dx && !dy) continue;
    const side = dx > dy ? (x < 0 ? 0 : 1) : y < 0 ? 2 : 3;
    const d = dx * dx + dy * dy;
    if (d > 280 ** 2 || d >= (distance[side] ?? Infinity)) continue;
    nearest[side] = g;
    distance[side] = d;
  }
  return nearest;
}

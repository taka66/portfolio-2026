import type { Guest } from "./game";
import { equipment } from "./ledger";
import { tables } from "./tables";

// Each 72px cell is bottom-centred and follows the saved fitting order.
export function drawFixtures(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  owned: number,
  time: number,
) {
  const place = (index: number, x: number, base: number) => {
    if (!(owned & (1 << index))) return;
    c.drawImage(sheet, (index % 3) * 72, Math.floor(index / 3) * 72, 72, 72,
      x - 36, base - 72, 72, 72);
  };
  place(0, 130, -42); // Bottle rack
  place(1, -34, -38); // Cooler
  place(2, 905, -6); // Subwoofer
  place(3, 312, -3); // Order rail
  place(4, 43, -6); // Ice maker
  place(5, 211, -39); // Beer tap
  for (const x of [670, 849]) {
    place(6, x, -35);
    if ((owned & equipment.speakers) && Math.sin(time * 15) > 0) {
      c.fillStyle = "#aafff7";
      c.fillRect(x + 7, -43, 2, 2);
    }
  }
  place(7, 451, -135); // Security camera
  place(8, tables[1].x, tables[1].y - 10); // VIP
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

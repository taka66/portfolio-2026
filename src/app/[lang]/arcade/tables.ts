import type { Point } from "./game";

// World coordinates are body centres. The bottom rim sits below the collision centre.
export const tables = [
  { x: 218, y: 145 },
  { x: 618, y: 133 },
  { x: 345, y: 375 },
  { x: 696, y: 405 },
  { x: 92, y: 351 },
];
const standing = tables.filter((_, i) => i !== 2);
export const radius = 22;
export function clearTables(p: Point, body: number, fallen = false) {
  const min = radius + body;
  for (const table of fallen ? standing : tables) {
    const x = p.x - table.x,
      y = p.y - table.y;
    if (Math.abs(x) >= min || Math.abs(y) >= min || x * x + y * y >= min * min)
      continue;
    const d = Math.hypot(x, y);
    p.x = table.x + (d ? x / d : 1) * min;
    p.y = table.y + (d ? y / d : 0) * min;
  }
}

// Steer towards a tangent when the direct approach crosses a table.
export function approach(
  p: Point,
  target: Point,
  body: number,
  heading: number,
  fallen = false,
) {
  const r = radius + body + 2;
  for (const table of fallen ? standing : tables) {
    const x = table.x - p.x,
      y = table.y - p.y;
    if (Math.abs(x) > r + 38 || Math.abs(y) > r + 38) continue;
    const vx = target.x - p.x,
      vy = target.y - p.y,
      d = Math.hypot(vx, vy) || 1;
    const along = (vx * x + vy * y) / d,
      side = (vx * y - vy * x) / d;
    if (along <= 0 || along >= d || Math.abs(side) >= r) continue;
    return (
      Math.atan2(y, x) -
      (side >= 0 ? 1 : -1) * Math.asin(Math.min(1, r / Math.hypot(x, y)))
    );
  }
  return heading;
}

let cached: HTMLCanvasElement | undefined;
export function barRoom(img: HTMLImageElement) {
  if (cached) return cached;
  const tile = document.createElement("canvas");
  tile.width = 1160;
  tile.height = 796;
  const c = tile.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  // Repeat the empty centre and smaller perimeter furniture independently of the bar.
  for (const y of [173, 470]) {
    for (const x of [112, 580])
      c.drawImage(img, 112, 128, 476, 350, x, y, 468, 297);
    c.drawImage(img, 0, 128, 112, 350, 0, y, 112, 297);
    c.drawImage(img, 656, 128, 112, 350, 1048, y, 112, 297);
  }
  c.drawImage(img, 0, 482, 768, 30, 0, 766, 1160, 30);
  // Continue the worktop through the side bays, keeping the decks at x=755.
  c.drawImage(img, 0, 0, 67, 126, 0, 27, 78, 146);
  c.drawImage(img, 132, 0, 195, 126, 78, 27, 227, 146);
  c.drawImage(img, 67, 0, 675, 126, 305, 27, 783, 146);
  c.drawImage(img, 712, 0, 56, 126, 1088, 27, 72, 146);
  c.fillStyle = "#25182b";
  c.fillRect(0, 0, 1160, 27);
  c.fillStyle = "#624154";
  c.fillRect(0, 23, 1160, 3);
  cached = tile;
  return tile;
}
// Restore only the foreground silhouettes from the same pixel-aligned room tile.
export function drawCounterDrinks(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
) {
  const tile = barRoom(img);
  function strip(x: number, y: number, w: number, h: number) {
    c.drawImage(tile, x + 150, y + 173, w, h, x, y, w, h);
  }
  // Pint rim, glass, tumbler and the bottle lying on the worktop.
  strip(509, -66, 12, 2);
  strip(507, -64, 16, 19);
  strip(526, -50, 11, 5);
  strip(544, -63, 9, 2);
  strip(542, -61, 19, 2);
  strip(540, -59, 26, 3);
  strip(540, -56, 35, 10);
}
export function drawTables(c: CanvasRenderingContext2D, fallen = false) {
  for (const [index, t] of tables.entries()) {
    c.save();
    if (fallen && index === 2) {
      c.fillStyle = "#79184577";
      c.beginPath();
      c.ellipse(t.x, t.y, 46, 22, -0.2, 0, 7);
      c.fill();
      c.fillStyle = "#f6a896";
      c.fillRect(t.x - 19, t.y - 6, 16, 2);
      c.fillRect(t.x + 6, t.y - 10, 7, 2);
      c.restore();
      continue;
    }
    c.translate(t.x, t.y);
    const box = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
    const oval = (y: number, w: number, h: number, col: string) => {
      for (let j = -h; j <= h; j++) {
        const half = Math.round(w * Math.sqrt(1 - (j / (h + 0.5)) ** 2));
        box(-half, y + j, half * 2, 1, col);
      }
    };
    const ink = "#35233d";
    oval(18, 26, 7, "#3b1e4059");
    box(-22, -12, 44, 28, ink);
    oval(15, 22, 7, ink);
    oval(14, 20, 6, "#b18d99");
    box(-20, -12, 40, 27, "#dfc6bd");
    box(-16, -9, 23, 24, "#fff0da");
    box(-13, -9, 5, 24, "#fffef0");
    box(14, -11, 6, 26, "#b18d99");
    for (const y of [-3, 7, 15]) {
      for (let x = -21; x < 21; x++) {
        const k = y + Math.round(5 * (1 - (x / 21) ** 2));
        box(x, k, 1, 2, ink);
        box(x, k - 1, 1, 1, "#ffefd9");
      }
    }
    oval(-13, 23, 9, ink);
    oval(-13, 21, 7, "#fffbe2");
    oval(-13, 18, 5, "#d4aaa0");
    oval(-12, 17, 4, "#ffe4c8");
    const glass = index % 2 ? 6 : -9;
    box(glass, -21, 7, 10, ink);
    box(glass + 1, -20, 5, 7, "#fffceb");
    box(glass + 1, -18, 5, 5, "#fa9233");
    box(glass + 2, -19, 1, 5, "#fff");
    box(-glass - 3, -13, 8, 3, "#9d6068");
    box(-glass - 2, -14, 6, 3, "#f4b44c");
    if (index % 2 && index !== 1) {
      box(-8, -23, 5, 8, ink);
      box(-7, -27, 3, 6, ink);
      box(-7, -22, 3, 6, "#207267");
      box(-7, -20, 3, 3, "#ffdb8c");
    }
    c.restore();
  }
}

export type Point = { x: number; y: number };
type Wall = Point & { w: number; h: number };
export const maps = [
  ["月夜の広場", "Moonlit plaza"],
  ["氷の回廊", "Ice arcade"],
  ["もみの木峠", "Fir pass"],
  ["オーロラ湖", "Aurora Lake"],
  ["雪見温泉", "Snowfall Springs"],
  ["星くず急行", "Starlight Express"],
  ["だるま神社", "Daruma Shrine"],
] as const;
export const features = [
  ["空からプレゼントが届く", "Watch for falling gifts"],
  ["滑る氷に穴が開く", "Slippery ice cracks open"],
  ["横風と落雪に注意", "Crosswinds and falling snow"],
  ["山なり球が浮き、光の輪でワープ", "High lobs and warp gates"],
  [
    "雪棚で高速補充。湯船で雪玉と★回復",
    "Fast refill. Baths restore snow and ★",
  ],
  ["線路で加速。警報が鳴ったら離れて！", "Fast tracks. Watch for trains!"],
  [
    "ダッシュの回復が速い。おみくじで強化",
    "Fast dash recovery and lucky charms",
  ],
] as const;
export const bounds = { left: -6, right: 406, top: 64, bottom: 230 };
export const wind = (map: number, time: number) =>
  theme(map) === 2 ? Math.sin((time * Math.PI) / 5) * 36 : 0;
function mirror(...pieces: number[][]): Wall[] {
  return pieces.flatMap(([x, y, w, h]) => [
    { x, y, w, h },
    { x: 400 - x - w, y: 294 - y - h, w, h },
  ]);
}
const layouts = [
  mirror([84, 114, 17, 60], [146, 94, 47, 15], [151, 174, 23, 18]),
  mirror([75, 94, 60, 15], [91, 153, 18, 44], [181, 125, 15, 40]),
  mirror(
    [66, 113, 19, 47],
    [132, 151, 43, 16],
    [170, 91, 18, 31],
    [253, 93, 15, 26],
  ),
  mirror([78, 103, 19, 49], [133, 178, 48, 15], [180, 99, 26, 20]),
  mirror([70, 154, 45, 16], [115, 92, 17, 43], [159, 132, 22, 30]),
  mirror([74, 96, 36, 19], [135, 171, 46, 15], [183, 91, 15, 30]),
  mirror([79, 120, 18, 48], [134, 92, 51, 16], [145, 177, 23, 24]),
];
// Stable layout ids let both peers reconstruct the exact same banks.
export const fields = [...layouts];
export const theme = (map: number) => map % maps.length;
for (let variant = 1; variant <= 8; variant++) {
  for (const layout of layouts) {
    const pieces = layout
      .filter((_, i) => i % 2 === 0)
      .map(({ x, y, w, h }, i) => {
        const flip = (variant & 1) !== 0;
        const shift = ((variant >> 1) + i) % 4;
        return [
          x + [-8, 6, -4, 8][shift],
          (flip ? 294 - y - h : y) + [4, -5, 5, -4][shift],
          w,
          h,
        ];
      });
    fields.push(mirror(...pieces));
  }
}
export function shuffleBanks(map: number) {
  const n = fields.length / maps.length;
  return (
    (map + maps.length * (1 + Math.floor(Math.random() * (n - 1)))) %
    fields.length
  );
}
// Segment/rectangle clipping. Cover and visibility use the same wall footprint.
function entryTime(a: Point, b: Point, w: Wall, pad = 0) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  let lo = 0,
    hi = 1;
  if (dx === 0) {
    if (a.x < w.x - pad || a.x > w.x + w.w + pad) return Infinity;
  } else {
    const l = (w.x - pad - a.x) / dx,
      r = (w.x + w.w + pad - a.x) / dx;
    lo = Math.max(lo, Math.min(l, r));
    hi = Math.min(hi, Math.max(l, r));
  }
  if (dy === 0) {
    if (a.y < w.y - pad || a.y > w.y + w.h + pad) return Infinity;
  } else {
    const l = (w.y - pad - a.y) / dy,
      r = (w.y + w.h + pad - a.y) / dy;
    lo = Math.max(lo, Math.min(l, r));
    hi = Math.min(hi, Math.max(l, r));
  }
  return lo <= hi ? lo : Infinity;
}
export type Arena = number | { map: number; hp: number[] };
export function walls(map: Arena) {
  return typeof map === "number"
    ? fields[map]
    : fields[map.map].filter((_, i) => map.hp[i] > 0);
}
export function firstImpact(map: Arena, a: Point, b: Point, pad: number) {
  const id = typeof map === "number" ? map : map.map;
  let index = -1,
    time = Infinity;
  for (const [i, wall] of fields[id].entries()) {
    if (typeof map !== "number" && !map.hp[i]) continue;
    const t = entryTime(a, b, wall, pad);
    if (t < time) {
      time = t;
      index = i;
    }
  }
  return { index, time };
}
export function blocked(map: Arena, a: Point, b: Point, pad = 0) {
  const id = typeof map === "number" ? map : map.map;
  return fields[id].some(
    (w, i) =>
      (typeof map === "number" || map.hp[i] > 0) &&
      entryTime(a, b, w, pad) <= 1,
  );
}
export function shelter(map: Arena, a: Point, b: Point) {
  return walls(map).some(
    (w) =>
      Math.hypot(
        Math.max(w.x - a.x, 0, a.x - w.x - w.w),
        Math.max(w.y - a.y, 0, a.y - w.y - w.h),
      ) <= 25 && entryTime(a, b, w) <= 1,
  );
}
export function walkable(map: Arena, p: Point) {
  return (
    p.x >= bounds.left &&
    p.x <= bounds.right &&
    p.y >= bounds.top &&
    p.y <= bounds.bottom &&
    !blocked(map, p, p, 9)
  );
}

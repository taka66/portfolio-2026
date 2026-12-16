import { prizeTitle } from "./reelTitles";
// One spin per silver ball. Hit thresholds remain the sole source of wins.
export class Reels {
  start = -Infinity;
  stop = Infinity;
  wins = 0;
  near = false;
  reachAt = Infinity;
  private serial = 0;

  spin(t: number, oneShort: boolean) {
    this.start = t;
    this.stop = Infinity;
    this.wins = 0;
    this.near = oneShort;
    this.reachAt = oneShort ? t + 0.38 : Infinity;
    this.serial++;
  }
  hit(t: number, remaining: number) {
    if (remaining <= 1 && !this.near) {
      this.near = true;
      this.reachAt = Math.max(this.start + 0.38, t);
    }
    if (remaining > 0) return;
    this.wins++;
    if (this.wins > 1) return;
    this.stop = Math.max(this.start + 0.83, t + 0.14);
  }
  finish(t: number) {
    if (!this.wins)
      this.stop = Math.max(this.start + (this.near ? 0.88 : 0.65), t + 0.1);
  }
  view(t: number) {
    if (!Number.isFinite(this.start) || t < this.start || t >= this.stop + 0.82)
      return;
    const age = t - this.start;
    const done = t >= this.stop;
    const reach = this.near && age >= 0.38 && !done;
    const centers = [3, 5, 1, 8, 4, 6, 9, 2];
    const middle = centers[this.serial % centers.length];
    const digits = [
      7,
      this.wins ? 7 : this.near ? 8 : middle,
      this.near ? 7 : (middle % 6) + 1,
    ];
    const rolling = [
      age < 0.19,
      !done,
      age < 0.38 || (!this.near && !Number.isFinite(this.stop)),
    ];
    return { age, done, reach, digits, rolling, wins: this.wins };
  }
}

// Nine-row masks, expanded into slanted, enamelled number sprites once.
const masks = [
  [62, 99, 99, 99, 99, 99, 99, 99, 62],
  [12, 28, 60, 12, 12, 12, 12, 12, 63],
  [62, 99, 3, 3, 14, 56, 96, 99, 127],
  [62, 99, 3, 6, 30, 3, 3, 99, 62],
  [6, 14, 30, 54, 102, 102, 127, 6, 15],
  [127, 96, 96, 126, 3, 3, 3, 99, 62],
  [30, 48, 96, 126, 99, 99, 99, 99, 62],
  [127, 127, 103, 14, 28, 28, 56, 56, 60],
  [62, 99, 99, 99, 62, 99, 99, 99, 62],
  [62, 99, 99, 99, 63, 3, 3, 6, 60],
];

type Span = [number, number, number, string];
function emblem(rows: number[], n: number) {
  const red = n === 7;
  const enamel = red
    ? ["#ff9c54", "#ff4427", "#ff102a", "#b20025", "#ed002b", "#ff5830"]
    : n % 2
      ? ["#ffc1fa", "#ff66d4", "#ed2697", "#850353", "#cb1786", "#ff64cf"]
      : ["#bafcff", "#42e3ff", "#1789fe", "#102694", "#1356d8", "#5ce5ff"];
  const inside = (x: number, y: number) => {
    const col = Math.floor((x - Math.floor((17 - y) / 5)) / 2);
    return col >= 0 && col < 7 && !!(rows[y >> 1] & (64 >> col));
  };
  const paint = (x: number, y: number) => {
    if (inside(x, y)) {
      if (!inside(x, y - 1)) return red ? "#fff5ba" : "#ffffff";
      if (!inside(x + 1, y) || !inside(x, y + 1))
        return red ? "#86001a" : "#200d5e";
      return enamel[Math.floor(y / 3)];
    }
    for (let d = 1; d <= 3; d++) {
      for (let j = -d; j <= d; j++) {
        if (
          inside(x + j, y - d) ||
          inside(x + j, y + d) ||
          inside(x - d, y + j) ||
          inside(x + d, y + j)
        ) {
          if (d === 1) return "#34112a";
          if (d === 2) return (y + 2) % 8 < 4 ? "#fffaad" : "#ffad19";
          return "#6f2713";
        }
      }
    }
  };
  const spans: Span[] = [];
  for (let y = -3; y < 21; y++) {
    let start = -3,
      last = paint(start, y);
    for (let x = -2; x <= 20; x++) {
      const color = paint(x, y);
      if (color === last) continue;
      if (last) spans.push([start, y, x - start, last]);
      start = x;
      last = color;
    }
  }
  return spans;
}
const emblems = masks.map(emblem);
const gold = "#ffbc3c",
  white = "#fff8c7",
  ink = "#100923";
const rainbow = [
  "#ff364e",
  "#ff9131",
  "#fff448",
  "#63ffbe",
  "#40caff",
  "#cc6bff",
];

export function drawReels(
  c: CanvasRenderingContext2D,
  reels: Reels,
  t: number,
  vw: number,
  vh: number,
  boss: boolean,
  reduce: boolean,
  en: boolean,
  text: (
    msg: string,
    x: number,
    y: number,
    color: string,
    size: number,
  ) => void,
) {
  const v = reels.view(t);
  if (!v) return;
  const small = vh < 380 || vw < 300;
  const cell = small ? 26 : 32,
    width = cell * 3 + 30;
  const left = Math.round((vw - width) / 2),
    top = boss ? 74 : 43;
  const mid = width / 2,
    cy = 10 + cell / 2,
    base = cell + 10;
  const win = v.done && v.wins > 0;
  const tick = reduce ? 0 : Math.floor(v.age * 12);
  const accent = win
    ? "#ffec55"
    : v.reach
      ? "#ff4265"
      : v.done
        ? "#a3a4c6"
        : "#4af6ff";
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(left + x, top + y, w, h);
  };
  const star = (x: number, y: number, r: number) => {
    box(x - r, y, 2 * r + 1, 1, white);
    box(x, y - r, 1, 2 * r + 1, white);
    box(x - 1, y - 1, 3, 3, "#ffffff");
  };
  c.save();
  // Stepped brass bezel and illuminated top rail.
  for (const [i, color] of [
    ink,
    "#9e511b",
    white,
    gold,
    "#713022",
    ink,
  ].entries()) {
    box(7 + i, i, width - 14 - 2 * i, base + 10 - 2 * i, color);
    box(i, 7 + i, width - 2 * i, base - 4 - 2 * i, color);
  }
  for (let j = -8; j <= 8; j++) {
    const x = mid + j * (small ? 5 : 6);
    const lit = reduce || (tick + 18 - Math.abs(j)) % 4 < 2;
    box(x - 2, 4, 5, 5, "#702041");
    box(
      x - 1,
      5,
      3,
      3,
      win ? rainbow[(tick + j + 12) % 6] : lit ? accent : "#572346",
    );
    if (lit) box(x - 1, 5, 2, 1, white);
  }
  for (const dir of [-1, 1]) {
    const edge = mid + dir * (mid - 7);
    for (let dy = -9; dy <= 9; dy++) {
      const len = 10 - Math.abs(dy);
      box(edge - (dir === 1 ? len : 0), cy + dy, len, 1, dy < 0 ? white : gold);
      if (len > 3)
        box(edge - (dir === 1 ? len - 2 : 1), cy + dy, len - 3, 1, "#e81242");
    }
    for (const y of [cy - 12, cy + 12]) {
      box(edge - 2, y - 3, 5, 7, "#590e3e");
      box(edge - 3, y - 2, 7, 5, "#a70230");
      box(edge - 2, y - 2, 5, 3, win ? gold : "#ff3c50");
      box(edge - 1, y - 2, 2, 2, white);
    }
  }

  for (let i = 0; i < 3; i++) {
    const x = 15 + i * cell,
      cx = x + cell / 2;
    const hot = win || (v.reach && i !== 1);
    box(x, 9, cell, cell + 2, hot ? gold : "#675895");
    box(x + 1, 10, cell - 2, cell, hot ? "#600629" : "#141340");
    for (let j = 0; j < 5; j++) {
      const h = cell - 6 - j * 4;
      box(
        x + 2,
        cy - h / 2,
        cell - 4,
        h,
        hot
          ? ["#910934", "#b70f29", "#dd3421", "#fe7921", "#ffbf45"][j]
          : ["#211858", "#36237c", "#3e37a1", "#3758b9", "#3588ce"][j],
      );
    }
    const draw = (n: number, offset: number) => {
      for (const [dx, dy, w, color] of emblems[n]) {
        const y = cy - 9 + offset + dy;
        if (y >= 10 && y < base) box(cx - 8 + dx, y, w, 1, color);
      }
    };
    if (v.rolling[i] && reduce) {
      box(cx - 6, cy - 1, 12, 3, white);
    } else if (v.rolling[i]) {
      // Ease the last turn into the exact stopping symbol.
      const remaining =
        i === 0
          ? 0.19 - v.age
          : i === 2 && reels.near
            ? 0.38 - v.age
            : reels.stop - t;
      const slow = v.reach && i === 1;
      const steps = slow ? 5 : 13 + i;
      const travel = v.age * steps + 3 * i + (slow ? 0.38 * (14 - steps) : 0);
      const brake = slow ? 0.32 : 0.13;
      if (remaining < brake) {
        // Continue from the current fractional rotation, then coast to rest.
        const initial = travel - (brake - remaining) * steps;
        const end = Math.floor(initial) + 2;
        const position = end - (end - initial) * (remaining / brake) ** 2;
        const offset = Math.floor((position - Math.floor(position)) * cell);
        const last = v.digits[i];
        const before = (last + 9) % 10;
        if (position < end - 1) {
          draw((Math.floor(initial) + 10) % 10, offset);
          draw(before, offset - cell);
        } else {
          draw(before, offset);
          draw(last, offset - cell);
        }
      } else {
        const n = Math.floor(travel),
          offset = Math.floor((travel - n) * cell);
        draw(n % 10, offset);
        draw((n + 1) % 10, offset - cell);
      }
    } else {
      const since = i === 1 ? t - reels.stop : v.age - (i === 0 ? 0.19 : 0.38);
      draw(v.digits[i], reduce || since > 0.1 ? 0 : since < 0.05 ? 2 : -1);
      if (hot && (tick + i * 3) % 6 < 2) star(cx + 7, cy - 8, 3);
    }
  }
  if (win || v.reach) {
    prizeTitle(
      box,
      mid,
      base,
      win,
      en,
      reduce,
      Math.max(0, t - (win ? reels.stop : reels.reachAt)),
      rainbow,
    );
    if (win && v.wins > 1) {
      box(width - 18, base + 18, 22, 13, ink);
      text("×" + v.wins, left + width - 7, top + base + 29, white, 10);
    }
    c.restore();
    return { bottom: top + base + 35, right: left + width + 17 };
  }
  // Prize plaque, with chromed ball studs.
  for (const [j, color] of [ink, gold, "#802426", "#241039"].entries()) {
    const inset = 11 + j * 2;
    box(inset, base + 1 + j, width - 2 * inset, 20 - j * 2, color);
  }
  for (const dir of [-1, 1]) {
    const x = mid + dir * (mid - 20);
    box(x - 3, base + 7, 7, 9, "#291948");
    box(x - 4, base + 8, 9, 7, "#697097");
    box(x - 3, base + 8, 7, 4, "#c0e3ff");
    box(x - 2, base + 8, 3, 2, "#ffffff");
    box(x - 2, base + 13, 5, 1, "#95caff");
  }
  const label = v.done ? (en ? "MISS" : "ハズレ") : en ? "SPIN" : "回転中";
  text(label, left + mid, top + base + 15, accent, small ? 10 : 12);
  c.restore();
  return { bottom: top + base + 21, right: left + width };
}

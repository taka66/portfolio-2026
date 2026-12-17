// Custom sign lettering. Each mask is a row of the face before extrusion.
const kana = {
  リ: [0x0c6, 0xc6, 0xc6, 0xc6, 0xc6, 6, 12, 24, 112],
  ー: [0, 0, 0, 0x1ff, 0x1ff, 0, 0, 0, 0],
  チ: [0x01e, 0x1f8, 0x18, 0x1ff, 0x1ff, 0x18, 0x30, 0x60, 0xc0],
  "！": [6, 6, 6, 6, 6, 0, 0, 6, 6],
  大: [0x18, 0x18, 0x1ff, 0x1ff, 0x3c, 0x3c, 0x66, 0xc3, 0x181],
  当: [0x199, 0xdb, 0x18, 0x1ff, 3, 0xff, 3, 3, 0x1ff],
  た: [0x60, 0x1f8, 0x60, 0x6f, 0x60, 0xcc, 0xcc, 0xcf, 0x180],
  り: [0x86, 0xc6, 0xc6, 0xe6, 0xc6, 6, 12, 24, 112],
};
const latin = {
  R: [30, 17, 17, 30, 20, 18, 17],
  E: [31, 16, 16, 30, 16, 16, 31],
  A: [14, 17, 17, 31, 17, 17, 17],
  C: [15, 16, 16, 16, 16, 16, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  "!": [2, 2, 2, 2, 2, 0, 2],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  P: [30, 17, 17, 30, 16, 16, 16],
  O: [14, 17, 17, 17, 17, 17, 14],
  T: [31, 4, 4, 4, 4, 4, 4],
};
type Box = (x: number, y: number, w: number, h: number, color: string) => void;
type Stripe = [number, number, number, string];
function makeSign(
  font: Record<string, number[]>,
  word: string,
  bits: number,
  win: boolean,
  spacing = 3,
) {
  const pixels = new Set<number>();
  let width = 0;
  for (const letter of word) {
    const rows = font[letter];
    const size = letter === "！" || letter === "!" ? 3 : bits;
    rows.forEach((row, y) => {
      for (let x = 0; x < size; x++) {
        if (!(row & (1 << (size - x - 1)))) continue;
        const pos = width + 2 * x + Math.floor((rows.length - y) / 2) + 512 * y;
        for (const d of [0, 1, 256, 257]) pixels.add(pos + d);
      }
    });
    width += 2 * size + spacing;
  }
  const face = win
    ? ["#fffce8", "#ffeb64", "#ffaf0c", "#ff7000", "#ffe629", "#fff9a1"]
    : ["#fffde3", "#fffcd5", "#ffd84b", "#ff771a", "#ff290e", "#fff446"];
  const height = font[word[0]].length * 2;
  const spans: Stripe[] = [];
  for (let y = -3; y < height + 6; y++) {
    let start = -4,
      last = "";
    for (let x = -4; x < width + 9; x++) {
      const pos = x + y * 256;
      let color = "";
      if (pixels.has(pos)) {
        color = !pixels.has(pos - 256)
          ? "#ffffff"
          : !pixels.has(pos + 256)
            ? "#e74702"
            : face[Math.floor((y * 6) / height)];
      } else {
        for (let d = 1; d <= 3; d++) {
          if (
            [1, -1, 256, -256, 255, 257, -255, -257].some((k) =>
              pixels.has(pos + d * k),
            )
          ) {
            color = d === 1 ? "#7d0015" : d === 2 ? "#ff1933" : "#370024";
            break;
          }
        }
        if (!color && (pixels.has(pos - 1025) || pixels.has(pos - 1281)))
          color = "#420733";
      }
      if (color !== last || x % 14 === 0) {
        if (last) spans.push([start, y, x - start, last]);
        start = x;
        last = color;
      }
    }
  }
  return { width, height, spans };
}

const titles = [
  makeSign(kana, "リーチ！", 9, false),
  makeSign(kana, "大当たり", 9, true),
  makeSign(latin, "REACH!", 5, false),
  makeSign(latin, "JACKPOT", 5, true),
];

export function prizeTitle(
  box: Box,
  mid: number,
  base: number,
  win: boolean,
  en: boolean,
  reduce: boolean,
  age: number,
  rainbow: string[],
) {
  const { width, height, spans } = titles[Number(en) * 2 + Number(win)];
  const step = reduce ? 0 : Math.floor(age * 18);
  const impact = reduce ? 0 : Math.max(0, 1 - age / 0.16);
  const scale = win ? 1.05 + 0.26 * impact : 1;
  const cx = mid - Math.round(win ? 0 : impact ** 2 * 26);
  const cy = base + 14 + Math.round(impact * 5);
  // Symmetric speed lines and a travelling electric zigzag.
  for (const dir of [-1, 1]) {
    for (let y = -12; y <= 12; y++) {
      const length = mid + 2 - Math.abs(y) + ((y + 12) % 4 === 0 ? 7 : 0);
      const start = dir < 0 ? mid - length : mid;
      box(start, cy + y, length, 1, win ? "#8d0326" : "#600238");
      if (y % 3 === 0)
        box(start, cy + y, length, 1, win ? "#ff4426" : "#d30d49");
    }
    for (let j = 0; j < 6; j++) {
      const reach = mid - 9 + ((step + 3 * j) % 7);
      for (let k = 0; k < 8; k++) {
        const x = mid + dir * (reach + k * 2);
        const y = cy + Math.round((j - 2.5) * (3 + k * 0.5));
        box(
          x - 1,
          y,
          3,
          win ? 3 : 1,
          win ? rainbow[(step + j) % 6] : "#fc3057",
        );
      }
    }
    if (!win) {
      const shift = (step % 3) - 1;
      for (const glow of [true, false]) {
        for (let k = 0; k < 32; k++) {
          const offset = k < 13 ? 11 - k : k < 17 ? 2 * (k - 13) - 2 : 21 - k;
          const x = mid + dir * (mid + offset + shift);
          const y = cy - 16 + k;
          box(
            x - (glow ? 3 : 1),
            y,
            glow ? 7 : 3,
            1,
            glow ? "#ff3915" : "#fff8a4",
          );
        }
      }
    }
  }
  const project = (x: number) => Math.round((x - width / 2) * scale);
  const shine = ((step * 8) % (width + 32)) - 16;
  for (const [x, y, w, color] of spans) {
    const dx = project(x);
    const dy = Math.round((y - height / 2) * scale) - Math.floor(x / 14) + 3;
    const h =
      Math.round((y + 1 - height / 2) * scale) -
      Math.round((y - height / 2) * scale);
    const glint =
      !reduce && Math.abs(x + y / 2 - shine) < 3 && color.startsWith("#ff");
    box(cx + dx, cy + dy, project(x + w) - dx, h, glint ? "#ffffff" : color);
  }
  if (win)
    for (let i = 0; i < 16; i++) {
      const x = mid + (i % 2 ? 1 : -1) * (mid - 7 + ((i * 7 + step) % 20));
      const y = base - ((i * 13 + 43 - step * 2) % 43);
      box(x, y, 2, 3, rainbow[i % 6]);
    }
}

// 15-dot kanji keep the counters open on the smaller battle canvas.
const toastLetters = {
  和: [
    ".....##........","..###..........","##..#...#######","....#...#.....#",
    "....#...#.....#","#######.#.....#","....#...#.....#","...##...#.....#",
    "...###..#.....#","..#.#.#.#.....#","..#.#...#.....#",".#..#...#.....#",
    "#...#...#######","....#...#.....#","....#..........",
  ],
  解: [
    "..#.....#######","..####....#...#",".#..#.....#...#","#..#.....#..#.#",
    ".######.#....##",".#..#.#....#...",".#..#.#..#.#...",".######..######",
    ".#..#.#.#..#...",".#..#.#....#...",".######.#######",".#..#.#....#...",
    ".#....#....#...","#.....#....#...","#....##....#...",
  ],
  界: [
    "..###########..","..#....#....#..","..#....#....#..","..###########..",
    "..#....#....#..","..#....#....#..","..###########..",".....#...#.....",
    "....#.....#....","..#..#...#..#..","##...#...#...##",".....#...#.....",
    "....#....#.....","...#.....#.....","..#......#.....",
  ],
  隈: [
    "####..########.","#..#..#...#..#.","#.#...########.","#.#...#...#..#.",
    "#.#...########.","#..#...........","#..#..########.","#..#...........",
    "#..#.##########","#..#..#..#...#.","###...#...#.#..","#.....#....#...",
    "#.....#..#..#..","#....####....#.","#...#.........#",
  ],
  "！": ["...", "###","###","###","###","###","###","###","###",".#.","...","...","###","###","###"],
};
const toastFont = Object.fromEntries(Object.entries(toastLetters).map(
  ([letter, rows]) => [letter, rows.map(row => parseInt(row.replaceAll(".", "0").replaceAll("#", "1"), 2))],
));
const toastSigns = [
  makeSign(toastFont, "和解界隈！", 15, true, 7),
  makeSign({ ...latin, S: [15,16,16,14,1,1,30] }, "CHEERS!", 5, true),
];

export function toastTitle(box: Box, x: number, y: number, age: number, reduce: boolean, en: boolean) {
  const { spans, width, height } = toastSigns[+en];
  const step = reduce ? 0 : Math.floor(age * 18);
  const shine = (step - 6) * 10;
  const cx = Math.round(x - width / 2);
  const cy = Math.round(y - height / 2);
  for (const [u, v, w, color] of spans) {
    const beat = step - Math.floor(Math.max(0, u) / (en ? 13 : 37));
    const bounce = reduce ? 0 : ([4, -4, -6, -3, 0, 1][beat] ?? 0);
    const lit = !reduce && color.startsWith("#ff") && Math.abs(u + v / 2 - shine) < 5;
    const fill = color === "#e74702" ? "#ffba35" : color === "#ff1933" ? "#ac1946" : color;
    box(cx + u, cy + v + bounce, w, 1, lit ? "#ffffff" : fill);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const r = reduce ? 2 : [1, 2, 4, 2, 1, 0][(step + i * 2) % 6];
      if (!r) continue;
      const sx = cx + (side > 0 ? width : 0) + side * (i === 1 ? 21 : 12);
      const sy = Math.round(y) + (i - 1) * 13;
      box(sx - r, sy - 1, 2*r + 1, 2, "#ffce44");
      box(sx - 1, sy - r, 2, 2*r + 1, "#fffadd");
    }
  }
}

import { theme, fields } from "./field";
export function scenery(c: CanvasRenderingContext2D, layout: number) {
  const map = theme(layout);
  const town = map === 0,
    ice = map === 1;
  let seed = 331 + map;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const snow = "#f8ffff",
    ink = "#20254d",
    gold = "#ffe48b";
  function r(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(
    x: number,
    y: number,
    X: number,
    Y: number,
    col: string,
    width = 1,
  ) {
    const n = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))) || 1;
    for (let i = 0; i <= n; i++)
      r(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, width, width, col);
  }
  function oval(x: number, y: number, a: number, b: number, col: string) {
    for (let j = -b; j <= b; j++) {
      const w = Math.round(a * Math.sqrt(1 - (j / b) ** 2));
      r(x - w, y + j, 2 * w + 1, 1, col);
    }
  }
  function glow(x: number, y: number, a: number, col: string) {
    const grad = c.createRadialGradient(x, y, 0, x, y, a);
    grad.addColorStop(0, col);
    grad.addColorStop(1, col.slice(0, 7) + "00");
    c.fillStyle = grad;
    c.fillRect(x - a, y - a, 2 * a, 2 * a);
  }
  function pine(x: number, y: number, h: number, dark: boolean) {
    r(x - 2, y - 8, 4, 9, "#492c42");
    for (let n = 0; n < 3; n++) {
      const top = y - h + n * h * 0.23;
      for (let j = 0; j < h * 0.43; j++) {
        const a = Math.floor(j * 0.53);
        r(x - a, top + j, 2 * a + 1, 1, dark ? "#143944" : "#236473");
        r(x - a, top + j, a, 1, dark ? "#216054" : "#42988e");
        if (j < h * 0.24) {
          r(x - a, top + j, 2 * a + 1, 1, "#a4c7dd");
          r(x - a, top + j, a + 1, 1, "#fff5df");
        }
      }
    }
  }
  function crystal(x: number, y: number, w: number, h: number) {
    for (let j = 0; j < h; j++) {
      const a = Math.min(w, Math.floor(j * 0.52)),
        u = x + (j - h) * 0.13;
      r(u - a, y - h + j, 2 * a + 1, 1, "#3459ae");
      r(u - a + 1, y - h + j, a, 1, "#83fcff");
      r(u, y - h + j, a * 0.65, 1, "#459de3");
      if (j < w * 2) r(u - a, y - h + j, 2, 1, snow);
    }
  }
  // Draw scenery once at the game's native pixel resolution.
  const sky = town
    ? ["#131036", "#513775", "#ec979c"]
    : ice
      ? ["#080f38", "#185da1", "#73f5f1"]
      : ["#672e67", "#ff815e", "#ffe8a2"];
  const grad = c.createLinearGradient(0, 0, 0, 58);
  sky.forEach((v, i) => grad.addColorStop(i * 0.5, v));
  c.fillStyle = grad;
  c.fillRect(0, 0, 400, 65);
  for (let i = 0; i < 84; i++) r(rand() * 400, rand() * 47, 1, 1, snow);
  if (!ice) {
    const mx = town ? 80 : 301;
    glow(mx, 31, 36, "#ffeab792");
    oval(mx, 31, 14, 14, "#fff2b6");
    if (town) {
      oval(mx - 6, 28, 3, 2, "#ffe09b");
      oval(mx + 3, 37, 2, 2, "#ffe09b");
    }
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 12; i++) {
        const x = i * 39 - 10 + k * 19,
          h = 10 + Math.floor(rand() * 20) - k * 5;
        for (let j = 0; j < h; j++) {
          r(
            x - j * 1.35,
            57 - h + j,
            2.7 * j + 1,
            1,
            k ? "#493559" : "#915679",
          );
          r(x - j * 1.35, 57 - h + j, j, 1, k ? "#6d4774" : "#c47c87");
          if (j < h * 0.24)
            r(x - j * 1.35, 57 - h + j, j * 1.8 + 1, 1, "#ffe0d3");
        }
      }
  }
  if (town) {
    for (let i = 0; i < 19; i++) {
      const x = i * 23,
        y = 33 + Math.floor(rand() * 12);
      r(x, y, 21, 60 - y, "#38294e");
      r(x + 2, y - 3, 3, 7, ink);
      for (let j = 0; j < 10; j++)
        r(x + 10 - j, y - 9 + j, j * 2 + 1, 1, j < 7 ? "#bbcafa" : "#b44667");
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 2; b++)
          r(
            x + 3 + a * 6,
            y + 3 + b * 7,
            3,
            4,
            rand() > 0.28 ? "#ffbf66" : "#685084",
          );
    }
    const x = 200;
    r(x - 11, 24, 23, 34, "#49234a");
    r(x - 9, 25, 19, 30, "#ac4557");
    for (let i = 0; i < 15; i++)
      r(x - i, 13 + i, 1 + i * 2, 1, i < 12 ? ink : snow);
    oval(x, 36, 8, 8, ink);
    oval(x, 36, 6, 6, gold);
    r(x, 31, 1, 6, ink);
    line(x, 36, x + 3, 38, ink);
    for (let i = 0; i < 400; i++) {
      const y = 34 + Math.abs(Math.sin((i * Math.PI) / 100)) * 12;
      r(i, y, 1, 1, ink);
      if (i % 6 === 0) r(i, y + 1, 2, 2, i % 12 ? gold : "#ff7c71");
    }
  } else if (ice) {
    for (let x = 0; x < 400; x += 2)
      for (let i = 0; i < 28; i++)
        r(
          x,
          40 + Math.sin(x * 0.049) * 8 - i,
          2,
          1,
          "rgba(95,255,208," + (0.7 - i * 0.025) + ")",
        );
    for (let x = 4; x < 400; x += 9) crystal(x, 60, 6, 10 + rand() * 24);
    for (let x = 0; x <= 400; x += 50) {
      for (let j = 0; j < 50; j++) {
        const y = 41 - 21 * Math.sqrt(1 - ((j - 25) / 25) ** 2);
        r(x + j, y, 1, 7, "#243983");
        r(x + j, y, 1, 3, "#92f3ff");
        r(x + j, y + 6, 1, 1, "#42adfa");
        if (j % 5 === 0) r(x + j, y + 6, 1, rand() * 9, "#aafaff");
      }
      crystal(x, 60, 8, 56);
      crystal(x + 6, 60, 5, 31);
      glow(x, 46, 16, "#83edff91");
    }
  } else {
    for (let x = 0; x < 410; x += 6) pine(x, 60, 9 + rand() * 21, false);
    for (let x = 0; x < 415; x += 24) pine(x, 61, 25 + rand() * 32, true);
  }
  r(0, 59, 400, 181, town ? "#adaad4" : ice ? "#489ed1" : "#e6c7c4");
  if (town) {
    for (let j = 0; j < 18; j++)
      for (let i = -1; i < 24; i++) {
        const x = i * 18 + (j % 2) * 9,
          y = 60 + j * 10;
        r(x, y, 17, 9, rand() > 0.4 ? "#cdd2ef" : "#c7c8ec");
        r(x + 1, y, 15, 1, "#e2e5fc");
      }
    oval(200, 147, 52, 31, "#959ac9");
    oval(200, 147, 50, 29, "#e2e2fc");
    oval(200, 147, 47, 27, "#b5b7df");
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        u = Math.cos(a),
        v = Math.sin(a);
      line(200, 147, 200 + u * 40, 147 + v * 24, snow, 2);
      for (const d of [-1, 1])
        line(
          200 + u * 23,
          147 + v * 14,
          200 + u * 30 - v * d * 11,
          147 + v * 18 + u * d * 7,
          snow,
          2,
        );
    }
  } else if (ice) {
    for (let y = 60; y < 240; y++) {
      r(
        0,
        y,
        400,
        1,
        "hsl(" +
          (197 + Math.sin(0.078 * y) * 6) +
          " 73% " +
          (60 + (y % 36) / 6) +
          "%)",
      );
      for (let j = 0; j < 9; j++)
        r(rand() * 400, y, rand() * 32, 1, "#caffff44");
    }
    for (let i = 0; i < 32; i++) {
      let x = rand() * 400,
        y = 61 + rand() * 170;
      for (let j = 0; j < 4; j++) {
        const X = x + rand() * 39 - 16,
          Y = y + rand() * 24 - 10;
        line(x, y, X, Y, "#2d86c9");
        line(x, y + 1, X, Y + 1, "#baf9ff");
        x = X;
        y = Y;
      }
    }
    for (let x = 6; x < 400; x += 50)
      for (let i = 0; i < 34; i++)
        r(x - 2 - i * 0.3 + rand() * 6, 60 + i, rand() * 8, 1, "#a7ffff6b");
  } else {
    for (let y = 59; y < 240; y++) {
      const mid = 185 + 65 * Math.sin(y * 0.044);
      r(0, y, 400, 1, y % 5 ? "#ebd7d6" : "#e4d1db");
      for (const side of [-1, 1]) {
        const x = mid + side * 55 + rand() * 5;
        r(x, y, 3, 1, "#cdbacc");
        r(mid + side * 29, y, 2, 1, "#f4c8ad");
      }
      r(mid - 51, y, 103, 1, "#fff1dc");
      if (y % 10 === 0) r(mid + (y % 20 ? 4 : -4), y, 4, 5, "#e5c4b9");
    }
    for (let i = 0; i < 43; i++) {
      const x = rand() * 400,
        y = 65 + rand() * 162;
      r(x, y, 2, 2, "#b78578");
      r(x - 3, y - 2, 3, 2, "#c49b86");
    }
  }
  for (let i = 0; i < 530; i++)
    r(rand() * 400, 61 + rand() * 176, 1 + rand() * 4, 1, "#ffffff88");
  for (const y of [59, 235]) {
    if (town) {
      r(0, y, 400, 4, "#463555");
      r(0, y - 1, 400, 2, snow);
      for (let x = 4; x < 400; x += 39) {
        r(x - 1, y - 15, 3, 19, ink);
        r(x - 4, y - 18, 9, 10, ink);
        r(x - 2, y - 16, 5, 6, gold);
        r(x - 5, y - 19, 11, 2, snow);
        glow(x, y - 13, 16, "#ffd467ad");
        glow(x, y + 1, 24, "#ffbf615e");
      }
    } else if (ice) {
      r(0, y, 400, 4, "#2b5193");
      r(0, y, 400, 2, "#afffff");
      for (let x = 0; x <= 400; x += 13) crystal(x, y + 4, 5, 5 + rand() * 8);
    } else {
      r(0, y, 400, 4, "#704354");
      r(0, y, 400, 1, snow);
      for (let x = 1; x < 400; x += 19) r(x, y - 4, 4, 10, "#683649");
    }
  }
  for (let y = 82; y <= 242; y += 24)
    for (const x of [0, 400]) {
      if (ice) crystal(x, y, 6, 24);
      if (map === 2) pine(x, y, 31, true);
    }
  for (const { x, y, w, h } of fields[layout]) {
    r(x + 3, y + 2, w, h + 4, town ? "#8b8bb9" : ice ? "#2f78b4" : "#c296a4");
    r(x, y - 6, w, h + 7, town ? "#754263" : ice ? "#1d4a9a" : "#184452");
    r(
      x + 1,
      y - 5,
      w - 2,
      h + 4,
      town ? "#ad5d79" : ice ? "#3394dc" : "#286c64",
    );
    for (let j = 2; j < w - 2; j += 8)
      r(x + j, y + h - 6, 2, 5, ice ? "#b1fcff" : town ? "#f6ab83" : "#7bad7a");
    r(x, y - 7, w, h, ice ? "#5edcfa" : "#acd0e4");
    r(x + 2, y - 9, w - 4, h, ice ? "#a2f4ff" : snow);
    if (ice)
      for (let j = 1; j < w - 5; j += 7)
        line(x + j, y + h - 9, x + j + 5, y - 8, "#ddffff", 2);
    if (map === 2)
      for (let j = 2; j < w - 3; j += 6) {
        r(x + j, y + h - 9, 5, 3, "#185949");
        r(x + j + 1, y + h - 9, 2, 2, "#da4241");
      }
    r(x + 4, y - 5, 7, 2, "#2898a9");
    r(x + 6, y - 7, 3, 6, "#2898a9");
  }
  return c.getImageData(0, 0, 400, 240);
}

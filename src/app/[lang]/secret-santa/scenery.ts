import { theme, fields } from "./field";
export function scenery(
  c: CanvasRenderingContext2D,
  layout: number,
  boss = false,
  broken = 0,
) {
  c.resetTransform();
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
  if (boss) {
    // Warm brick, enamel shelves and the blue refrigerator at the end of the bar.
    r(0, 0, 400, 240, "#b1b1af");
    for (let y = 0; y < 66; y += 6)
      for (let x = -(y % 12 ? 9 : 0); x < 400; x += 19) {
        r(x, y, 18, 5, rand() > 0.5 ? "#f5f3ec" : "#ecebe7");
        r(x, y, 18, 1, "#ffffff99");
      }
    for (let y = 66; y < 240; y += 22)
      for (let x = -(y % 44 ? 25 : 0); x < 400; x += 51) {
        r(x, y, 50, 21, rand() > 0.5 ? "#d1cfca" : "#d6d5d0");
        r(x, y, 50, 1, "#ffffff99");
        r(x, y + 20, 50, 1, "#56607140");
      }
    for (let i = 0; i < 750; i++)
      r(
        rand() * 400,
        66 + rand() * 174,
        rand() * 6,
        1,
        i % 2 ? "#ffd9a334" : "#5123291c",
      );
    for (const x of [49, 277]) {
      r(x, 46, 76, 5, "#8d909a");
      r(x - 2, 45, 80, 3, "#fffefa");
      for (let n = 0; n < 10; n++) {
        const bx = x + 2 + n * 7,
          h = 6 + Math.round(rand() * 6),
          bottle = ["#194634", "#7a3719", "#26322c", "#964719", "#58402e"][
            n % 5
          ];
        r(bx, 45 - h, 5, h, bottle);
        r(bx + 1, 40 - h, 2, 5, bottle);
        r(bx + 1, 40 - h, 3, 1, gold);
        r(bx, 39, 5, 4, n % 3 ? "#edd6a3" : "#bb4526");
        r(bx + 1, 36, 1, 8, "#ffffff4a");
      }
    }
    r(8, 4, 35, 61, "#362e36");
    r(10, 6, 31, 57, "#66d7ff");
    r(12, 8, 27, 53, "#185882");
    for (let j = 0; j < 4; j++) {
      const y = 21 + j * 13;
      r(12, y, 27, 2, "#bcffff");
      for (let i = 0; i < 5; i++) {
        r(14 + i * 5, y - 7, 4, 7, "#132a46");
        r(15 + i * 5, y - 10, 2, 4, ink);
        r(14 + i * 5, y - 5, 4, 3, i % 2 ? "#ff9977" : "#89eeff");
      }
    }
    glow(24, 41, 52, "#37e8ff77");
    glow(25, 69, 46, "#53dbff80");
    r(166, 22, 68, 32, "#563627");
    r(168, 24, 64, 28, "#28272a");
    c.font = "bold 8px monospace";
    c.textAlign = "center";
    c.fillStyle = "#ffefcf";
    c.fillText("LAST CALL", 200, 36);
    for (let j = 0; j < 3; j++) {
      r(174, 40 + 3 * j, 14 + rand() * 20, 1, "#fdf0db99");
      r(215, 40 + 3 * j, 11, 1, "#fdf0db99");
    }
    r(46, 55, 342, 8, "#a8b6c0");
    r(44, 54, 346, 2, "#ffffff");
    r(46, 61, 342, 3, "#566374");
    for (let j = 0; j < 24; j++)
      r(
        46 + ((j * 81) % 310),
        56 + (j % 5),
        11 + (j % 20),
        1,
        j % 2 ? "#ffffff99" : "#40526944",
      );
    r(45, 60, 344, 1, "#fff");
    for (const x of [141, 256, 375]) {
      r(x, 0, 1, 31, "#4f332b");
      r(x - 3, 29, 7, 3, ink);
      glow(x, 35, 34, "#ffb02ae0");
      oval(x, 34, 3, 4, "#fffccc");
      glow(x, 74, 47, "#ffac374f");
    }
    for (const x of [68, 114, 292, 340]) {
      r(x - 2, 62, 4, 9, ink);
      oval(x, 71, 7, 2, "#574643");
      oval(x, 61, 9, 4, "#492c27");
      oval(x, 59, 8, 3, "#915332");
    }
    r(249, 46, 7, 8, "#562d1c");
    r(251, 38, 3, 10, "#5b4518");
    for (const j of [-6, 0, 5]) {
      line(252, 44, 252 + j, 36 + j / 2, "#214629");
      oval(252 + j, 36 + j / 2, 4, 3, "#ad1334");
      r(251 + j, 34 + j / 2, 3, 2, "#ff4556");
    }
    for (let x = 0; x < 400; x += 20) {
      r(x, 233, 20, 7, "#483438");
      r(x, 232, 19, 2, "#ffdf9b");
    }
  } else if (map >= 5) {
    const train = map === 5;
    r(0, 0, 400, 240, train ? "#141641" : "#9b384d");
    oval(308, 29, 24, 24, train ? "#ffefb4" : "#ffac65");
    for (let i = 0; i < 70; i++) r(rand() * 400, rand() * 57, 2, 2, snow);
    r(0, 65, 400, 175, train ? "#c6ddfb" : "#ffe6cd");
    for (let i = 0; i < 290; i++)
      r(rand() * 400, 70 + rand() * 167, rand() * 6, 1, "#ffffff9c");
    if (train) {
      for (let i = 0; i < 5; i++) {
        const x = i * 81;
        r(x, 31, 79, 31, "#38548a");
        r(x, 29, 79, 4, snow);
        r(x, 52, 79, 4, "#ff9e42");
        for (let j = 0; j < 6; j++) {
          r(x + 4 + 12 * j, 36, 9, 12, ink);
          r(x + 5 + 12 * j, 37, 7, 10, j % 3 ? gold : "#ff9e62");
        }
        for (const u of [13, 65]) oval(x + u, 62, 5, 5, ink);
      }
      r(0, 129, 400, 38, "#95b9ec");
      for (let x = 0; x < 400; x += 12) r(x, 130, 5, 36, "#799ad3");
      for (const y of [134, 159]) {
        r(0, y, 400, 4, "#506caa");
        r(0, y, 400, 2, snow);
      }
      for (let x = 12; x < 400; x += 52)
        for (const d of [-1, 1])
          for (const n of [0, 5]) {
            const a = x + d * n;
            line(a, 142, a + 5 * d, 147, gold, 2);
            line(a, 152, a + 5 * d, 147, gold, 2);
          }
    } else {
      for (let x = 0; x < 400; x += 20) pine(x, 69, 28 + rand() * 25, true);
      for (const x of [55, 200, 345]) {
        for (const d of [-1, 1]) {
          r(x + d * 30 - 4, 22, 8, 47, "#e7482c");
          r(x + d * 30 - 5, 58, 10, 10, ink);
        }
        r(x - 47, 19, 94, 7, ink);
        r(x - 47, 17, 94, 4, snow);
        r(x - 38, 32, 76, 5, "#e34122");
        for (const d of [-1, 1]) {
          oval(x + 13 * d, 46, 7, 9, "#fe5831");
          glow(x + 13 * d, 46, 16, "#ffdf71ba");
          r(x + 13 * d - 4, 40, 8, 2, ink);
        }
      }
      for (const x of [9, 390])
        for (const y of [96, 151, 214]) {
          oval(x, y, 12, 13, "#db3640");
          oval(x, y - 3, 9, 6, "#fff1c7");
          for (const d of [-1, 1]) oval(x + 4 * d, y - 4, 2, 2, ink);
          r(x - 4, y + 6, 8, 2, gold);
        }
      for (let y = 70; y < 240; y += 20)
        for (let x = 170; x < 230; x += 30) {
          r(x, y, 29, 19, "#deaea433");
          r(x, y, 28, 2, snow);
        }
    }
  } else if (map < 3) {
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
  } else {
    const lake = map === 3;
    const horizon = c.createLinearGradient(0, 0, 0, 68);
    horizon.addColorStop(0, lake ? "#140d40" : "#703767");
    horizon.addColorStop(1, lake ? "#765ac8" : "#ffbd84");
    c.fillStyle = horizon;
    c.fillRect(0, 0, 400, 70);
    r(0, 64, 400, 176, lake ? "#9898df" : "#f0d9e4");
    if (lake) {
      for (let x = 0; x < 400; x += 2) {
        const edge = 28 + 11 * Math.sin(x / 39) + 6 * Math.cos(x / 16);
        for (let j = 0; j < 26; j++)
          r(
            x,
            edge - j,
            2,
            2,
            "rgba(79,255,206," + (26 - j) * (0.009 + 0.006 * rand()) + ")",
          );
        r(x, edge + 1, 2, 1, "#b5ffef88");
        r(
          x,
          69,
          2,
          170,
          "rgba(160,252,255," + (0.13 + Math.sin(x / 17) * 0.09) + ")",
        );
      }
      for (let i = 0; i < 110; i++) r(rand() * 400, rand() * 46, 1, 1, snow);
      glow(304, 30, 30, "#e9aeffb5");
      oval(304, 30, 12, 12, "#faebff");
      for (let x = 0; x < 410; x += 10) pine(x, 63, 11 + rand() * 22, true);
      for (let i = 0; i < 410; i++)
        r(
          rand() * 400,
          68 + rand() * 172,
          rand() * 24,
          1,
          i % 2 ? "#d8fff965" : "#58489130",
        );
      for (let i = 0; i < 14; i++)
        oval(200, 150, 57 - i * 4, 28 - i * 2, i % 4 ? "#adace2" : "#bfbfee");
    } else {
      oval(198, 33, 17, 17, "#fff0bf");
      for (let x = 0; x < 420; x += 12) pine(x, 60, 15 + rand() * 23, true);
      for (const x of [58, 340]) {
        r(x - 46, 36, 92, 26, "#532643");
        for (let j = -40; j <= 40; j += 9) {
          r(x + j, 40, 7, 16, "#ffa44f");
          r(x + j, 46, 7, 1, "#b96044");
        }
        for (let k = 0; k < 14; k++)
          r(x - 32 - 2 * k, 24 + k, 64 + 4 * k, 1, k < 4 ? snow : ink);
        for (const i of [-39, 39]) {
          oval(x + i, 44, 5, 7, "#ff3f32");
          glow(x + i, 44, 14, "#ffb637a0");
          r(x + i - 1, 40, 2, 7, gold);
        }
      }
      for (const x of [177, 219]) r(x, 29, 6, 34, "#c63a2d");
      r(165, 34, 72, 4, "#db4937");
      r(161, 24, 80, 6, "#932339");
      r(159, 22, 84, 3, snow);
      for (const y of [66, 237]) {
        r(0, y - 5, 400, 9, "#83434a");
        r(0, y - 6, 400, 2, snow);
        for (let x = 10; x < 400; x += 41) {
          r(x, y - 8, 5, 11, "#623049");
          r(x - 1, y - 10, 7, 3, snow);
        }
      }
      for (const x of [0, 400])
        for (const y of [103, 170, 218]) {
          oval(x, y, 30, 17, "#ac7984");
          oval(x, y, 26, 15, snow);
          oval(x, y, 24, 12, "#6fc6ca");
          oval(x, y, 18, 8, "#96e5df");
        }
      for (let i = 0; i < 210; i++)
        r(rand() * 400, 73 + rand() * 154, rand() * 6, 1, "#fff6e7ac");
    }
  }
  c.imageSmoothingEnabled = false;
  c.drawImage(c.canvas, 0, 0, 400, 240, 0, 0, 440, 264);
  c.setTransform(1, 0, 0, 1, 20, 12);
  for (const [index, { x, y, w, h }] of fields[layout].entries()) {
    if (broken & (1 << index)) {
      for (let j = 0; j < 12; j++)
        r(x + ((j * 7) % w), y + ((j * 11) % h), 3, 2, "#ffffff88");
      continue;
    }
    if (boss) {
      r(x + 3, y + 4, w, h + 2, "#44556266");
      r(x, y - 6, w, h + 8, "#465663");
      r(x + 1, y - 6, w - 2, h + 5, "#fefbf4");
      r(x, y - 8, w, h, "#5b6a77");
      r(x + 1, y - 7, w - 2, h - 2, "#a1b1bb");
      r(x + 2, y - 7, w - 4, h - 5, "#dce4ea");
      r(x + 1, y - 8, w - 2, 1, "#ffffff");
      r(x + 1, y + h - 9, w - 2, 1, "#ffffff");
      for (let j = 0; j < 5; j++)
        r(
          x + 2 + ((j * 7) % (w - 11)),
          y - 6 + ((j * 3) % (h - 4)),
          9,
          1,
          j % 2 ? "#ffffff" : "#78869866",
        );
      r(x + 4, y - 5, 7, 2, "#207a90");
      r(x + 6, y - 7, 3, 6, "#207a90");
      continue;
    }
    r(x + 3, y + 2, w, h + 4, town ? "#8b8bb9" : ice ? "#2f78b4" : "#c296a4");
    r(x, y - 6, w, h + 7, town ? "#754263" : ice ? "#1d4a9a" : "#184452");
    r(
      x + 1,
      y - 5,
      w - 2,
      h + 4,
      town
        ? "#ad5d79"
        : ice
          ? "#3394dc"
          : map === 3
            ? "#66499f"
            : map === 4
              ? "#ab4747"
              : "#286c64",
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
  return c.getImageData(0, 0, 440, 264);
}

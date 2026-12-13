// 48 x 48 draft frames. Feet at y=45, facing right. Every mark lands on the pixel grid.
export const cast = ["shrimp", "alien", "pudding", "bar"] as const;
export type Actor = (typeof cast)[number];
export const moves = [
  "idle",
  "run",
  "throw",
  "charge",
  "dash",
  "hurt",
  "win",
  "lose",
] as const;
export type Pose = (typeof moves)[number];
export const frames = [4, 8, 6, 4, 4, 3, 6, 4];
const ink = "#201831",
  white = "#fffced",
  gold = "#ffd652",
  red = "#ef3752";
const navy = ["#151630", "#293055", "#445583", "#8498c9"],
  frost = ["#5372a5", "#91bfe7", "#d4efff", white],
  skin = ["#af5052", "#ee8f63", "#ffc187", "#ffe4ae"],
  mint = ["#226c78", "#34af95", "#80e993", "#d7ff9b"],
  yolk = ["#bc4d21", "#f38d24", "#ffce45", "#fff697"],
  berry = ["#8e1c46", "#cc2148", "#ff5250", "#ffad70"];
export function paint(
  c: CanvasRenderingContext2D,
  id: Actor,
  move: Pose,
  f: number,
) {
  const run = move === "run",
    dash = move === "dash",
    hit = move === "hurt",
    win = move === "win",
    lose = move === "lose",
    wind = move === "charge",
    toss = move === "throw",
    alien = id === "alien",
    bar = id === "bar",
    pud = id === "pudding",
    ceo = id === "shrimp";
  const beat = [0, 1, 0, -1][f % 4],
    step = run ? [0, 3, 5, 3, 0, -2, -3, -2][f] : 0;
  const bob = run
    ? -Math.floor(Math.abs(step) / 2)
    : win
      ? [0, 1, -2, -5, -3, 0][f]
      : lose
        ? [1, 2, 3, 2][f]
        : wind
          ? 1
          : toss
            ? [1, 2, 0, -1, 0, 1][f]
            : hit
              ? [0, 2, 1][f]
              : dash
                ? 1
                : f === 2
                  ? 1
                  : 0;
  const lean = dash
    ? [2, 4, 5, 3][f]
    : hit
      ? [-4, -3, -1][f]
      : toss
        ? [-1, -2, 0, 4, 3, 1][f]
        : run
          ? 2
          : wind
            ? -1
            : 0;
  function r(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  }
  function dot(x: number, y: number, col: string) {
    r(x, y, 1, 1, col);
  }
  function band(x: number, y: number, widths: number[], colors: string[]) {
    widths.forEach((a, i) => {
      const b = widths[i - 1] ?? -1,
        d = widths[i + 1] ?? -1;
      r(x - a, y + i, 2 * a + 1, 1, ink);
      const m = Math.min(a - 1, b, d);
      if (m < 0) return;
      r(x - m, y + i, 2 * m + 1, 1, colors[0]);
      if (i >= widths.length - 2) return;
      r(x - m, y + i, Math.max(1, 2 * m), 1, colors[1]);
      if (i >= widths.length - 3) return;
      r(x - m, y + i, Math.max(1, 2 * m - Math.floor(m / 3)), 1, colors[2]);
      if (i < widths.length / 2)
        r(
          x - m,
          y + i,
          Math.min(m, Math.max(1, Math.ceil(m / 3))),
          1,
          colors[3],
        );
    });
  }
  function ball(x: number, y: number, p: string[]) {
    band(x, y - 3, [1, 2, 3, 3, 3, 2, 1], p);
  }
  function star(x: number, y: number, col: string) {
    r(x - 2, y, 5, 1, col);
    r(x, y - 2, 1, 5, col);
    dot(x, y, white);
  }
  function stamp(
    x: number,
    y: number,
    rows: string[],
    palette: Record<string, string>,
  ) {
    rows.forEach((row, j) =>
      [...row].forEach((k, i) => {
        if (palette[k]) dot(x + i, y + j, palette[k]);
      }),
    );
  }
  const linen = ["#78687a", "#b8a7a1", "#f8e8ce", "#fffcf1"];
  const cloth = bar ? linen : alien ? frost : pud ? yolk : navy;
  const footY = alien ? 42 + beat : 43;
  for (const side of [-1, 1]) {
    const px =
      23 + side * (dash ? 8 : 5) + side * step + (dash ? side * beat : 0);
    const py =
      footY -
      (run && side * (f - 4) > 0 ? 3 : 0) +
      Math.min(0, win ? bob : 0) -
      (dash && side === -1 ? 3 : 0);
    const hip = 23 + lean + side * 4;
    for (let j = 0; j < 8; j++) {
      const lx = Math.round(hip + ((px - hip) * j) / 7);
      r(lx - 2, py - 7 + j, 5, 1, ink);
      r(lx - 1, py - 7 + j, 3, 1, bar ? navy[1] : cloth[1]);
    }
    band(px, py - 2, [2, 3, 4, 4, 3], bar ? navy : cloth);
    r(px - 2, py + 1, 6, 1, alien ? "#57fff3" : pud ? "#f8792c" : "#75709c");
    if (alien) {
      r(px - 1, py + 3, 3, 1, "#5bfaff");
      dot(px, py + 4, "#ecffff");
    }
  }
  c.save();
  c.translate(lean, bob + (alien ? beat - 1 : 0));
  const armX = toss
    ? [8, 6, 7, 40, 39, 37][f]
    : win
      ? 39
      : wind
        ? 7
        : dash
          ? 10
          : hit
            ? 10
            : lose
              ? 34
              : (pud ? 40 : 38) - Math.round(step / 2);
  const armY = toss
    ? [29, 24, 15, 25, 31, 34][f]
    : win
      ? 19 + beat
      : wind
        ? 25 + beat
        : dash
          ? 34
          : hit
            ? 27
            : lose
              ? 37
              : 32 + beat;
  const hand = bar ? skin : alien ? mint : pud ? berry : frost;
  function arm(x: number, y: number, left: boolean) {
    const sx = 23 + (left ? -1 : 1) * (pud ? 14 : alien ? 9 : 7);
    const sy = pud ? 34 : 33;
    const length = Math.max(Math.abs(x - sx), Math.abs(y - sy), 1);
    for (const radius of [3, 2, 1]) {
      for (let j = 0; j <= length; j++) {
        const px = Math.round(sx + ((x - sx) * j) / length),
          py = Math.round(sy + ((y - sy) * j) / length);
        r(
          px - radius,
          py - radius - (radius === 1 ? 1 : 0),
          radius * 2 + 1,
          radius * 2 + 1,
          radius === 3 ? ink : radius === 2 ? cloth[0] : cloth[2],
        );
      }
    }
    ball(x, y, hand);
    r(x - 1, y - 2, 2, 1, white);
  }
  const backswing = armX < 23;
  if (bar) {
    for (const side of [-1, 1]) {
      const curl = side * (beat + (run ? 1 : 0));
      band(
        23 + side * 11 + curl,
        16,
        [3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 6, 5, 4, 2],
        ["#191322", "#241827", "#342533", "#483442"],
      );
      r(23 + side * 18 + curl, 26, 2, 5, ink);
      r(23 + side * 17 + curl, 31, 2, 1, ink);
      r(23 + side * 15 + curl, 24, 1, 4, "#664453");
    }
  }
  arm(
    backswing ? 39 : 7,
    win ? 21 - beat : hit ? 24 : dash ? 29 : 33 - beat,
    !backswing,
  );
  if (!pud) {
    band(23, 27, [5, 7, 8, 9, 9, 9, 9, 9, 9, 8, 8, 8, 7, 6], cloth);
    if (bar) {
      stamp(
        15,
        28,
        [
          "..wwwwsssswwww...",
          ".wwwLssssssLwww..",
          ".wwwwLbbbbLwwww..",
          ".wwwLbbppbbLwww..",
          ".wwLLbppbgbLLww..",
          ".wwLwbgbppbwLww..",
          ".wwwLbbpgbbwLww..",
          ".wwwLbgpbbLwwww..",
          ".wwwwLbbpgLwwwL..",
          ".LwwwLbbpLwwwwL..",
          ".LwwwwLbLwwwwL...",
          ".LwwwwwLwwwwwL...",
          "..LLLLLLLLLLL....",
        ],
        {
          w: linen[2],
          L: linen[1],
          s: skin[1],
          b: "#37202d",
          p: "#6c3f3f",
          g: "#bd8057",
        },
      );
      r(19, 34, 1, 1, white);
      r(21, 38, 1, 1, white);
    } else if (ceo) {
      stamp(
        16,
        29,
        [
          "LLwwwwwwwwwwwLL",
          "LLLwwwwwwwwwLLL",
          ".LLLwwwwwwwLLL.",
          "..LLLwrrrwLLL..",
          ".LL.LLrrrLL.LL.",
          "..LL.LLrLL.LL..",
          "...LL.rrr.LL...",
          "....LLrrrLL....",
          ".....LLrLL.....",
          "......LLL......",
        ],
        { L: "#485880", w: white, r: red },
      );
      r(27, 35, 3, 1, white);
      dot(22, 38, gold);
      dot(24, 38, gold);
    } else {
      r(16, 36, 15, 3, ink);
      r(19, 36, 10, 2, "#5369ad");
      r(22, 35, 4, 4, "#354482");
      r(23, 36, 2, 2, "#35fff6");
    }
  } else band(23, 35, [12, 15, 16, 15, 13, 9], frost);
  c.save();
  const headX = 23 + (dash ? 2 : hit ? -1 : 0),
    shake = pud && (wind || hit || move === "idle") ? beat : 0;
  c.translate(headX + shake, lose ? 2 : 0);
  if (ceo) {
    stamp(
      -10 + (run ? beat : 0),
      -1,
      [
        ".####...........####.",
        "#pwwp##.......##pwwp#",
        "#prrrrp#.....#prrrrp#",
        "#prrsrrp#...#prrsrrp#",
        ".#rrrsrrp#.#prrsrrr#.",
        "..#srrsrrr#rrrsrrs#..",
        "...##srsrrprrsrs##...",
        ".....##rsrrrsr##.....",
        ".......#srrrs#.......",
        "........#rrr#........",
        "........#psp#........",
        "........#####........",
      ],
      { "#": ink, p: "#ff8c36", r: "#ff402b", w: "#ffed9c", s: "#bc2342" },
    );
    band(
      0,
      9,
      [3, 5, 5, 7, 8, 7, 9, 10, 9, 10, 10, 9, 11, 12, 11, 12, 12, 11, 10, 7, 5],
      yolk,
    );
    for (const [x, y] of [
      [-6, 14],
      [-9, 21],
      [-10, 24],
      [-4, 12],
      [4, 14],
      [6, 13],
      [8, 22],
      [7, 25],
      [-7, 26],
      [1, 13],
      [-1, 11],
      [8, 16],
      [-3, 16],
    ]) {
      r(x, y, 2, 2, "#ee7923");
      r(x - 1, y - 1, 2, 1, "#fff299");
    }
    stamp(
      -10,
      17 + (hit ? 2 : 0),
      [
        ".####################.",
        ".#bbbhbbb####bbbhbbb#.",
        "..#bhbbb#....#bhbbb#..",
        "..#hbbbb#....#hbbbb#..",
        "...#bbb#......#bbb#...",
        "....###........###....",
      ],
      { "#": ink, b: "#161735", h: "#829bcd" },
    );
    stamp(
      -5,
      23,
      ["...#####...", "..#######..", "####...####", "##.......##"],
      { "#": ink },
    );
    if ((win || toss || wind) && f % 3 === 1) star(7, 17, white);
  } else if (alien) {
    r(-1, 2, 3, 6, ink);
    r(0, 2, 1, 6, mint[2]);
    ball(beat, 4, yolk);
    band(
      0,
      7,
      [
        4, 7, 9, 10, 12, 12, 13, 13, 13, 13, 13, 13, 12, 12, 11, 10, 9, 8, 7, 6,
        5, 3, 2,
      ],
      mint,
    );
    r(-7, 11, 4, 1, white);
    r(-9, 12, 3, 1, white);
    for (const d of [-1, 1]) {
      if (hit || lose) {
        r(d * 6 - 3, 20, 7, 2, ink);
        continue;
      }
      for (let j = 0; j < 8; j++) {
        const a = [1, 2, 3, 3, 3, 3, 2, 1][j],
          x = d * (8 - Math.floor(j / 2));
        r(x - a, 16 + j, 2 * a + 1, 1, ink);
      }
      r(d * 7 - 1, 17, 2, 2, white);
      r(d * 5, 21, 2, 1, "#9672ed");
    }
    r(-1, 26, 3, 1, ink);
    dot(-2, 25, ink);
    dot(2, 25, ink);
    band(0, 28, [9, 12, 14, 14, 13, 10, 6], frost);
    for (const x of [-10, 0, 10]) {
      r(x - 1, 30, 3, 3, ink);
      r(x - 1, 30, 2, 2, wind ? "#66ffff" : red);
      dot(x - 1, 30, white);
    }
  } else if (pud) {
    const wobble = run
      ? beat
      : hit
        ? [2, 1, 0][f]
        : win
          ? [0, 1, 0, -1, 0, 1][f]
          : wind
            ? 1
            : 0;
    const top = 14 + wobble * 2;
    band(
      0,
      top,
      [
        6,
        9,
        ...Array.from(
          { length: 35 - top },
          (_, j) => 10 + Math.floor(j / 5) + wobble,
        ),
        12,
        9,
        6,
      ],
      yolk,
    );
    band(
      0,
      top - 1,
      [5, 8, 10, 10, 11, 11, 10],
      ["#70203a", "#983330", "#c8562b", "#ffb451"],
    );
    for (const [x, h] of [
      [-7, 3],
      [4, 5],
      [8, 2],
    ]) {
      r(x, top + 4, 3, h, "#8c3024");
      r(x + 1, top + 4 + h, 1, 1, "#8c3024");
    }
    band(beat, top - 8, [1, 3, 4, 4, 4, 4, 3, 2], berry);
    r(beat - 2, top - 6, 2, 2, white);
    for (let j = 0; j < 5; j++)
      r(beat + Math.floor((j * j) / 5), top - 8 - j, 2, 1, ink);
    for (const d of [-1, 1]) {
      if (!hit && !lose) r(6 * d - 1, 25, 3, win ? 2 : 5, ink);
      if (!hit) dot(6 * d - 1, 25, white);
      r(9 * d - 1, 30, 3, 2, "#ff8147");
    }
    stamp(-3, 31, [".##..##", "#..##.."], { "#": ink });
    r(-10, 22, 2, 4, white);
  } else {
    const hair = ["#1e1421", "#291d29", "#362532", "#513843"];
    band(
      0,
      1,
      [
        4, 7, 9, 11, 12, 13, 14, 14, 15, 15, 15, 16, 16, 16, 16, 15, 16, 16, 16,
        16, 17, 17, 17, 17, 16, 16, 15, 15, 12, 10,
      ],
      hair,
    );
    band(
      0,
      6,
      [
        3, 5, 6, 8, 8, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 9, 9, 8, 8, 7,
        7, 6, 5, 3,
      ],
      ["#ae504e", "#de795e", "#f7ad79", "#ffd099"],
    );
    for (let j = 0; j < 10; j++) {
      r(-1 + j, 5 + Math.floor((j * j) / 15), 6, 2, ink);
      r(j, 4 + Math.floor((j * j) / 15), 5, 2, hair[2]);
    }
    stamp(
      -13,
      3,
      [
        ".....hhhhh......hhh.....",
        "...hh....h..hhh....h....",
        "..h.....h......hh...h...",
        ".h....hh.........h......",
        ".h..hh............h.....",
      ],
      { h: "#674453" },
    );
    stamp(
      7,
      10,
      [
        "..kkk",
        "...kkk",
        "...kkkh",
        "..kkkh",
        "..kkk",
        ".kkk",
        ".kk",
        ".kk",
        "..kk",
        "...kk",
        "...kk",
        "..kk",
        ".kk",
        ".k",
      ],
      { k: ink, h: "#664353" },
    );
    for (const d of [-1, 1]) {
      const x = d * 5 - 1;
      r(x - 2, 14, 5, 1, ink);
      r(x + 2 * d, 13, 2, 1, ink);
      if (!hit && !lose) {
        r(x - 2, 18, 5, 1, ink);
        if (!win && !(move === "idle" && f === 3)) {
          r(x - 2, 19, 5, 1, "#fff1c5");
          r(x, 18, 2, 2, ink);
          r(x - 1, 20, 3, 1, "#d4775f");
        }
      }
    }
    r(-1, 21, 2, 1, "#d27459");
    r(-2, 22, 4, 1, "#ad584a");
    stamp(
      -5,
      23,
      [
        "...hh.hh...",
        "..h.....h..",
        ".h..mmm..h.",
        "...mmmmm...",
        "...........",
        "...hhhhh...",
        "....hhh....",
      ],
      { h: "#673636", m: "#bc5b4e" },
    );
    if (win) r(-2, 25, 5, 1, white);
    r(-12, 21, 1, 6, "#553744");
    r(-13 + beat, 26, 2, 4, ink);
    r(12, 22, 1, 5, "#684454");
    r(11 + beat, 27, 1, 5, ink);
    r(12 + beat, 32, 2, 1, ink);
  }
  if (hit || lose) {
    for (const d of [-1, 1]) {
      const x = d * (ceo ? 6 : 5);
      const y = pud ? 27 : 20;
      for (let j = -2; j < 3; j++)
        r(x + d * Math.abs(j), y + j, 2, 1, ceo ? white : ink);
    }
  }
  c.restore();
  arm(armX, armY, backswing);
  if (!(hit || win || lose || dash || (toss && f >= 3))) {
    if (bar) {
      r(armX - 3, armY - 10, 7, 10, ink);
      r(armX - 1, armY - 13, 3, 4, ink);
      r(armX - 2, armY - 9, 5, 8, "#167253");
      r(armX - 2, armY - 7, 5, 4, "#ff9832");
      r(armX - 1, armY - 6, 3, 2, "#ffecc5");
      r(armX - 1, armY - 13, 3, 1, red);
    } else ball(armX, armY - 5, frost);
  }
  if (wind || win) star(6, 14 + beat * 2, gold);
  if (hit) star(37, 10 + beat * 3, gold);
  if (dash) {
    for (let j = 0; j < 3; j++) {
      r(
        -2 + ((j + f) % 3) * 2,
        22 + 7 * j,
        8 - 2 * ((f + j) % 3),
        1,
        j === 1 ? white : "#82dcff",
      );
    }
  }
  if (lose) {
    r(30, 23 + f * 2, 2, 3, "#57cffa");
    dot(30, 23 + f * 2, white);
  }
  c.restore();
}

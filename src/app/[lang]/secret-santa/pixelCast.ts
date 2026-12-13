// 48 x 48 frames. Feet at y=45, facing right. Every mark lands on the pixel grid.
import { avatars } from "@/lib/santa/avatars";
import type { Fighter } from "./skills";
export const cast: Fighter[] = [
  "shrimp",
  "alien",
  "pudding",
  "bar",
  ...avatars.filter((id) => !["shrimp", "alien", "pudding"].includes(id)),
  "royal",
];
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
  ready = true,
  raging = false,
  sipStep = -1,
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
  const linen = ["#111932", "#475d83", "#21365c", "#6a82a2"];
  const cream = ["#9689a2", "#d6c6ca", "#fff0d1", white],
    brown = ["#562c36", "#944532", "#c57948", "#ffc077"],
    bread = ["#dc8041", "#ffa952", "#ffcf82", "#ffedb1"],
    slate = ["#484574", "#6a729a", "#a4b6cd", "#ddecfc"];
  const cloth = (
    {
      bar: raging ? skin : linen,
      alien: frost,
      pudding: yolk,
      shrimp: navy,
      royal: navy,
      penguin: navy,
      santa: berry,
      fox: ["#9e3531", "#d04b28", "#fd8532", "#ffd566"],
      bear: cream,
      cat: navy,
      deer: brown,
      snow: cream,
      rabbit: cream,
      capy: brown,
      pigeon: slate,
      radish: cream,
      sushi: cream,
      toast: bread,
    } satisfies Record<Fighter, string[]>
  )[id];
  const shoes =
    id === "radish"
      ? berry
      : bar || ceo
        ? navy
        : ["royal", "penguin", "pigeon"].includes(id)
          ? yolk
          : cloth;
  const capy = id === "capy",
    fox = id === "fox",
    bear = id === "bear",
    radish = id === "radish",
    sushi = id === "sushi";
  const compact = capy || sushi;
  const shirtless = bar && raging;
  const footY = alien ? 42 + beat : 43;
  for (const side of [-1, 1]) {
    const px =
      23 + side * (dash ? 8 : 5) + side * step + (dash ? side * beat : 0);
    const py =
      footY -
      (run && side * (f - 4) > 0 ? 3 : 0) +
      Math.min(0, win ? bob : 0) -
      (dash && side === -1 ? 3 : 0);
    const hip = 23 + lean + side * (shirtless ? 3 : 4);
    const length = radish ? 19 : compact ? 9 : 8;
    if (compact) {
      const toe = 23 + lean + side * 7 + side * Math.round(step * 0.55);
      const lift = run && side * (f - 4) > 0 ? 3 : 0;
      band(toe, 38 + bob - lift, [2, 3, 4, 4, 4, 3, 2], capy ? brown : cream);
      if (capy)
        for (const offset of [-2, 0, 2])
          dot(toe + offset, 42 + bob - lift, ink);
      continue;
    }
    for (let j = 0; j < length; j++) {
      const lx = Math.round(hip + ((px - hip) * j) / (length - 1));
      r(lx - 2, py - length + 1 + j, 5, 1, ink);
      r(lx - 1, py - length + 1 + j, 3, 1, bar ? navy[1] : cloth[1]);
    }
    band(px, py - 2, [2, 3, 4, 4, 3], shoes);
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
              : (compact ? 41 : pud ? 40 : radish ? 36 : 38) -
                Math.round(step / 2);
  const armY =
    (toss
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
                : 32 + beat) - (radish ? (toss || win ? 3 : 7) : 0);
  const hand = bar
    ? skin
    : alien
      ? mint
      : pud || id === "snow"
        ? berry
        : ceo
          ? frost
          : cloth;
  function arm(x: number, y: number, left: boolean) {
    const sx =
      23 +
      (left ? -1 : 1) *
        (compact ? 14 : radish ? 8 : pud ? 14 : alien ? 9 : shirtless ? 6 : 7);
    const sy = radish ? 21 : compact ? 30 : pud ? 34 : 33;
    const length = Math.max(Math.abs(x - sx), Math.abs(y - sy), 1);
    const outer = shirtless || radish || compact ? 2 : 3;
    for (let radius = outer; radius >= outer - 2; radius--) {
      for (let j = 0; j <= length; j++) {
        const px = Math.round(sx + ((x - sx) * j) / length),
          py = Math.round(sy + ((y - sy) * j) / length);
        r(
          px - radius,
          py - radius - (radius === 1 && outer === 3 ? 1 : 0),
          radius * 2 + 1,
          radius * 2 + 1,
          radius === outer
            ? ink
            : shirtless
              ? skin[1 + Number(radius === 0)]
              : radius === 2
                ? cloth[0]
                : cloth[2],
        );
      }
    }
    if (bear) {
      band(x, y - 4, [2, 3, 4, 4, 4, 4, 4, 3, 2], cream);
      for (const dx of [-2, 0, 2]) dot(x + dx, y + 2, "#826d79");
    } else ball(x, y, fox ? brown : hand);
    r(x - 1, y - 2, 2, 1, white);
  }
  if (fox) {
    // Curl the white brush up behind the shoulder.
    const tip = run ? beat * 2 : beat;
    band(9, 26, [2, 4, 5, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4, 3], cloth);
    band(5, 19 + tip, [0, 1, 2, 3, 4, 5, 5, 5, 5, 4, 3], cream);
    for (let j = 0; j < 5; j++)
      r(2 + j * 2, 27 + tip - (j % 2), 2, 4, cloth[2]);
  }
  const backswing = armX < 23;
  arm(
    backswing
      ? 39
      : win || hit || pud || compact
        ? 7
        : 11 + Math.round(step / 2),
    (win ? 21 - beat : hit ? 24 : dash ? 29 : 36 - beat) -
      (radish ? 8 : compact ? 4 : 0),
    !backswing,
  );
  if (fox) {
    band(23, 26, [4, 5, 6, 7, 7, 7, 7, 6, 6, 6, 6, 5, 5, 4], cloth);
    band(23, 28, [3, 5, 5, 4, 4, 3, 3, 2, 1], cream);
    r(17, 30, 13, 2, "#317c71");
    ball(24, 32, yolk);
  } else if (bear) {
    band(
      23,
      24,
      [6, 8, 10, 10, 11, 11, 12, 12, 12, 12, 12, 12, 12, 11, 11, 9, 7],
      cream,
    );
    band(
      23,
      28,
      [10, 13, 13, 13, 12, 10],
      ["#263c72", "#146fa5", "#30b9cb", "#a1ffff"],
    );
    r(15, 32, 5, 7, ink);
    r(16, 32, 3, 6, "#22aabc");
    r(16, 36, 3, 1, white);
  } else if (!pud && !compact && !radish && id !== "toast") {
    if (shirtless) {
      band(23, 27, [4, 5, 6, 7, 7, 7, 7, 6, 6, 5, 5, 5, 5, 4], skin);
      r(19, 32, 3, 1, skin[1]);
      r(25, 32, 3, 1, skin[1]);
      r(18, 38, 11, 3, ink);
      r(19, 38, 9, 2, navy[1]);
      r(22, 38, 3, 2, gold);
    } else {
      band(23, 27, [5, 7, 8, 9, 9, 9, 9, 9, 9, 8, 8, 8, 7, 6], cloth);
    }
    if (bar && !shirtless) {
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
    } else if (alien) {
      r(16, 36, 15, 3, ink);
      r(19, 36, 10, 2, "#5369ad");
      r(22, 35, 4, 4, "#354482");
      r(23, 36, 2, 2, "#35fff6");
    } else if (id === "santa") {
      r(15, 36, 17, 3, ink);
      r(21, 36, 5, 3, gold);
    } else if (!bar && id !== "pigeon") {
      band(23, 30, [4, 5, 6, 6, 6, 6, 5, 4, 3], cream);
      if (id !== "penguin") {
        const scarf =
          id === "snow" ? ["#254883", "#275ba5", "#4ab6e3", white] : berry;
        band(23, 28, [8, 10, 10, 10, 9, 7], scarf);
        r(16, 32, 4, 5, scarf[1]);
        r(16, 35, 4, 1, gold);
        ball(24, 32, yolk);
      }
    }
  } else if (pud) band(23, 35, [12, 15, 16, 15, 13, 9], frost);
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
  } else if (!bar) {
    const bird = id === "penguin" || id === "royal",
      pigeon = id === "pigeon",
      cat = id === "cat",
      deer = id === "deer",
      rabbit = id === "rabbit",
      santa = id === "santa",
      snow = id === "snow";
    const blink = move === "idle" && f === 3;
    function eyes(gap: number, y: number, closed = false) {
      for (const d of [-1, 1]) {
        const x = d * gap;
        if (hit || lose) {
          for (let k = -2; k <= 2; k++)
            r(x + Math.abs(k) * d, y + k, 2, 1, ink);
        } else if (closed || blink || win) {
          r(x - 2, y, 5, 1, ink);
          dot(x - 2, y + (win ? 1 : -1), ink);
          dot(x + 2, y + (win ? 1 : -1), ink);
        } else {
          if (cat || pigeon) band(x, y - 3, [1, 2, 3, 3, 3, 2, 1], yolk);
          r(x - 1, y - 2, 3, 5, ink);
          dot(x - 1, y - 2, white);
        }
      }
    }
    function blush(y: number) {
      for (const d of [-1, 1]) r(d * 9 - 1, y, 3, 2, "#ff8977");
    }
    if (id === "toast") {
      band(
        0,
        6,
        [
          8,
          12,
          14,
          15,
          16,
          16,
          16,
          16,
          15,
          14,
          ...Array(18).fill(13),
          12,
          11,
          9,
        ],
        brown,
      );
      band(0, 9, [8, 11, 12, 13, 13, 12, ...Array(17).fill(11), 10, 9], bread);
      for (const d of [-1, 1]) {
        band(d * 6, 15, [2, 3, 4, 5, 5, 5, 5, 5, 4, 3, 2], frost);
        r(d * 6 - 2, 17, 5, 7, white);
        r(d * 6 - 3, 13 - d, 6, 2, ink);
      }
      eyes(6, 21);
      band(0, 26, [1, 2, 2, 2, 1], berry);
      r(-4, 7, 8, 4, "#e89731");
      r(-4, 6, 7, 3, "#ffed77");
      r(-3, 6, 4, 1, white);
    } else if (fox) {
      for (const d of [-1, 1]) {
        for (let j = 0; j < 14; j++) {
          const x = d * (14 - Math.floor(j * 0.38)),
            w = 1 + Math.floor(j * 0.44);
          r(x - w, 2 + j, w * 2 + 1, 1, ink);
          if (j > 1) r(x - w + 1, 2 + j, w * 2 - 1, 1, cloth[2]);
          if (j >= 5) r(x - w + 3, 2 + j, w * 2 - 5, 1, "#80332e");
        }
      }
      band(
        0,
        10,
        [
          5, 9, 11, 13, 13, 14, 14, 14, 15, 16, 17, 18, 17, 15, 13, 11, 9, 7, 5,
          3,
        ],
        cloth,
      );
      for (const d of [-1, 1]) {
        for (let j = 0; j < 7; j++) {
          const width = 15 - j * 2;
          r(
            d < 0 ? -width : Math.max(0, 5 - j * 2),
            22 + j,
            width + 1 - Math.max(0, 5 - j * 2),
            1,
            cream[2],
          );
        }
        r(d * 10 - 2, 21, 6, 1, cream[2]);
        if (!hit && !lose) {
          r(d * 6 - 2, 18, 5, 2, ink);
          r(d * 9 - 1, 17, 2, 2, ink);
          if (!win && !blink) dot(d * 6, 19, gold);
        }
      }
      if (hit || lose) eyes(6, 18);
      r(-3, 23, 7, 2, ink);
      r(-2, 25, 5, 1, ink);
      dot(-1, 23, white);
      dot(0, 26, ink);
    } else if (bear) {
      for (const d of [-1, 1]) {
        band(d * 11, 4, [2, 4, 5, 5, 6, 6, 6, 5, 5, 4, 2], cream);
        band(
          d * 11,
          7,
          [1, 2, 3, 3, 3, 2, 1],
          ["#9f7379", "#da858d", "#ffa59e", "#ffccc0"],
        );
      }
      band(
        0,
        8,
        [
          6, 9, 11, 13, 14, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 15, 15,
          14, 13, 11, 8, 5,
        ],
        cream,
      );
      eyes(7, 17);
      blush(21);
      band(
        0,
        19,
        [3, 5, 6, 7, 7, 7, 7, 6, 5, 3],
        ["#b0b7cd", "#dae4ed", "#ffffff", white],
      );
      r(-3, 20, 7, 3, ink);
      r(-2, 23, 5, 1, ink);
      r(-2, 20, 2, 1, "#81869a");
      r(0, 24, 1, 2, ink);
      for (const d of [-1, 1]) r(d * 2 - 1, 26, 3, 1, ink);
    } else if (capy) {
      const tawny = ["#743c34", "#ad6037", "#d88c4e", "#f8bc72"];
      for (const d of [-1, 1]) {
        band(d * 11, 10, [1, 3, 4, 4, 4, 3, 2], brown);
        r(d * 11 - 1, 12, 3, 3, "#563237");
      }
      band(
        0,
        11,
        [
          6,
          9,
          11,
          12,
          13,
          13,
          14,
          14,
          ...Array(14).fill(15),
          15,
          14,
          14,
          13,
          12,
          10,
          7,
          4,
        ],
        tawny,
      );
      const y = 4 - (run ? Math.abs(beat) * 2 : 0);
      band(
        0,
        y,
        [2, 4, 5, 6, 6, 6, 5, 4, 2],
        ["#b3421b", "#e5631a", "#ff9c20", "#ffe36a"],
      );
      r(0, y - 1, 5, 2, "#40994e");
      r(3, y - 2, 3, 1, "#95dc51");
      eyes(9, 21, true);
      band(
        1,
        23,
        [4, 6, 7, 8, 8, 8, 8, 8, 8, 8, 8, 7, 6, 4],
        ["#542c2b", "#773d2e", "#995533", "#b97042"],
      );
      for (const d of [-1, 1]) {
        r(1 + d * 3 - 1, 26, 2, 3, ink);
        for (const j of [0, 3]) r(d * 11 - 2, 28 + j, 5, 1, "#80402c");
      }
      r(1, 29, 1, 5, ink);
      r(-2, 33, 7, 1, ink);
    } else if (sushi) {
      band(0, 22, [10, 13, ...Array(12).fill(15), 14, 13, 12, 10, 7], cream);
      for (let j = 0; j < 5; j++) r(-10 + j * 5, 36 + (j % 2), 2, 1, "#eac697");
      c.save();
      c.translate(run ? -beat * 2 : dash ? -3 : toss ? beat : 0, 0);
      band(
        0,
        13,
        [10, 14, 16, 17, 18, 18, 19, 19, 19, 19, 19, 19, 18, 17],
        berry,
      );
      for (let x = -15; x <= 15; x += 6)
        for (let j = 0; j < 8; j++)
          r(x - Math.floor(j * 0.65) + 2, 16 + j, 2, 1, "#ffafa0");
      c.restore();
      eyes(6, 30, true);
      r(-2, 33, 4, 1, ink);
      for (const y of [6, 9]) r(-6, y + beat, 13, 1, gold);
      for (const d of [-1, 1]) r(d * 7, 7 + beat, 2, 2, gold);
      star(-6, 7 + beat, white);
    } else if (id === "radish") {
      for (const d of [-1, 0, 1]) {
        for (let j = 0; j < 10; j++) {
          const x = d * (10 - j) + beat;
          r(x - 3, j + 2 + Math.abs(d) * 3, 7, 4, ink);
          r(
            x - 2,
            j + 2 + Math.abs(d) * 3,
            5,
            3,
            d === 0 ? "#8bea5b" : "#35b263",
          );
          dot(x, j + 2 + Math.abs(d) * 3, "#d9ff91");
        }
      }
      band(
        0,
        11,
        [4, 7, 9, 10, 10, 10, 10, 10, 9, 9, 9, 8, 8, 7, 7, 6, 5, 4],
        cream,
      );
      eyes(4, 18);
      r(-2, 23, 3, 1, ink);
      r(1, 22, 2, 1, ink);
    } else if (pigeon) {
      band(0, 20, [8, 10, 11, 12, 12, 12, 11, 11, 10, 10, 9, 8, 8, 7, 6], mint);
      band(
        0,
        6,
        [4, 7, 9, 10, 11, 12, ...Array(10).fill(12), 11, 10, 9, 7, 4],
        slate,
      );
      eyes(6, 19);
      band(1, 22, [1, 3, 4, 3, 1], yolk);
      for (let j = 0; j < 27; j++) {
        const y = 13 - Math.floor(j / 6);
        r(j - 13, y - 1, 1, 6, ink);
        r(j - 13, y, 1, 4, cream[2]);
      }
      for (let j = 0; j < 7; j++)
        for (const d of [-1, 1]) r(-3 + d * (6 - j) + beat, 3 + j, 3, 3, white);
      r(-13, 7, 2, 5, red);
      r(-8, 29, 16, 3, red);
      for (let j = 0; j < 10; j++)
        r(
          1 - Math.round(j * (run ? 0.8 : dash ? 1.4 : 0.22)) + beat,
          30 + j,
          4,
          1,
          j > 7 ? berry[1] : red,
        );
    } else if (bird) {
      band(
        0,
        5,
        [5, 8, 10, 11, 12, 13, ...Array(15).fill(14), 13, 12, 11, 9, 6],
        navy,
      );
      for (const d of [-1, 1])
        band(
          d * 5,
          13,
          [2, 4, 5, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 3],
          cream,
        );
      r(-5, 18, 11, 10, cream[2]);
      eyes(6, 20);
      blush(24);
      band(0, 22, [1, 3, 4, 3, 2, 1], yolk);
      if (id === "royal") {
        r(-10, 5, 21, 6, ink);
        r(-9, 6, 19, 4, gold);
        for (const x of [-8, 0, 8]) {
          band(x, 0, [1, 2, 2, 2, 2, 3, 3], yolk);
          dot(x, 2, white);
        }
        ball(0, 7, berry);
      } else {
        for (let j = 0; j < 5; j++) r(1 + j, 3 + j, 4, 2, navy[1]);
      }
    } else if (santa || snow) {
      band(0, 8, [6, 9, 11, 12, ...Array(13).fill(13), 12, 11, 9, 6], cream);
      if (santa) {
        band(0, 12, [8, 10, 11, 11, 11, 11, 11, 11, 10, 9, 7, 4], skin);
        for (let x = -9; x < 11; x += 5)
          ball(x, 26 - Math.floor(Math.abs(x) / 4), cream);
        for (const d of [-1, 1]) r(d * 6 - 2, 16, 5, 2, white);
      }
      eyes(6, 20);
      blush(22);
      if (santa) ball(0, 23, berry);
      else {
        r(-1, 22, 8, 2, "#ed6c23");
        r(-1, 21, 4, 4, "#ff9c27");
        for (const x of [-4, -2, 0, 2, 4])
          dot(x, 27 - Math.floor(Math.abs(x) / 3), ink);
      }
      if (snow) {
        r(-9, 1, 18, 10, ink);
        r(-7, 2, 14, 7, navy[1]);
        r(-7, 7, 14, 3, red);
        r(-13, 10, 26, 3, ink);
      } else {
        band(1, 1, [4, 7, 9, 11, 12, 13, 13, 14, 14, 14, 13], berry);
        ball(14, 10 + beat, cream);
        band(0, 9, [12, 14, 15, 15, 14, 12], cream);
      }
    } else {
      const fur = cloth;
      for (const d of [-1, 1]) {
        if (rabbit) {
          band(
            d * (8 + beat),
            0,
            [1, 2, 3, 4, 4, 4, 4, 4, 4, 3, 3, 3, 2, 2, 1],
            cream,
          );
          r(d * (8 + beat) - 1, 3, 3, 9, "#fc8a91");
        } else if (cat) {
          for (let j = 0; j < 11; j++) {
            const w = Math.floor(j / 2);
            const x = d * (12 - w);
            r(x - w - 1, 5 + j, 2 * w + 3, 1, ink);
            r(x - w, 6 + j, 2 * w + 1, 1, fur[2]);
            if (j > 4) r(x - w + 2, 6 + j, 2 * w - 3, 1, "#ff927b");
          }
        } else {
          band(d * 11, 7, [1, 3, 4, 4, 4, 4, 3, 1], fur);
          r(d * 11 - 1, 9, 3, 4, "#da8771");
          if (deer) {
            r(d * 7 - 1, 1, 3, 10, ink);
            r(d * 7, 2, 1, 7, "#cd8150");
            r(d * 9 - 2, 4, 5, 3, ink);
            r(d * 9 - 2, 5, 5, 1, "#dba270");
            r(d * 11, 2, 2, 3, ink);
          }
        }
      }
      band(
        0,
        9,
        [5, 9, 11, 12, 13, 13, ...Array(10).fill(14), 13, 12, 10, 8, 5],
        fur,
      );
      if (cat)
        for (const d of [-1, 1])
          for (const y of [22, 25]) r(d * 13 - 3, y, 7, 1, "#aea1ce");
      eyes(6, 19);
      if (!cat) blush(22);
      if (deer) ball(0, 23, berry);
      else {
        r(-2, 22, 5, 2, rabbit || cat ? "#ff8192" : ink);
        dot(0, 24, ink);
        r(-3, 25, 3, 1, ink);
        r(1, 25, 3, 1, ink);
      }
    }
  } else {
    // Short waves, a left part and one lock swept over the temple.
    const hair = ["#1d1728", "#2a2033", "#34283d", "#47364d"];
    band(
      0,
      2,
      [
        8, 10, 11, 13, 14, 14, 14, 14, 14, 14, 15, 15, 15, 15, 14, 14, 14, 15,
        15, 15, 14, 13, 12, 12, 13, 10,
      ],
      hair,
    );
    for (const side of [-1, 1]) {
      r(side * 3 - 2, 1, 5, 1, ink);
      r(side * 3 - 3, 2, 7, 1, hair[2]);
    }
    band(
      0,
      6,
      [
        3, 5, 6, 8, 8, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 9, 9, 8, 8, 7,
        7, 6, 5, 3,
      ],
      ["#ae504e", "#de795e", "#f7ad79", "#ffd099"],
    );
    stamp(
      -12,
      3,
      [
        ".......bbbbbbbbbbbb.....",
        ".....bbbbhhhhhhbbbbbb...",
        "....bbbhhhhhhhhhhbbbb...",
        "...bbbbbbbbbhbbbhhhbbb..",
        "..bhhbbbbbbbbhbbbbbbbbb.",
        ".bhhbbkk.kbbbbbbbbbbbbb.",
        ".bhbbkk...kkkbbbbbbbbbbb",
        ".bbbk........kkkbbkbbbbb",
        ".bbk............kbkkbbbb",
        ".bbk.............kbbkbbb",
        ".bbk.............kbbk.kb",
        ".bk...............kbbk.k",
        ".bk...............kbbk.k",
        ".k................kbbk.k",
        ".k................kbk..k",
        "..................kkk..k",
        "..................k...k.",
      ],
      { b: hair[1], h: "#5e4964", k: ink },
    );
    for (const d of [-1, 1]) {
      const x = d * 5 - 1;
      r(x - 2, 13, 5, 2, ink);
      r(x + d * 2 - 1, 12, 2, 2, ink);
      if (!hit && !lose) {
        if (sipStep >= 6 || win) {
          r(x - 2, 18, 5, 1, ink);
        } else {
          r(x - 2, 17, 5, 3, "#fff1d8");
          r(x - 1, 16, 3, 5, ink);
          dot(x - 1, 17, white);
          r(x - 1, 21, 3, 1, "#d4775f");
        }
      }
    }
    r(-1, 21, 2, 1, "#d27459");
    r(-2, 22, 4, 1, "#ad584a");
    stamp(
      -5,
      23,
      [
        "..hhhhhhh..",
        ".hhhh.hhhh.",
        "....mmm....",
        "...mmmmm...",
        "...........",
        "...hhhhh...",
        "....hhh....",
      ],
      { h: "#673636", m: "#bc5b4e" },
    );
    if (win) r(-2, 25, 5, 1, white);
    for (const side of [-1, 1]) {
      const tip = side * 12 + (run || dash ? -1 : 0);
      r(tip - 1, 20, 2, 4, hair[1]);
      r(tip, 24, 2, 2, ink);
      r(tip + side, 26, 1, 1, ink);
    }
  }
  if ((bar || pud || ceo || alien) && (hit || lose)) {
    for (const d of [-1, 1]) {
      const x = d * (ceo ? 6 : 5);
      const y = pud ? 27 : 20;
      for (let j = -2; j < 3; j++)
        r(x + d * Math.abs(j), y + j, 2, 1, ceo ? white : ink);
    }
  }
  c.restore();
  if (bar && sipStep >= 0) {
    const x = 38 - Math.round(sipStep * 0.6),
      y = 32 - Math.round(sipStep * 1.1);
    arm(x, y, false);
    c.save();
    c.translate(x, y);
    c.rotate(-sipStep * 0.196);
    c.translate(0, -3);
    r(-3, -4, 7, 11, ink);
    r(-1, -8, 3, 4, ink);
    r(-2, -3, 5, 9, "#167253");
    r(-2, -1, 5, 4, "#ff9832");
    r(-1, 0, 3, 2, "#ffecc5");
    r(-1, -8, 3, 1, red);
    c.restore();
    r(x - 2, y + 1, 4, 2, skin[2]);
  } else arm(armX, armY, backswing);
  if (
    sipStep < 0 &&
    ready &&
    !(hit || win || lose || dash || (toss && f >= 3))
  ) {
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

// Rasterize only poses used by this session. Limit the cache on small devices.
const sprites = new Map<string, HTMLCanvasElement>();
export function sprite(
  c: CanvasRenderingContext2D,
  id: Fighter,
  pose: Pose = "idle",
  tick = 0,
  ready = true,
  raging = false,
  sipStep = -1,
) {
  const f = Math.floor(tick) % frames[moves.indexOf(pose)];
  const key = [id, pose, f, ready, raging, sipStep].join(".");
  let art = sprites.get(key);
  if (!art) {
    art = document.createElement("canvas");
    art.width = art.height = 56;
    const pen = art.getContext("2d")!;
    pen.translate(4, 6);
    paint(pen, id, pose, f, ready, raging, sipStep);
    if (sprites.size >= 256) sprites.delete(sprites.keys().next().value!);
    sprites.set(key, art);
  }
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(art, -27, -42);
  c.restore();
}

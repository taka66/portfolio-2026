import type { Shift, Point } from "./game";

type Pen = CanvasRenderingContext2D;
const ink = "#23162f",
  gold = "#ffbd42",
  light = "#fff3bb",
  pink = "#ff5087",
  ice = "#82eaff";
const art = {
  // 月白
  sake: [
    "......#######......",
    "......#wYyyo#......",
    "......#yyyoo#......",
    "......#######......",
    ".......#lmd#.......",
    ".......#lmd#.......",
    ".......#lmd#.......",
    ".......#lmd#.......",
    ".......#lmd#.......",
    ".......#lmd#.......",
    ".......#lmd#.......",
    "......#wqqqo#......",
    "......#qrrro#......",
    ".....#lwqqqod#.....",
    "....#wlmmmdsss#....",
    "...#wlmmmmmdsss#...",
    "..#wlmmmmmmmmdss#..",
    ".#wlmmmmmmmmmmdss#.",
    ".#lmmmmmmmmmmmdds#.",
    ".#lmqwwwwwwwwwqds#.",
    ".#lmqwwwwwwwwwqds#.",
    ".#lmqww#####wwqds#.",
    ".#lmqww#www#wrqds#.",
    ".#lmqww#####wrqds#.",
    ".#lmqww#www#wrqds#.",
    ".#lmqww#####wwqds#.",
    ".#lmqw#wwww#wwqds#.",
    ".#lmq#wwww##wwqds#.",
    ".#lmqwwwwwwwwwqds#.",
    ".#lmqwwww#wwwwqds#.",
    ".#lmqww##wwwwwqds#.",
    ".#lmqw######wwqds#.",
    ".#lmqw#wwww#wwqds#.",
    ".#lmqw######wwqds#.",
    ".#lmqw#wwww#wwqds#.",
    ".#lmqw######rrqds#.",
    ".#lmqwwwwwwwrrqds#.",
    ".#lmqqqqqqqqqqods#.",
    ".#lmmmmmmmmmdddss#.",
    ".#mmddddddddddsss#.",
    ".#ddddsssssssssss#.",
    "..###############..",
  ].join("/"),
  hot: [
    "...###########....",
    "...#wwwwwwwww#....",
    "...#bvvvvvvvb#....",
    ".....#wwwwee#.....",
    ".....#wwwec#......",
    ".....#wwwec#......",
    ".....#wwwec#......",
    ".....#wwwec#......",
    ".....#wwweec#.....",
    "....#wwwweec#.....",
    "....#wwwwweec#....",
    "...#wwwwwweeec#...",
    "..#wwwwwwweeec#...",
    "..#wwwwwwwweeec#..",
    ".#wwwwwwwwweeec#..",
    ".#wwwwwwwwweeec#..",
    ".#wwwwwwwwwweeec#.",
    ".#wwwwwwwwwweeec#.",
    ".#bbbbvvvvvvvvvv#.",
    ".#vvvvvvvvvvvvvv#.",
    ".#wwwwwwwwwweeec#.",
    ".#bbbbvvvvvvvvvv#.",
    ".#wwwwwwwwweeec#..",
    "..#wwwwwwwweeec#..",
    "..#eeeeeeeeeec#...",
    "...#vvvvvvvvvv#...",
    "...#wwwwwwweec#...",
    "....##########....",
  ].join("/"),
  // 天水
  bill: [
    "......#######......",
    "......#wYYYY#......",
    "......#Yyyyo#......",
    "......#oYYyo#......",
    "......#######......",
    ".......#bvs#.......",
    ".......#bvs#.......",
    ".......#bvs#.......",
    ".......#bvs#.......",
    ".......#bvs#.......",
    "......#Yyyyo#......",
    "......#ynYno#......",
    "......#wyyyo#......",
    ".....#bvsssyy#.....",
    "....#wbvssssyy#....",
    "...#wbvvsssssyy#...",
    "..#wbvvsssssssyy#..",
    ".#wbvvsssssssssyy#.",
    ".#bvvssssssssssss#.",
    ".#bvoYYYYYYYYYYos#.",
    ".#bvonnnnnnnnnnos#.",
    ".#bvonnnYYYYYnnos#.",
    ".#bvonrnnnYnnnnos#.",
    ".#bvonrnYYYYYYnos#.",
    ".#bvonrnnnYYnnnos#.",
    ".#bvonnnnYnnYnnos#.",
    ".#bvonnnYnnnnYnos#.",
    ".#bvonnYnnnnnnYos#.",
    ".#bvonnnnnnnnnnos#.",
    ".#bvonnnnnYnnnnos#.",
    ".#bvonnnnnYnnYnos#.",
    ".#bvonnYYnYnYnnos#.",
    ".#bvonnnYnYYnnnos#.",
    ".#bvonnYnnYnYnnos#.",
    ".#bvonYnnnYnnYnos#.",
    ".#bvonnnnYYnnnYos#.",
    ".#bvonrrnnnnnnnos#.",
    ".#bvonrrnnnnnnnos#.",
    ".#bvoYYYYYYYYYYos#.",
    ".#bvvssssssssssss#.",
    ".#vssssssssssssss#.",
    "..###############..",
  ].join("/"),
  kick: [
    "......#######......",
    "....##ewwwwec##....",
    "...#wwwv##veeee#...",
    "..#www#####eeeee#..",
    ".#wwwwe###eeeeeee#.",
    ".#wwwwwv#eeeeeeee#.",
    "#w#wwwww#eeeeeee#c#",
    "#w##wwww#eeeeee##c#",
    "####ww#####eee#####",
    "###e##v#######ec###",
    "##weee#####eeeccc##",
    "#ceeeev###veeccccc#",
    "#ceeeew#ee#eccccc##",
    ".#ceee#eeee#ccccv#.",
    ".#ccc##eeeee##ccv#.",
    "..#v###ecccc###v#..",
    "...###ccccccv###...",
    "....##vvvvvvv##....",
    "......#######......",
  ].join("/"),
  note: [
    ".......#####",
    ".......#ppp#",
    ".......#pwr#",
    ".......#pr##",
    ".......#pr#.",
    ".......#pr#.",
    ".......#pr#.",
    ".......#pr#.",
    "...#####pr#.",
    ".##ppppppr#.",
    "#ppwwppprr#.",
    "#pwpppprrr#.",
    "#pppprrrr#..",
    ".#rrrrrr#...",
    "..######....",
  ].join("/"),
  heart: [
    "..####...####..",
    ".#pwpp#.#pppp#.",
    "#pwwppp#pppppr#",
    "#pwppppppppprr#",
    "#ppppppppppprr#",
    "#pppppppppprrr#",
    ".#pppppppprrr#.",
    "..#pppppprrr#..",
    "...#pppprrr#...",
    "....#pprrr#....",
    ".....#prr#.....",
    "......#r#......",
    ".......#.......",
  ].join("/"),
  glint:
    "....w..../....w..../..w.y.w../...yyy.../wwyywyyww/...yyy.../..w.y.w../....w..../....w....",
  spark: "..w../..y../wywyw/..y../..w..",
  rim: ".#######./#wvvvvvw#/#wvwwwvw#/.wwvvvwe./.veeeeev./..wweec..",
  cup: [
    ".....###########.....",
    "..###wwwwwwwwwww###..",
    ".#wwweeeeeeeeeeewww#.",
    "#wwceeevvvvvvveeecew#",
    "#weeevvwwwwwwwvveecw#",
    "#weewvwwvvvvvwwvwecw#",
    "#wwwevvwwwwwwwvveewc#",
    "#ewwwwwevvvvvewwwwcc#",
    "#ceewwwwwwwwwwwwwecc#",
    ".#vveeeeeeeeeeeeccv#.",
    ".#wwvvvvvvvvvvvvvvw#.",
    ".#wwwwwwwwwwwwweeec#.",
    ".#wwwwwwwwwwwweeecc#.",
    "..#wwwwwwwwwweeecc#..",
    "..#ewwwwwwwweeeccc#..",
    "...#eewwwweeeeccc#...",
    "....##eeeeccccc##....",
    "......#wwweecc#......",
    "......#eeeeccc#......",
    ".......#######.......",
  ].join("/"),
  rice: "..###./.#www#/#wwby#/#wby#./.###..",
  coin: ".####./#ywwy#/#ywyy#/#ywyb#/#yyyb#/.####.",
  talk: ".########./#wwwwwwww#/#w#w#w#ww#/#wwwwwwww#/.##ww####./..#w#...../..##......",
  cross: "rr...rr/.rr.rr./..rrr../...r.../..rrr../.rr.rr./rr...rr",
  shield:
    ".....bb...../...bbwwbb.../.bbwwwwwwbb./bwwwbbbbwwwb/bwbb....bbwb/bwb......bwb/bwb......bwb/bwb......bwb/.bwb....bwb./.bwb....bwb./..bwb..bwb../...bwbbwb.../....bwwb..../.....bb.....",
  steam: "..w/.w./w../.w./..w/.w.",
};
const colors: Record<string, string> = {
  "#": ink,
  w: "#fffced",
  y: gold,
  r: "#e63748",
  l: "#74dd99",
  m: "#16614b",
  d: "#0d4035",
  o: "#b56827",
  q: "#ffedbf",
  n: "#201a38",
  Y: "#ffcf59",
  e: "#bacbe0",
  c: "#7c89a4",
  s: "#10344a",
  p: pink,
  b: ice,
  v: "#524699",
};
const tau = 2 * Math.PI;
// Precompute pixel positions for discrete spins. No canvas rotation or smoothing.
type Dot = [number, number, string, number];
const patterns = new Map<string, Dot[]>();
function sprite(
  c: Pen,
  id: keyof typeof art,
  x: number,
  y: number,
  size = 1,
  spin = 0,
) {
  const turn = Math.round(spin * 16) % 16,
    key = id + turn;
  let dots = patterns.get(key);
  if (!dots) {
    dots = [];
    const rows = art[id].split("/"),
      h = rows.length,
      w = rows[0].length;
    const a = (turn * tau) / 16,
      cs = Math.cos(a),
      sn = Math.sin(a),
      r = Math.ceil(Math.hypot(h, w) / 2);
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        const code =
          rows[Math.floor(i * cs - j * sn + h / 2)]?.[
            Math.floor(i * sn + j * cs + w / 2)
          ];
        const last = dots[dots.length - 1];
        if (colors[code]) {
          if (
            last &&
            last[1] === i &&
            last[2] === colors[code] &&
            last[0] + last[3] === j
          )
            last[3]++;
          else dots.push([j, i, colors[code], 1]);
        }
      }
    patterns.set(key, dots);
  }
  // Snap shared pixel edges in device space, including fractional camera zoom.
  const transform = c.getTransform();
  const scaleX = transform.a,
    scaleY = transform.d;
  const step = (size * 74) / 96;
  const left = (u: number) =>
    (Math.round((x + u * step) * scaleX + transform.e) - transform.e) / scaleX;
  const top = (v: number) =>
    (Math.round((y + v * step) * scaleY + transform.f) - transform.f) / scaleY;
  for (const [dx, dy, color, width] of dots) {
    c.fillStyle = color;
    const l = left(dx),
      t = top(dy);
    c.fillRect(l, t, left(dx + width) - l, top(dy + 1) - t);
  }
}
const ranks: Record<string, string> = {
  A: "010101111101101",
  K: "101110100110101",
  "9": "111101111001111",
  "7": "111001010010010",
  "5": "111100111001111",
  "2": "111001111100111",
};
export function accents(
  c: Pen,
  s: Shift,
  age: number,
  reduce: boolean,
  flipped: boolean,
) {
  const a = s.tomo!,
    t = reduce ? 0 : age;
  if (age < 0 || age >= (a.move === "farewell" ? 1.83 : 1.6)) return;
  if (a.guarded(s.time)) {
    sprite(c, "shield", 0, -52, 1.5);
    for (let i = 0; i < 12; i++) {
      const u = (i * tau) / 12 + t * 2;
      sprite(c, "spark", Math.cos(u) * 32, -10 + Math.sin(u) * 36);
    }
  }
  if (a.move === "hair" && age < 1.15) sprite(c, "heart", 23, -43);
  if (a.move === "farewell" && age >= a.duration) sprite(c, "heart", 21, -32);
  if (a.move === "climb" && age > 0.97 && age < 1.16)
    sprite(c, "glint", 16, -38);
  if (a.move === "song" || a.move === "guitar")
    for (let i = 0; i < 3; i++)
      sprite(c, "note", 24 + i * 15, -33 - Math.sin(t * 8 + i) * 10);
  if (a.move === "flirt")
    sprite(
      c,
      a.fired && !a.fans.length ? "cross" : "heart",
      26,
      -38 - Math.sin(t * 7) * 5,
    );
  if (a.move === "toast" && age < 1.36) {
    // Match the rim to the hand in each of the four toast poses.
    const [x, y] = [
      [6, -9],
      [7, -20],
      [28, -24],
      [16, -37],
    ][a.frame(s.time, 0) - 12];
    sprite(c, "rim", x, y, 1);
    if (age > 0.5 && age < 1.22)
      sprite(c, Math.floor(t * 10) % 2 ? "glint" : "spark", x + 9, y - 6);
  }
  if (a.move === "lecture" && age > 0.28)
    sprite(c, "talk", 24, -45 + Math.sin(t * 8) * 2);
  if (a.move !== "poker") return;
  if (flipped) c.scale(-1, 1);
  const hand = a.won ? "AAAKK" : "A9752";
  for (let i = 0; i < 5; i++) {
    const x = i * 14 - 34,
      y = -65 - (a.fired && a.won ? 3 : 0);
    c.fillStyle = ink;
    c.fillRect(x, y, 13, 18);
    c.fillStyle = a.fired ? light : "#72409f";
    c.fillRect(x + 1, y + 1, 11, 16);
    if (!a.fired) {
      sprite(c, "spark", x + 6, y + 9, 1);
      continue;
    }
    c.fillStyle = i % 2 ? "#ba2644" : ink;
    for (let j = 0; j < 15; j++)
      if (ranks[hand[i]][j] === "1")
        c.fillRect(x + 3 + (j % 3) * 2, y + 3 + Math.floor(j / 3) * 2, 2, 2);
    c.fillRect(x + 5, y + 14, 3, 2);
  }
}
const circles = new Map<number, number[][]>();
function ring(c: Pen, m: Point, r: number, f: number, color: string) {
  let points = circles.get(r);
  if (!points) {
    points = [];
    const count = Math.ceil(tau * r);
    for (let i = 0; i < count; i++) {
      const t = (i * tau) / count;
      points.push([Math.round(r * Math.sin(t)), -Math.round(r * Math.cos(t))]);
    }
    circles.set(r, points);
  }
  const x = Math.round(m.x),
    y = Math.round(m.y);
  c.fillStyle = ink;
  for (const [u, v] of points) c.fillRect(x + u - 2, y + v - 2, 4, 4);
  c.fillStyle = color;
  for (let i = 0; i < f * points.length; i++)
    c.fillRect(x + points[i][0] - 1, y + points[i][1] - 1, 2, 2);
  for (let i = 0; i < 4; i++) {
    const [u, v] = points[Math.floor((i * points.length) / 4)];
    sprite(c, "spark", x + u, y + v, 1);
  }
}
export function drawTomoMoves(c: Pen, s: Shift, reduce: boolean) {
  const a = s.tomo!,
    age = s.time - a.start,
    move = a.move;
  if (move === "bike") {
    if (age >= 0 && age < 1 && a.marks.length) {
      const end = a.marks[0];
      for (let j = 1; j <= 12; j++) {
        const k = j / 12;
        sprite(
          c,
          "spark",
          a.from.x + (end.x - a.from.x) * k,
          a.from.y + (end.y - a.from.y) * k + 15,
          1,
        );
      }
    }
    return;
  }
  const windup = Math.min(a.duration, 0.95);
  if (move !== "guitar" && age < a.duration - windup) return;
  if (age < 0 || age >= Math.max(1.85, a.duration + 0.36)) return;
  c.save();
  const f = Math.min(1, move === "guitar" ? age / a.duration : 1 + (age - a.duration) / windup),
    t = reduce ? 0 : age,
    post = age - a.duration;
  if (move === "hair") {
    for (const [i, g] of a.rivals.entries()) {
      if (g.hp > 0)
        sprite(
          c,
          s.time - a.clash < 0.32 ? "glint" : i ? "note" : "heart",
          g.x,
          g.y - 43,
          1.4,
        );
    }
  }
  if (move === "farewell" && a.applied && s.time < a.locked) {
    sprite(c, "heart", s.p.x, s.p.y - 51, 1.4);
    for (let i = 0; i < 6; i++)
      sprite(
        c,
        "spark",
        s.p.x + Math.cos((i * tau) / 6) * 22,
        s.p.y - 9 + Math.sin((i * tau) / 6) * 28,
      );
  }
  for (const g of a.fans)
    if (post >= 0) sprite(c, "heart", g.x, g.y - 40 - (reduce ? 0 : post * 18));
  for (const [i, m] of a.marks.entries()) {
    const color =
      move === "hot"
        ? "#ff603e"
        : move === "bill"
          ? gold
          : move === "lecture"
            ? ice
            : pink;
    if (post >= 0) {
      if (post < 0.36)
        for (let j = 0; j < 8; j++) {
          const theta = (j * tau) / 8,
            d = a.radius * (reduce ? 0.74 : 0.35 + post * 2);
          sprite(
            c,
            post < 0.18 ? "glint" : "spark",
            m.x + d * Math.cos(theta),
            m.y + d * Math.sin(theta),
            1,
          );
        }
      continue;
    }
    ring(c, m, a.radius, f, color);
    const dx = m.x - a.from.x,
      dy = m.y - a.from.y,
      dir = Math.sign(dx) || 1;
    if (move === "quick") {
      if (age < 0.16) continue;
      const k = (age - 0.16) / (a.duration - 0.16);
      sprite(c, "sake", a.from.x + dx * k + dir * 30 * (1 - k),
        a.from.y + dy * k - 35 * (1 - k), 0.85, reduce ? 0 : dir * k * 2);
    } else if (move === "guitar") {
      for (let j = 0; j < 12; j++) {
        const angle = tau * j / 12 + t;
        const radius = a.radius * (reduce ? 0.85 : f);
        sprite(c, "note", m.x + Math.cos(angle) * radius, m.y + Math.sin(angle) * radius);
      }
    } else if (move === "toast" || move === "lecture") {
      const toast = move === "toast";
      for (let j = 0; j < 3; j++) {
        const k = (age - 0.18 - j * 0.095) / 0.58;
        if (k < 0 || k > 1) continue;
        sprite(
          c,
          toast ? "cup" : "rice",
          a.from.x + dir * 24 + (dx - dir * 24) * k,
          a.from.y -
            25 +
            dy * k -
            (reduce ? 0 : Math.sin(k * Math.PI) * (16 + j * 11)),
          1,
          toast ? 0 : t,
        );
      }
    } else if (move === "bill") {
      const k = Math.min(1, Math.max(0, (age - 0.24 - i * 0.12) / 0.38));
      if (k > 0)
        sprite(
          c,
          "bill",
          m.x,
          m.y - 16 - (reduce ? 0 : Math.round(26 * (1 - k))),
          1,
        );
      if (k === 1) sprite(c, "spark", m.x + 12, m.y - 35, 1);
    } else if (move === "sake" || move === "hot" || move === "kick") {
      const kick = move === "kick",
        k = kick ? Math.max(0, (age - 0.55) / 0.4) : f;
      const foot = kick
        ? dir * (14 + 30 * Math.min(1, age / 0.55)) * (1 - k)
        : 0;
      const x = a.from.x + dx * k + foot,
        y =
          a.from.y +
          dy * k -
          21 * (1 - k) +
          (kick
            ? (Math.sin(Math.PI * Math.min(1, age / 0.55)) * 16 - 10) * (1 - k)
            : 0) -
          (reduce ? 0 : Math.sin(Math.PI * k) * (kick ? 14 : 52));
      sprite(
        c,
        move,
        x,
        y,
        kick && age < 0.17 ? 0.65 : 1,
        reduce
          ? 0
          : kick
            ? k * 1.5
            : Math.sin(k * Math.PI * 2) * (move === "hot" ? 0.06 : 0.13),
      );
      if (move === "hot")
        for (let j = 0; j < 3; j++)
          sprite(
            c,
            "steam",
            x - 6 + j * 6,
            y - 16 - Math.sin(t * 12 + j) * 3,
            1,
          );
    }
  }
  if (post >= 0 && a.applied) {
    const x = s.p.x,
      y = s.p.y - 48;
    if (move === "lecture")
      for (let j = 0; j < 3; j++)
        sprite(
          c,
          "spark",
          x + Math.cos(t * 9 + (j * tau) / 3) * 16,
          y + Math.sin(t * 9 + (j * tau) / 3) * 6,
          1,
        );
    if (move === "toast") sprite(c, "cup", x, y - 3, 1);
    if (move === "bill")
      for (let j = 0; j < a.charged; j++)
        sprite(c, "coin", x + (j - 1) * 15, y - (reduce ? 0 : post * 25));
  }
  c.restore();
}
export { sprite as drawTomoProp };

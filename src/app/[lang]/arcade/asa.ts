import type { Shift, Guest, Point } from "./game";
import { acoustic, kawaMenu } from "./kawa";
import { pixelItem } from "./itemArt";
export const vinyl = acoustic + kawaMenu.length,
  serve = vinyl + 1,
  smash = vinyl + 2,
  electric = vinyl + 3;
export const asaMenu = [
  [
    "回転数、落とすよ",
    "Slow spin",
    "レコードの溝の中にいる客を減速。強化で範囲拡大",
    "Slow guests inside the grooves. Upgrades widen the record.",
  ],
  [
    "横回転サーブ",
    "Sidespin serve",
    "白球が客から客へ跳ねる。強化でラリーが続く",
    "Bounce a ball between guests. Each level adds a return.",
  ],
  [
    "飛び込みスマッシュ",
    "Jump smash",
    "跳び上がって一直線に打ち抜く。減速中の客に威力アップ",
    "Leap and drive through a line of guests. Bonus against slowed guests.",
  ],
  [
    "締切前の作曲",
    "Deadline riff",
    "座ってエレキを速弾き。音を重ねて周囲を連続攻撃",
    "Sit and shred a rapid riff that hits nearby guests repeatedly.",
  ],
] as const;
export const suzu = pixelItem(
  [
    ".##########.",
    "#wwwwwwwwww#",
    "#cbwwccwwbc#",
    "#bwwccwwccb#",
    "#cbbwccwbbc#",
    "#wbyyybbayb#",
    "#wywbyyywab#",
    ".#wybaaaab#.",
    ".#cyyayyab#.",
    ".#wbaaaaab#.",
    ".#cwwwwwbc#.",
    ".#bbbbbbbb#.",
    "..########..",
  ],
  {
    "#": "#192041",
    c: "#81d2ef",
    w: "#fffef1",
    b: "#4a8ab3",
    a: "#ac5820",
    y: "#ffbf56",
  },
);
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const lines = [
  ["声量と説得力、別だよ。", "Volume isn’t an argument."],
  ["それ、サビ待ち？", "Still waiting for the chorus?"],
  ["今の、二回目。", "You said that already."],
] as const;
export class Asa {
  next = [0, 0, 0, 0];
  action = -1;
  start = -10;
  end = 0;
  beat = 0;
  face = 1;
  spinEnd = 0;
  duetEnd = 0;
  glareEnd = 0;
  trail: { a: Point; b: Point; time: number; fast: boolean }[] = [];
  last?: Point;
  hits = new Set<Guest>();
  radius(s: Shift) {
    return 100 + s.upgrades[vinyl] * 24;
  }
  slow(s: Shift, d: number, boss: boolean) {
    return s.time < this.spinEnd && d <= this.radius(s)
      ? boss
        ? 0.78
        : 0.42
      : 1;
  }
  glare(s: Shift) {
    this.glareEnd = s.time + 1.6;
    s.night.announce(s, lines[(s.spotlight.count - 1) % lines.length]);
  }
  duet(s: Shift, source: number, beat: number) {
    this.duetEnd = s.time + 0.51;
    const p = s.p;
    s.fx(p, 230, beat % 2 ? "#ffd378" : "#54edff", "♫", 0.44);
    s.sound(beat % 2 ? "strum" : "electric");
    for (const a of s.guests)
      if (a.hp > 0 && dist(p, a) < 230 + a.r)
        s.damage(a, s.power * (beat === 9 ? 2.7 : 1.24), source);
  }
  tick(s: Shift, source: number) {
    const t = s.time,
      p = s.p;
    if (this.trail.length)
      this.trail = this.trail.filter((v) => t - v.time < 0.23);
    if (t < this.duetEnd || t < this.glareEnd || t < s.spotlight.cutUntil)
      return;
    if (t >= this.end) {
      this.action = -1;
      for (let offset = 0; offset < 4; offset++) {
        const i = (this.turn + offset) % 4,
          lv = s.upgrades[vinyl + i];
        if (
          !lv ||
          t < this.next[i] ||
          !s.guests.some(
            (a) =>
              a.hp > 0 && dist(a, p) < [this.radius(s), 240, 300, 160][i] + a.r,
          )
        )
          continue;
        this.turn = (i + 1) % 4;
        this.start = t;
        this.end = t + [0.54, 0.78, 0.69, 1.13][i];
        this.next[i] = t + [7, 3.2, 4.3, 5][i] - 0.22 * lv;
        this.action = i;
        this.beat = 0;
        this.face = s.face;
        this.hits.clear();
        this.last = undefined;
        if (i === 0) {
          this.spinEnd = t + 3.6;
          s.sound("mix");
          s.fx(p, this.radius(s), "#74eaff", "33⅓", 0.6);
        }
        break;
      }
    }
    if (this.action < 0) return;
    const i = this.action,
      age = t - this.start,
      lv = s.upgrades[vinyl + i];
    if (i === 3 && this.beat < 8 && age >= this.beat * 0.135) {
      this.beat++;
      if (this.beat % 2) s.sound("electric");
      s.fx(p, 85 + lv * 25, "#64fbe4", "♪", 0.22);
      for (const a of s.guests)
        if (a.hp > 0 && dist(a, p) < 85 + lv * 25 + a.r)
          s.damage(a, s.power * (0.22 + 0.075 * lv), source + i);
    }
    if (i !== 1 && i !== 2) return;
    const fast = i === 2;
    if (
      fast
        ? this.beat > 0 || age < 0.36
        : this.beat >= lv + 1 || age < 0.24 + this.beat * 0.14
    )
      return;
    const origin = this.last ?? p;
    let target: Guest | undefined,
      nearest = fast ? 330 : this.last ? 150 : 270;
    for (const a of s.guests) {
      if (a.hp <= 0 || this.hits.has(a)) continue;
      const d = dist(a, origin);
      if (d < nearest) {
        target = a;
        nearest = d;
      }
    }
    if (!target) return;
    if (!this.beat) this.face = target.x >= p.x ? 1 : -1;
    this.beat++;
    const dx = (target.x - origin.x) / (nearest || 1),
      dy = (target.y - origin.y) / (nearest || 1);
    const to = fast
      ? { x: p.x + dx * 330, y: p.y + dy * 330 }
      : { x: target.x, y: target.y };
    this.trail.push({ a: { x: origin.x, y: origin.y }, b: to, time: t, fast });
    this.last = to;
    s.sound(fast ? "smash" : "ping");
    if (!fast) {
      this.hits.add(target);
      s.damage(target, s.power * (1 + 0.22 * lv), source + i);
      return;
    }
    s.fx(target, 38, "#ffb237", "", 0.28);
    for (const a of s.guests) {
      const x = a.x - p.x,
        y = a.y - p.y,
        dot = x * dx + y * dy;
      if (
        a.hp > 0 &&
        dot >= 0 &&
        dot <= 330 &&
        Math.abs(x * dy - y * dx) < a.r + 14 + 3 * lv
      )
        s.damage(
          a,
          s.power *
            (2 + 0.5 * lv) *
            (this.slow(s, dist(a, p), false) < 1 ? 1.5 : 1),
          source + i,
        );
    }
  }
  turn = 0;
  pose(s: Shift, reduce: boolean) {
    const t = s.time,
      a = t - this.start;
    if (t < this.glareEnd) return 6;
    if (t < this.duetEnd || (this.action === 3 && t < this.end))
      return reduce ? 13 : 12 + [0, 1, 2, 3, 2, 1][Math.floor(t * 14) % 6];
    if (t < this.end)
      return [7, a < 0.2 ? 8 : 9, a < 0.36 ? 10 : 11][this.action];
    return s.spotlight.active
      ? 6
      : s.throwing > 0
        ? 5
        : s.moving
          ? Math.floor(s.stride * 0.7) % 4
          : 4;
  }
}
export function grooves(
  c: CanvasRenderingContext2D,
  s: Shift,
  reduce: boolean,
) {
  const k = s.asa;
  if (s.time >= k.spinEnd) return;
  c.save();
  c.translate(s.p.x, s.p.y);
  const r = k.radius(s);
  c.fillStyle = "#19154335";
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  if (!reduce) c.rotate(s.time * 2);
  c.strokeStyle = "#43edffa0";
  c.lineWidth = 2;
  for (const size of [r, r - 6, r - 12, r * 0.38]) {
    c.beginPath();
    c.arc(0, 0, size, 0, Math.PI * 2);
    c.stroke();
  }
  c.strokeStyle = "#eaffff";
  c.lineWidth = 4;
  c.beginPath();
  c.arc(0, 0, r - 5, 0.1, 0.6);
  c.stroke();
  c.restore();
}
// Serve, smash, then the four seated guitar frames.
const skillSizes = [102, 80, 78, 78, 68, 68, 68, 68];
export function drawAsa(
  c: CanvasRenderingContext2D,
  s: Shift,
  img: HTMLImageElement,
  kawa: HTMLImageElement,
  reduce: boolean,
) {
  const k = s.asa,
    t = s.time,
    p = s.p,
    frame = k.pose(s, reduce);
  function actor(
    sheet: HTMLImageElement,
    f: number,
    x: number,
    y: number,
    face: number,
  ) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(face, 1);
    // The atlas fits each pose to its cell, including the waist-up DJ pose.
    // Register on the idle feet (row 62) and match the idle head height.
    if (sheet === img && (f === 6 || f === 7)) {
      // Keep the standing legs under the glasses gesture and the turntable.
      c.drawImage(sheet, 0, 64 + 34, 64, 30, -37, -9, 74, 35);
      if (f === 6) c.drawImage(sheet, 128, 64, 64, 42, -28, -47, 56, 39);
      else c.drawImage(sheet, 192, 64, 64, 64, -19, -41, 46, 46);
    } else {
      const size = sheet === img && f >= 8 ? skillSizes[f - 8] : 74;
      c.drawImage(
        sheet,
        (f % 4) * 64,
        Math.floor(f / 4) * 64,
        64,
        64,
        -Math.round(size / 2),
        24 - Math.round((size * 62) / 64),
        size,
        size,
      );
    }
    c.restore();
  }
  if (t < k.duetEnd)
    actor(kawa, 8 + (reduce ? 0 : Math.floor(t * 8) % 2), p.x - 52, p.y - 4, 1);
  const jump =
    !reduce && frame === 10
      ? Math.sin((Math.PI * (t - k.start)) / 0.36) * 24
      : 0;
  actor(img, frame, p.x, p.y - jump, t < k.end ? k.face : s.face);
  for (const v of k.trail) {
    const age = (t - v.time) / 0.23;
    c.save();
    c.globalAlpha = 1 - age;
    c.strokeStyle = v.fast ? "#fc542e" : "#1ac7f0";
    c.lineWidth = v.fast ? 7 : 3;
    c.beginPath();
    c.moveTo(v.a.x, v.a.y);
    c.lineTo(v.b.x, v.b.y);
    c.stroke();
    c.strokeStyle = "#fffbd9";
    c.lineWidth = 2;
    c.stroke();
    const f = Math.min(1, age * 2);
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(
      v.a.x + (v.b.x - v.a.x) * f,
      v.a.y + (v.b.y - v.a.y) * f,
      5,
      0,
      Math.PI * 2,
    );
    c.fill();
    c.restore();
  }
}

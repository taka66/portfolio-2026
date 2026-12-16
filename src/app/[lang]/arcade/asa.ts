import type { Shift, Guest, Point } from "./game";
import { acoustic, kawaMenu } from "./kawa";
import { pixelItem } from "./itemArt";
export const vinyl = acoustic + kawaMenu.length,
  serve = vinyl + 1,
  smash = vinyl + 2,
  electric = vinyl + 3,
  curry = vinyl + 4,
  biryani = vinyl + 5;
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
    "打球を追って自動で飛び込む。減速中の客に威力アップ",
    "Automatically lunge after a piercing smash. Bonus against slowed guests.",
  ],
  [
    "締切前の作曲",
    "Deadline riff",
    "通常はエレキ。密集時はドラムで足止め、ボスにはベース、遠くには鍵盤",
    "Play guitar, stun crowds on drums, hit bosses with bass or reach distant guests with keys.",
  ],
  [
    "激辛カレー",
    "Extra hot curry",
    "ひと口で全身から火が噴き出す。近づいた客にも燃え移る",
    "One bite sets you ablaze. Ignite nearby guests without losing HP.",
  ],
  [
    "自家製ビリヤニ",
    "House biryani",
    "食べた客が味方になり、7秒間一緒に戦う。強化すると人数が増える",
    "Win over ordinary guests with biryani. They fight alongside you for 7 seconds.",
  ],
] as const;
export const asaPaths = [
  {
    key: "rally",
    id: serve,
    name: ["卓球の鬼", "Rally ace"],
    effect: [
      "7秒以内に返球をつなぐと加速。6ヒットごとに分身2人が交差スマッシュ",
      "Chain hits within 7s to speed up. Every sixth hit calls two clones for a cross smash.",
    ],
    skills: [serve, smash],
  },
  {
    key: "band",
    id: electric,
    name: ["天才作曲家", "One-man band"],
    effect: [
      "演奏ごとに最大3回まで重ね録り。移動中も残響が周囲を追撃",
      "Layer up to three takes. Echoes follow you and strike nearby guests.",
    ],
    skills: [electric, vinyl],
  },
  {
    key: "spice",
    id: biryani,
    name: ["スパイスの魔術師", "Spice wizard"],
    effect: [
      "ビリヤニの仲間が2人増加。激辛カレーを食べると仲間の周りにも炎",
      "Recruit two extra diners. Eat hot curry to surround every ally with fire.",
    ],
    skills: [curry, biryani],
  },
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
const impact = 0.36;
const dashTime = 0.24;
const dashDistance = 90;
// Rows 0–2 are in asa-band. Guitar uses the original seated animation.
const instruments = {
  guitar: { row: -1, color: "#64fbe4", sound: "electric" },
  bass: { row: 0, color: "#ffbf4c", sound: "asaBass" },
  drums: { row: 1, color: "#ff6464", sound: "asaDrum" },
  keys: { row: 2, color: "#c797ff", sound: "asaKeys" },
} as const;
type Instrument = keyof typeof instruments;
export class Asa {
  path?: (typeof asaPaths)[number];
  rally = 0;
  private rallyUntil = 0;
  clones: Point[] = [];
  cloneStart = -1;
  layers = 0;
  instrument: Instrument = "guitar";
  bandUntil = 0;
  private bandBeat = 0;
  get extraDiners() {
    return this.path?.key === "spice" ? 2 : 0;
  }
  private returnBall(s: Shift, source: number, target: Point) {
    this.rallyUntil = s.time + 7;
    if (++this.rally < 6) {
      s.fx(target, 18, "#68eaff", this.rally + "/6", 0.32);
      return;
    }
    this.rally = 0;
    this.cloneStart = s.time;
    this.clones = [-1, 1].map((side) => ({
      x: s.p.x + side * 56,
      y: s.p.y - 28,
    }));
    const hit = new Set<Guest>();
    for (const a of this.clones) {
      const d = dist(a, target) || 1;
      const dx = (target.x - a.x) / d,
        dy = (target.y - a.y) / d;
      this.trail.push({
        a,
        b: { x: target.x + dx * 105, y: target.y + dy * 105 },
        time: s.time,
        fast: true,
      });
      for (const g of s.guests) {
        if (hit.has(g) || g.hp <= 0) continue;
        const x = g.x - a.x,
          y = g.y - a.y,
          along = x * dx + y * dy;
        if (
          along >= 0 &&
          along <= d + 105 &&
          Math.abs(x * dy - y * dx) < g.r + 23
        ) {
          hit.add(g);
          s.damage(g, s.power * (2.5 + 0.5 * s.upgrades[smash]), source);
        }
      }
    }
    s.fx(target, 60, "#ffd362", "CROSS!", 0.4);
    s.sound("smash");
  }
  // Pick once per phrase so a moving guest cannot cause pose flicker.
  private startRiff(s: Shift) {
    let close = 0,
      nearest = Infinity,
      boss = false;
    for (const g of s.guests) {
      if (g.hp <= 0) continue;
      const d = dist(g, s.p) - g.r;
      nearest = Math.min(nearest, d);
      if (d <= 80) close++;
      if (g.kind === 4 && d <= 160) boss = true;
    }
    this.instrument =
      close >= 3 ? "drums" : boss ? "bass" : nearest > 100 ? "keys" : "guitar";
    const { color } = instruments[this.instrument];
    s.fx(s.p, 60, color, this.instrument.toUpperCase(), 0.55);
    if (this.path?.key !== "band") return;
    this.layers = Math.min(3, this.layers + 1);
    this.bandUntil = s.time + 2.4;
    this.bandBeat = 0;
  }
  private playBand(s: Shift, source: number) {
    if (
      s.time >= this.bandUntil ||
      s.time < this.bandUntil - 2.4 + this.bandBeat * 0.3
    )
      return;
    const beat = this.bandBeat++;
    // Preserve the old per-phrase damage totals (2, 3.6, 5.4) without
    // stacking two overlapping attacks or drawing extra performers.
    if (this.layers === 1 && beat % 2) return;
    const power = this.layers === 1 ? 0.5 : this.layers === 2 ? 0.45 : 0.675;
    const radius = this.instrument === "keys" ? 170 : 96;
    s.fx(s.p, radius, instruments[this.instrument].color, "♫", 0.29);
    for (const g of s.guests)
      if (g.hp > 0 && dist(g, s.p) <= radius + g.r)
        s.damage(g, s.power * power, source);
  }
  private aim = { x: 1, y: 0 };
  private dash?: { start: number; progress: number };
  // Integrate the easing curve in game time so frame rate and hit stop
  // don't change the travel distance. The normal movement pass handles walls.
  smashStep(time: number) {
    if (!this.dash) return;
    const t = Math.min(1, (time - this.dash.start) / dashTime);
    const progress = 1 - (1 - t) ** 2;
    const step = dashDistance * (progress - this.dash.progress);
    this.dash.progress = progress;
    if (t >= 1) this.dash = undefined;
    return { x: this.aim.x * step, y: this.aim.y * step };
  }
  private lineUp(p: Point, target: Point) {
    const d = dist(target, p);
    this.aim = d
      ? { x: (target.x - p.x) / d, y: (target.y - p.y) / d }
      : { x: this.face, y: 0 };
    if (this.aim.x) this.face = Math.sign(this.aim.x);
  }
  private smash(s: Shift, source: number, lv: number) {
    const { x: dx, y: dy } = this.aim;
    const p = s.p;
    this.beat++;
    this.dash = { start: s.time, progress: 0 };
    s.face = this.face;
    this.trail.push({
      a: { ...p },
      b: { x: p.x + dx * 330, y: p.y + dy * 330 },
      time: s.time,
      fast: true,
    });
    s.sound("smash");
    for (const a of s.guests) {
      const x = a.x - p.x,
        y = a.y - p.y,
        dot = x * dx + y * dy;
      if (
        a.hp > 0 &&
        dot >= 0 &&
        dot <= 330 &&
        Math.abs(x * dy - y * dx) < a.r + 14 + 3 * lv
      ) {
        const bonus = this.slow(s, dist(a, p), false) < 1 ? 1.5 : 1;
        s.damage(a, s.power * (2 + 0.5 * lv) * 1.15 * bonus, source);
      }
    }
  }
  next = [0, 0, 0, 0];
  nextCurry = 0;
  nextBiryani = 0;
  hotUntil = 0;
  mealStart = 0;
  mealUntil = 0;
  meal = curry;
  heatRadius(s: Shift) {
    return 55 + 15 * s.upgrades[curry];
  }
  private cook(s: Shift, source: number) {
    const t = s.time,
      p = s.p;
    const spice = s.upgrades[curry],
      portions = s.upgrades[biryani]
        ? s.upgrades[biryani] + this.extraDiners
        : 0;
    if (
      (!spice && !portions) ||
      t < this.mealUntil ||
      t < this.end ||
      t < this.duetEnd ||
      t < this.glareEnd ||
      t < s.spotlight.cutUntil
    )
      return;
    if (
      portions &&
      t >= this.nextBiryani &&
      s.traits.buddies.length < portions
    ) {
      const diners = s.guests
        .filter(
          (a) =>
            a.hp > 0 &&
            a.kind !== 4 &&
            !a.vip &&
            a.role === undefined &&
            dist(a, p) <= 180,
        )
        .sort((a, b) => dist(a, p) - dist(b, p))
        .slice(0, portions - s.traits.buddies.length);
      if (diners.length) {
        this.meal = biryani;
        this.mealStart = t;
        this.mealUntil = t + 0.85;
        this.nextBiryani = t + (this.extraDiners ? 7 : 10);
        s.sound("stir");
        for (const a of diners) {
          a.hp = 0; // Leave the hostile roster without awarding a KO or XP.
          s.traits.addBuddy(s, a, source + 5);
        }
        s.fx(diners[0], 36, "#ffca53", "うまっ！", 0.48);
        return;
      }
    }
    if (
      spice &&
      t >= this.nextCurry &&
      s.guests.some((a) => a.hp > 0 && dist(a, p) < 150)
    ) {
      this.meal = curry;
      this.mealStart = t;
      this.mealUntil = t + 0.62;
      this.hotUntil = t + 2.6 + 0.4 * spice;
      this.nextCurry = t + 7;
      s.sound("stir");
      s.fx({ ...p, y: p.y - 32 }, 12, "#ff8424", "HOT!", 0.45);
    }
  }
  action = -1;
  start = -10;
  end = 0;
  beat = 0;
  face = 1;
  spinEnd = 0;
  duetEnd = 0;
  duetFinale = -Infinity;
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
    if (beat === 0) this.duetFinale = -Infinity;
    if (beat === 8 && s.upgrades[vinyl] >= 3 && s.upgrades[electric] >= 3)
      this.duetFinale = s.time + 0.25;
    if (beat === 9 && s.time - this.duetFinale < 0.75) {
      s.floor.burst(s, s.p, 230, 2.5, "LAST CHORD!", "#5dfbe0", source);
      s.sound("mvEnd");
    }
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
    if (t >= this.rallyUntil) this.rally = 0;
    this.playBand(s, source + 3);
    this.cook(s, source);
    if (t < this.hotUntil) {
      for (const a of s.guests)
        if (
          a.hp > 0 &&
          (dist(a, p) <= this.heatRadius(s) + a.r ||
            (this.extraDiners &&
              s.traits.buddies.some(
                (b) => b.until > t && dist(a, b) <= 48 + a.r,
              )))
        )
          s.ignite(a, source + 4);
    }
    if (this.trail.length)
      this.trail = this.trail.filter((v) => t - v.time < 0.23);
    if (
      t < this.mealUntil ||
      t < this.duetEnd ||
      t < this.glareEnd ||
      t < s.spotlight.cutUntil
    )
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
        if (i === 3) this.startRiff(s);
        if (i === 2) {
          // Keep a direction even when another attack clears the lane mid-jump.
          const nearest = s.guests
            .filter((a) => a.hp > 0)
            .reduce((a, b) => (dist(a, p) <= dist(b, p) ? a : b));
          this.lineUp(p, nearest);
        }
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
      const { color, sound } = instruments[this.instrument];
      if (this.beat % 2) s.sound(sound);
      const radius = Math.max(
        85 + lv * 25,
        this.instrument === "keys" || this.instrument === "bass" ? 160 : 0,
      );
      s.fx(p, radius, color, "♪", 0.22);
      for (const a of s.guests) {
        if (a.hp <= 0 || dist(a, p) > radius + a.r) continue;
        if (this.instrument === "drums" && a.kind !== 4 && this.beat % 4 === 1)
          a.dazed = Math.max(a.dazed, 0.28);
        const bonus = this.instrument === "bass" && a.kind === 4 ? 1.25 : 1;
        s.damage(a, s.power * (0.22 + 0.075 * lv) * bonus, source + i);
      }
    }
    if (i !== 1 && i !== 2) return;
    const fast = i === 2;
    if (
      fast
        ? this.beat > 0 || age < impact
        : this.beat >= lv + 1 ||
          (this.path?.key === "rally" && this.beat
            ? t < this.nextReturn
            : age < 0.24 + this.beat * 0.14)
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
    if (fast) {
      if (target) {
        this.lineUp(p, target);
        s.fx(target, 38, "#ffb237", "", 0.28);
      }
      this.smash(s, source + i, lv);
      return;
    }
    if (!target) return;
    if (!this.beat) this.face = target.x >= p.x ? 1 : -1;
    this.beat++;
    const to = { x: target.x, y: target.y };
    this.trail.push({ a: { ...origin }, b: to, time: t, fast: false });
    this.last = to;
    s.sound("ping");
    this.hits.add(target);
    s.damage(target, s.power * (1 + 0.22 * lv), source + i);
    if (this.path?.key === "rally") this.returnBall(s, source + i, to);
    this.nextReturn = t + 0.14 - this.rally * 0.015;
  }
  private nextReturn = 0;
  turn = 0;
  pose(s: Shift, reduce: boolean) {
    const t = s.time,
      a = t - this.start;
    if (t < this.glareEnd) return 6;

    if (t < this.duetEnd || (this.action === 3 && t < this.end))
      return reduce ? 13 : 12 + [0, 1, 2, 3, 2, 1][Math.floor(t * 14) % 6];
    if (t < this.end && this.action === 2) {
      if (reduce) return a < impact ? 17 : 20;
      return (
        16 +
        (a < impact
          ? Math.floor((a * 4) / impact)
          : a < impact + 0.08
            ? 4
            : a < impact + 0.18
              ? 5
              : a < impact + dashTime
                ? 6
                : 7)
      );
    }
    if (t < this.end) return this.action === 0 ? 7 : a < 0.2 ? 8 : 9;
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
export function drawAsa(
  c: CanvasRenderingContext2D,
  s: Shift,
  img: HTMLImageElement,
  kawa: HTMLImageElement,
  kitchen: HTMLImageElement,
  smashSheet: HTMLImageElement,
  bandSheet: HTMLImageElement,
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
    const cell = sheet.naturalWidth / 4;
    c.drawImage(
      sheet,
      (f % 4) * cell,
      Math.floor(f / 4) * cell,
      cell,
      cell,
      -37,
      -48,
      74,
      74,
    );
    c.restore();
  }
  if (t - k.cloneStart < 0.36) {
    c.save();
    c.globalAlpha = 0.75;
    for (const [i, a] of k.clones.entries())
      actor(
        smashSheet,
        reduce ? 4 : 4 + Math.floor((t - k.cloneStart) / 0.12),
        a.x,
        a.y,
        i === 0 ? 1 : -1,
      );
    c.restore();
  }
  if (t < k.mealUntil && t >= k.duetEnd && t >= k.glareEnd) {
    const progress = (t - k.mealStart) / (k.mealUntil - k.mealStart);
    const frame = reduce ? 2 : Math.min(3, Math.floor(progress * 4));
    actor(kitchen, (k.meal === curry ? 0 : 4) + frame, p.x, p.y, s.face);
    return;
  }
  if (t < k.duetEnd)
    actor(kawa, 8 + (reduce ? 0 : Math.floor(t * 8) % 2), p.x - 52, p.y - 4, 1);
  const row = instruments[k.instrument].row;
  if (frame >= 12 && frame < 16 && t >= k.duetEnd && row >= 0) {
    const pose = reduce ? 0 : Math.floor((t - k.start) / 0.15) % 4;
    actor(bandSheet, row * 4 + pose, p.x, p.y, k.face);
  } else if (frame >= 16) {
    const flight = Math.max(0, Math.min(1, (t - k.start - 0.16) / 0.4));
    const jump = reduce ? 0 : 4 * flight * (1 - flight) * 20;
    c.save();
    c.fillStyle = "#1c102860";
    c.beginPath();
    c.ellipse(p.x, p.y + 16, 18 - jump * 0.3, 4, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
    actor(smashSheet, frame - 16, p.x, p.y - jump, k.face);
  } else actor(img, frame, p.x, p.y, t < k.end ? k.face : s.face);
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

import { drawMurmur } from "./murmurText";
import { Reels } from "./reels";
import type { Guest, Point, Shift } from "./game";
import { djMenu, djSource, sway } from "./djSkills";
import { projectile } from "./projectiles";

export const looks = [
  ["staff-floor", "黒T", "Band tee"],
  ["staff-denim", "白ワンピ＋デニム", "Dress & jeans"],
  ["staff-cap", "ブルゾン＋帽子", "Jacket & cap"],
] as const;
export type StaffLook = (typeof looks)[number][0];
export function readLook(value: string | null): StaffLook {
  return looks.find(([id]) => id === value)?.[0] ?? looks[0][0];
}

export const toast = sway + djMenu.length,
  bike = toast + 1,
  shaker = toast + 2,
  mine = toast + 3,
  pachinko = toast + 4,
  boatRace = toast + 5,
  murmur = toast + 6;
export const staffSource = djSource + djMenu.length;
export const staffMenu = [
  [
    "全員イエガー！",
    "Shots for all",
    "乾杯の人数・威力アップ。次の一杯も早くなる",
    "More guests, stronger shots and faster rounds.",
  ],
  [
    "赤い単車",
    "Redline",
    "移動中に加速して体当たり。乗車中は接触ダメージなし",
    "Speed through guests while moving. Ignore contact damage on the bike.",
  ],
  [
    "シェイカー投げ",
    "Shaker toss",
    "銀のシェイカーが客から客へ跳ねる",
    "Bounce a steel shaker from guest to guest.",
  ],
  [
    "私の分も！",
    "One for me too",
    "3人以上で乾杯すると自分も飲んでHP回復",
    "Recover HP after a toast with at least three guests.",
  ],
  [
    "銀玉ラッシュ",
    "Silver rush",
    "7ヒットで大当たり！ 6秒間の確変中は3ヒットで再当選。強化で連鎖数アップ",
    "Hit 7 times for a jackpot. During the next 6s, hit 3 times to win again. Upgrades add bounces.",
  ],
  [
    "全速ターン",
    "Full throttle",
    "最大3艇で2周。万舟券で大波とチップ＋5。2連敗で6秒間ブチギレ、攻撃力1.5倍",
    "Race two laps with up to 3 boats. A long shot pays 5 tips and a tidal wave. Lose twice in a row for 1.5× power for 6s.",
  ],
  [
    "だから社会主義なんだよ",
    "That's why it's socialism",
    "天井を見つめてぼそっと呟き、周囲の客の足を止める。強化で範囲と時間が伸びる",
    "Stare at the ceiling and mutter, stopping nearby guests. Upgrades increase range and duration.",
  ],
] as const;
export const staffPaths = [
  {
    key: "rush",
    id: pachinko,
    name: ["確変の女王", "Jackpot queen"],
    effect: [
      "7ヒットで大当たり。6秒間の確変中は銀玉2ヒットで再当選！",
      "Hit 7 times for a jackpot. During the 6s rush, win again every 2 hits.",
    ],
    skills: [pachinko, shaker],
  },
  {
    key: "tide",
    id: boatRace,
    name: ["水上の女王", "Queen of the waves"],
    effect: [
      "通常の的中でも大波で周囲を攻撃。万舟券なら威力が倍に！",
      "Every winning ticket sends out a wave. A long shot doubles its damage.",
    ],
    skills: [boatRace, bike],
  },
  {
    key: "rounds",
    id: toast,
    name: ["乾杯の音頭", "Toastmaster"],
    effect: [
      "招待範囲が拡大。3人以上を誘うと乾杯時に衝撃波。誘った人数が多いほど広範囲に",
      "Invite guests from farther away. Invite 3+ to trigger a shockwave at cheers. More invites increase its range.",
    ],
    skills: [toast, mine],
  },
] as const;
export const staffIcons = [9, 13, 10, 7];
type Toss = Point & {
  target: Guest;
  seen: Set<Guest>;
  remaining: number;
  age: number;
};
export type Recovery = "ramen" | "nap";
const cutins = [
  ["激アツ！", "HOT!", "あと1発", "One more hit"],
  ["確変突入！", "RUSH!", "3発で再当選", "3 hits to win"],
  ["万舟券！", "LONG SHOT!", "大波 ＋5 TIP", "Wave +5 tips"],
  ["ブチギレ覚醒", "RAGE!", "攻撃力 ×1.5", "Power ×1.5"],
] as const;
type Cue = 0 | 1 | 2 | 3;
type LuckCue = { id: Cue; start: number; end: number };
export class Staff {
  path?: (typeof staffPaths)[number];
  get rushTarget() {
    return this.path?.key === "rush" ? 2 : 3;
  }
  rushUntil = 0;
  rageUntil = 0;
  losses = 0;
  raceTips = 0;
  wave?: Point & { start: number };
  pachinkoCue?: LuckCue;
  raceCue?: LuckCue;
  // A single mobile slot keeps the playfield clear. A win supersedes
  // "one more hit" immediately, even if the warning is still queued.
  mobileCues: LuckCue[] = [];
  private show(t: number, id: Cue) {
    this.mobileCues = this.mobileCues.filter(
      (c) => c.end > t && c.id < 2 !== id < 2,
    );
    const pending = this.mobileCues[0];
    if (pending && pending.start > t) {
      pending.start = t;
      pending.end = t + 1.6;
    }
    const start = pending?.end ?? t;
    this.mobileCues.push({ id, start, end: start + 1.6 });
    const cue = { id, start: t, end: t + (id === 0 ? 0.58 : 1.25) };
    if (id < 2) this.pachinkoCue = cue;
    else this.raceCue = cue;
  }
  private settleRace(s: Shift) {
    const roll = s.random();
    if (roll < 0.5) {
      this.losses = 0;
      const longShot = roll < 0.15;
      if (longShot || this.path?.key === "tide") {
        this.raceTips += longShot ? 5 : 1;
        this.wave = { ...s.p, start: s.time };
        if (longShot) this.show(s.time, 2);
        s.floor.burst(
          s,
          s.p,
          290,
          longShot ? 4 : 2,
          longShot ? "+5 TIP" : "+1 TIP",
          "#53eaff",
          staffSource + 5,
        );
        s.sound(longShot ? "jackpot" : "bell");
      } else {
        this.raceTips++;
        s.fx(s.p, 80, "#ffe36c", "+1 TIP", 0.8);
        s.sound("bell");
      }
    } else if (++this.losses === 2) {
      this.losses = 0;
      this.rageUntil = s.time + 6;
      this.show(s.time, 3);
      if (!this.invited.length) this.nextRound = s.time;
      s.floor.burst(s, s.p, 165, 1.5, "!!", "#ff4261", staffSource + 5);
      s.sound("smash");
    } else {
      s.fx(s.p, 60, "#ff7a90", "MISS 1/2", 0.8);
      s.sound("stop");
    }
  }
  silver?: Toss;
  private nextSilver = 0;
  reels = new Reels();
  silverHits = 0;
  jackpotAt = -10;
  private nextRace = 0;
  raceStart = -10;
  center?: Point;
  boats: (Point & { dir: number })[] = [];
  wake: (Point & { until: number })[] = [];
  private nextWake = 0;
  private waveHits = new Map<Guest, number>();
  private race(s: Shift, lv: number) {
    const t = s.time;
    if (
      t >= this.nextRace &&
      s.guests.some(
        (g) => g.hp > 0 && Math.hypot(g.x - s.p.x, g.y - s.p.y) < 215,
      )
    ) {
      this.center = { ...s.p };
      this.raceStart = t;
      s.cast(staffSource + 5);
      this.nextRace = t + 10;
      this.boats = Array.from({ length: lv }, () => ({ ...s.p, dir: 1 }));
      s.sound("engine");
    }
    const age = t - this.raceStart;
    if (!this.center) return;
    if (age >= 4 && this.boats.length) {
      this.boats = [];
      this.settleRace(s);
    }
    if (age >= 4.55) {
      this.center = undefined;
      this.wake = [];
      this.waveHits.clear();
      return;
    }
    const trail = t >= this.nextWake;
    if (trail) {
      this.nextWake = t + 0.08;
      this.wake = this.wake.filter((w) => w.until > t);
    }
    for (const [i, b] of this.boats.entries()) {
      const a = age * Math.PI + (i * 2 * Math.PI) / this.boats.length;
      b.x = this.center.x + Math.sin(a) * 132;
      b.y = this.center.y + Math.cos(a) * 73;
      b.dir = Math.cos(a) >= 0 ? 1 : -1;
      if (trail) this.wake.push({ x: b.x, y: b.y, until: t + 0.55 });
    }
    for (const g of s.guests) {
      if (g.hp <= 0 || t < (this.waveHits.get(g) ?? 0)) continue;
      const near = (b: Point) => Math.hypot(g.x - b.x, g.y - b.y) < g.r + 23;
      const hit = this.boats.some(near);
      if (!hit && !this.wake.some((w) => w.until > t && near(w))) continue;
      this.waveHits.set(g, t + 0.6);
      if (g.kind !== 4) g.dazed = Math.max(g.dazed, 0.45);
      s.damage(g, s.power * (hit ? 1.8 : 0.48), staffSource + 5);
    }
  }
  private playSilver(s: Shift, dt: number, lv: number) {
    const t = s.time;
    if (!this.silver && t >= this.nextSilver) {
      const seen = new Set<Guest>(),
        target = this.nearest(s, s.p, seen, 300);
      if (!target) return;
      s.cast(staffSource + 4);
      this.nextSilver = t + (t < this.rushUntil ? 1.8 : 3.6);
      this.reels.spin(t, this.silverHits === (t < this.rushUntil ? this.rushTarget : 7) - 1);
      this.silver = { ...s.p, target, seen, age: 0, remaining: 2 + 2 * lv };
    }
    if (!this.silver) return;
    this.advanceToss(s, dt, "silver");
    if (!this.silver) this.reels.finish(t);
  }
  private advanceToss(s: Shift, dt: number, kind: "silver" | "toss") {
    const b = this[kind];
    if (!b) return;
    const silver = kind === "silver",
      speed = silver ? 550 : 490;
    b.age += dt;
    if (b.age > (silver ? 3 : 2.5)) {
      this[kind] = undefined;
      return;
    }
    if (b.target.hp <= 0) {
      const next = this.nearest(s, b, b.seen, 210);
      if (!next) {
        this[kind] = undefined;
        return;
      }
      b.target = next;
    }
    const g = b.target,
      dx = g.x - b.x,
      dy = g.y - b.y,
      d = Math.hypot(dx, dy);
    const step = Math.min(1, (speed * dt) / (d || 1));
    b.x += dx * step;
    b.y += dy * step;
    if (d > g.r + (silver ? 7 : 9) + dt * speed) return;
    b.seen.add(g);
    if (silver) {
      s.damage(g, s.power * 0.88, staffSource + 4);
      s.sound("ping");
      const rush = s.time < this.rushUntil;
      this.silverHits++;
      this.reels.hit(s.time, (rush ? this.rushTarget : 7) - this.silverHits);
      if (!rush && this.silverHits === 6) {
        this.show(s.time, 0);
        s.sound("zing");
      }
      if (this.silverHits >= (rush ? this.rushTarget : 7)) {
        if (!rush) {
          this.rushUntil = s.time + 6;
          this.nextSilver = Math.min(this.nextSilver, s.time + 1.8);
          this.show(s.time, 1);
        }
        this.silverHits = 0;
        this.jackpotAt = s.time;
        s.floor.burst(s, g, 195, 3.5, "777", "#ffd747", staffSource + 4);
        s.sound("jackpot");
      }
    } else {
      s.damage(g, s.power * (0.95 + 0.2 * s.upgrades[shaker]), staffSource + 2);
      s.sound("glass");
    }
    const next =
      --b.remaining > 0
        ? this.nearest(s, b, b.seen, silver ? 210 : 172)
        : undefined;
    if (next) b.target = next;
    else this[kind] = undefined;
  }
  recovery?: Recovery;
  outfitRow = 0;
  spent = false;
  remaining = 0;
  beginRecovery(s: Shift) {
    this.spent = true;
    this.remaining = this.recovery === "ramen" ? 1.55 : 2.25;
    this.riding = false;
    this.rideEnd = 0;
    s.shake = 0;
    s.hurt = 0;
    s.sound(this.recovery === "ramen" ? "bell" : "glass");
  }
  recover(s: Shift, dt: number) {
    const before = this.remaining;
    this.remaining = Math.max(0, before - dt);
    if (before > 0.4 && this.remaining <= 0.4) {
      const ramen = this.recovery === "ramen";
      s.hp = Math.ceil(s.maxHp * (ramen ? 0.5 : 0.8));
      s.hurt = ramen ? 3 : 1.2;
      s.sound("level");
      s.fx(s.p, 96, "#80ffae", "+" + s.hp + " HP", 0.75, "tea");
    }
  }
  nextRound = 0;
  invited: Guest[] = [];
  cheersAt = 0;
  drinkUntil = 0;
  nextRide = 0;
  rideStart = 0;
  rideEnd = 0;
  riding = false;
  bumped = new Set<Guest>();
  nextToss = 0;
  toss?: Toss;
  shotMarks: Point[] = [];
  private nearest(s: Shift, p: Point, seen: Set<Guest>, limit: number) {
    let target: Guest | undefined;
    for (const g of s.guests) {
      if (g.hp <= 0 || seen.has(g)) continue;
      const d = Math.hypot(g.x - p.x, g.y - p.y);
      if (d < limit) {
        limit = d;
        target = g;
      }
    }
    return target;
  }
  murmurAt = -Infinity;
  private nextMurmur = 0;
  private spoken = false;

  murmuring(t: number) {
    return t - this.murmurAt < 2;
  }

  private mutter(s: Shift, level: number) {
    const t = s.time;
    const nearby = (g: Guest) => g.hp > 0 && g.kind !== 4 &&
      Math.hypot(g.x - s.p.x, g.y - s.p.y) <= 140 + 20 * level;
    if (t >= this.nextMurmur && !this.riding && !this.invited.length &&
        t >= this.drinkUntil && t >= this.cheersAt + 0.46 &&
        t >= this.jackpotAt + 1.2 && !s.spotlight.superMove.live(t) &&
        s.guests.some(nearby)) {
      this.murmurAt = t;
      this.nextMurmur = t + 12 - level * 0.6;
      this.spoken = false;
      s.cast(staffSource + murmur - toast);
    }
    if (!this.spoken && this.murmuring(t) && t - this.murmurAt >= 0.5) {
      this.spoken = true;
      for (const g of s.guests) {
        if (!nearby(g)) continue;
        g.dazed = Math.max(g.dazed, 1.35 + 0.25 * level);
        s.fx(g, 12, "#bbcce2", "…", 0.6);
      }
    }
  }

  drive(s: Shift, moving: boolean) {
    const level = s.upgrades[bike],
      t = s.time;
    if (
      level &&
      !s.barSkills.action &&
      !this.murmuring(t) &&
      !s.spotlight.superMove.live(t) &&
      moving &&
      t >= this.drinkUntil &&
      t >= this.cheersAt + 0.46 &&
      t >= this.nextRide &&
      !this.invited.length &&
      s.guests.some(
        (g) => g.hp > 0 && Math.hypot(g.x - s.p.x, g.y - s.p.y) < 210,
      )
    ) {
      this.rideStart = t;
      this.rideEnd = t + 1.35 + level * 0.25;
      s.cast(staffSource + 1);
      this.nextRide = t + 14 - level * 1.25;
      this.bumped.clear();
      s.sound("engine");
    }
    this.riding = t < this.rideEnd;
    return this.riding ? 1.85 + 0.15 * level : 1;
  }
  tick(s: Shift, dt: number) {
    const { p, time: t, upgrades: u } = s;
    while (this.mobileCues.length && this.mobileCues[0].end <= t)
      this.mobileCues.shift();
    if (this.pachinkoCue && t >= this.pachinkoCue.end)
      this.pachinkoCue = undefined;
    if (this.raceCue && t >= this.raceCue.end) this.raceCue = undefined;
    if (u[pachinko]) this.playSilver(s, dt, u[pachinko]);
    if (u[boatRace]) this.race(s, u[boatRace]);
    if (this.riding && s.moving) {
      for (const g of s.guests) {
        if (
          g.hp <= 0 ||
          this.bumped.has(g) ||
          Math.hypot(g.x - p.x, g.y - p.y) > g.r + 29
        )
          continue;
        this.bumped.add(g);
        s.earned["staff-cap"]++;
        s.damage(g, s.power * (2.8 + u[bike] * 0.9), staffSource + 1);
        s.fx(g, 23, "#ffb042", "", 0.18);
      }
    }
    s.barSkills.tick(s, !this.riding && !this.murmuring(t) && !this.invited.length &&
      t >= this.drinkUntil && t >= this.cheersAt + 0.46 && t >= this.jackpotAt + 1.2);
    if (!s.barSkills.action && u[murmur]) this.mutter(s, u[murmur]);
    if (!s.barSkills.action && !this.riding && !this.murmuring(t) && t >= this.nextRound) {
      const radius =
        145 + u[toast] * 16 + (this.path?.key === "rounds" ? 32 : 0);
      this.invited = s.guests
        .filter((g) => g.hp > 0 && Math.hypot(g.x - p.x, g.y - p.y) <= radius)
        .sort(
          (a, b) =>
            Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y),
        )
        .slice(0, 5 + u[toast] * 3);
      if (this.invited.length) {
        s.cast(staffSource);
        this.nextRound = t + 5.4 - 0.5 * u[toast];
        this.cheersAt = t + 0.75;
        for (const g of this.invited)
          if (g.kind !== 4) g.dazed = Math.max(g.dazed, 0.85);
        s.sound("glass");
      }
    }
    if (this.invited.length && t >= this.cheersAt) {
      // The wave counts invitations. Healing and mastery still require live guests.
      const invitedCount = this.invited.length;
      const guests = this.invited.filter((g) => g.hp > 0);
      s.earned["staff-denim"] += guests.length;
      s.spotlight.shots += guests.length;
      s.spotlight.gain(t, guests.length * 2);
      this.shotMarks = guests.map(({ x, y }) => ({ x, y }));
      for (const g of guests)
        s.damage(g, s.power * (1.8 + 0.65 * u[toast]), staffSource);
      this.invited = [];
      if (guests.length) s.sound("cheers");
      if (invitedCount >= 3 && this.path?.key === "rounds")
        s.floor.burst(
          s,
          p,
          215 + 10 * invitedCount,
          1.6,
          "CHEERS!",
          "#ff93bc",
          staffSource,
        );
      if (guests.length >= 3 && u[mine]) {
        s.earned.nap++;
        const before = s.hp;
        s.hp = Math.min(s.maxHp, s.hp + 2 * u[mine]);
        this.drinkUntil = t + 1;
        if (s.hp > before)
          s.fx(p, 36, "#80ffae", "+" + (s.hp - before) + " HP", 0.6, "tea");
      }
    }
    if (u[shaker] && !this.toss && t >= this.nextToss) {
      const seen = new Set<Guest>(),
        target = this.nearest(s, p, seen, 300);
      if (target) {
        this.toss = {
          ...p,
          seen,
          target,
          age: 0,
          remaining: 2 + 2 * u[shaker],
        };
        s.cast(staffSource + 2);
        this.nextToss = t + 4.2 - u[shaker] * 0.35;
        s.sound("throw");
      }
    }
    this.advanceToss(s, dt, "toss");
  }
}

export function tool(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  index: 0 | 1,
  size: number,
  x = 0,
  y = 0,
) {
  c.drawImage(
    sheet,
    index * 32,
    0,
    32,
    32,
    x - size / 2,
    y - size / 2,
    size,
    size,
  );
}
// Same native frame and world scale as Mune. Keep the bike's larger footprint.
const grid = 64;
const standingSize = 74;
const standingTop = -standingSize * 0.64;

export function drawStaff(
  c: CanvasRenderingContext2D,
  s: Shift,
  luck: HTMLImageElement,
  atlas: HTMLImageElement,
  tools: HTMLImageElement,
  props: HTMLImageElement,
  reduce: boolean,
  en: boolean,
  font: string,
  murmurArt?: HTMLImageElement,
  look: StaffLook = "staff-floor",
) {
  const { p, time: t, staff: a } = s,
    delay = t - a.cheersAt;
  if (a.remaining > 0) return;
  const cheers = a.shotMarks.length && delay >= 0 && delay < 0.44;
  for (const g of a.invited) if (g.hp > 0) tool(c, tools, 0, 28, g.x, g.y - 54);
  if (cheers)
    for (const g of a.shotMarks)
      projectile(
        c,
        props,
        "shot",
        40,
        g.x,
        g.y - 51 - (reduce ? 0 : delay * 50),
      );
  if (a.toss) {
    c.save();
    c.translate(a.toss.x, a.toss.y);
    if (!reduce) c.rotate(a.toss.age * 15);
    tool(c, tools, 1, 42);
    c.restore();
  }
  let frame = 4;
  if (a.riding) {
    const age = t - a.rideStart;
    frame = reduce
      ? 13
      : age < 0.14
        ? 12
        : age < 0.36
          ? 15
          : Math.floor(age * 8) % 2
            ? 13
            : 14;
  } else if (s.spotlight.superMove.live(t))
    frame = s.spotlight.superMove.age(t) < 1 ? 5 : 9;
  else if (a.invited.length) frame = delay < -0.32 ? 5 : 8;
  else if (cheers) frame = 9;
  else if (a.drinkUntil > t) frame = 7;
  else if (a.toss && a.toss.age < 0.35) frame = a.toss.age < 0.12 ? 10 : 11;
  else if (s.throwing > 0) frame = 6;
  else if (s.moving) frame = reduce ? 1 : Math.floor(s.stride * 0.72) % 4;
  const size = a.riding ? 100 : standingSize;
  c.save();
  c.translate(Math.round(p.x), Math.round(p.y));
  c.scale(s.face, 1);
  c.fillStyle = "#130d294d";
  c.beginPath();
  c.ellipse(0, a.riding ? 31 : 26, a.riding ? 44 : 21, 5, 0, 0, 2 * Math.PI);
  c.fill();
  if (a.riding && s.moving && !reduce) {
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? "#ffe583" : "#ff503a";
      c.fillRect(-42 - ((i * 11 + t * 120) % 33), 10 + i * 4, 9 + i, 2);
    }
  }
  const quiet = a.murmuring(t);
  const elapsed = t - a.murmurAt;
  // Celebrate at the current player position without affecting movement or hitboxes.
  if (!quiet && !reduce && !a.riding && !s.spotlight.superMove.live(t)) {
    const cue =
      a.raceCue && (!a.pachinkoCue || a.raceCue.start >= a.pachinkoCue.start)
        ? a.raceCue
        : a.pachinkoCue;
    if (cue && t - cue.start < 0.36) {
      const phase = (t - cue.start) / 0.36;
      const lift = Math.sin(phase * Math.PI);
      if (cue.id === 3)
        c.translate(Math.round(3 * Math.sin(phase * Math.PI * 6) * lift), 0);
      else if (cue.id === 0) c.rotate(0.12 * lift);
      else {
        c.translate(0, -Math.round(10 * lift));
        if (!a.invited.length && !cheers && !a.toss)
          frame = phase < 0.35 ? 5 : 9;
      }
    }
  }
  if (s.hurt && Math.sin(t * 38) > 0) c.filter = "brightness(1.65)";
  const age = t - a.jackpotAt;
  if (quiet && murmurArt) {
    const row = looks.findIndex(([id]) => id === look);
    const col = reduce ? 1 : elapsed < 0.16 || elapsed > 1.87 ? 0
      : elapsed >= 0.5 && elapsed < 1.5 && Math.floor(elapsed * 9) % 2 ? 2 : 1;
    c.drawImage(murmurArt, col * grid, row * grid, grid, grid,
      -size / 2, standingTop, size, size);
  } else if (age >= 0 && age < 1.2 && !a.riding && !s.spotlight.superMove.live(t)) {
    // The seated pose includes Megu. Anchor her seat at the player's feet.
    const f = reduce ? 2 : Math.floor(age / 0.3);
    c.drawImage(luck, f * 96, 0, 96, 96, -34, -65, 94, 94);
  } else {
    c.drawImage(
      atlas,
      (frame % 4) * grid,
      Math.floor(frame / 4) * grid,
      grid,
      grid,
      -size / 2,
      a.riding ? 32 - size * 0.94 : standingTop,
      size,
      size,
    );
  }
  c.restore();
  if (quiet && elapsed >= 0.5) {
    if (!en) return drawMurmur(c, p.x, p.y - 53);
    c.save();
    c.textAlign = "center";
    c.font = "13px " + font;
    c.lineWidth = 4;
    c.strokeStyle = "#211d30";
    c.fillStyle = "#e0e5f2";
    const line = "That's why it's socialism…";
    c.strokeText(line, p.x, p.y - 53);
    c.fillText(line, p.x, p.y - 53);
    c.restore();
  } else if (a.invited.length || cheers) {
    c.save();
    c.textAlign = "center";
    c.font = "bold 14px " + font;
    c.lineWidth = 4;
    c.strokeStyle = "#23112f";
    c.fillStyle = cheers ? "#fff59d" : "#fff";
    const line = cheers
      ? en
        ? "CHEERS!"
        : "乾杯！"
      : en
        ? "DRINK FIRST!"
        : "てかまず飲もー";
    c.strokeText(line, p.x, p.y - 53);
    c.fillText(line, p.x, p.y - 53);
    c.restore();
  }
}

export function drawRecovery(
  c: CanvasRenderingContext2D,
  s: Shift,
  recoveryArt: HTMLImageElement,
  atlas: HTMLImageElement,
  reduce: boolean,
  en: boolean,
  font: string,
) {
  const a = s.staff;

  const ramen = a.recovery === "ramen",
    up = a.remaining <= 0.4,
    sip = !ramen && a.remaining > 1.68,
    frame = up ? 3 : ramen ? (reduce ? 1 : Math.floor(a.remaining * 5) % 2) : 2;
  c.save();

  c.textAlign = "center";
  c.font = "bold 14px " + font;
  c.lineWidth = 4;
  c.strokeStyle = "#201632";
  c.fillStyle = up ? "#67ffe2" : "#ffdf83";
  const line = up
    ? en
      ? "BACK!"
      : "復活！"
    : ramen
      ? en
        ? "RAMEN!"
        : "〆のラーメン！"
      : sip
        ? en
          ? "ONE MORE"
          : "一杯だけ…"
        : "Z z z";
  const y = !up && !ramen && !sip ? -24 : -53;
  c.strokeText(line, 0, y);
  c.fillText(line, 0, y);
  c.scale(s.face, 1);
  c.drawImage(
    sip ? atlas : recoveryArt,
    (sip ? 3 : frame) * grid,
    (sip ? 1 : a.outfitRow) * grid,
    grid,
    grid,
    -standingSize / 2,
    standingTop,
    standingSize,
    standingSize,
  );
  c.restore();
}

export function drawLuck(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  reduce: boolean,
) {
  const { staff: k, time: t, p } = s;
  c.save();
  if (k.wave && t - k.wave.start < 0.8) {
    const f = (t - k.wave.start) / 0.8;
    c.save();
    c.globalAlpha = 1 - f;
    for (let i = 0; i < 3; i++) {
      c.lineWidth = 5 - i;
      c.strokeStyle = i === 1 ? "#efffff" : "#44d6ff";
      c.beginPath();
      c.arc(
        k.wave.x,
        k.wave.y,
        Math.max(1, 290 * (reduce ? 1 : f) - i * 12),
        0,
        Math.PI * 2,
      );
      c.stroke();
    }
    c.restore();
  }
  if (t < k.rageUntil) {
    c.save();
    c.translate(p.x, p.y);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const h = reduce ? 16 : 14 + 8 * Math.sin(t * 12 + i);
      c.fillStyle = i % 2 ? "#ff375ddd" : "#ffb336dd";
      c.fillRect(31 * Math.cos(a), 18 * Math.sin(a) + 5 - h, 4, h);
    }
    c.restore();
  }
  for (const w of k.wake) {
    c.globalAlpha = Math.max(0, w.until - t);
    c.fillStyle = "#57caff";
    c.beginPath();
    c.ellipse(w.x, w.y, 24, 12, 0, 0, 2 * Math.PI);
    c.fill();
  }
  c.globalAlpha = 1;
  for (const b of k.boats) {
    c.save();
    c.translate(b.x, b.y);
    c.scale(b.dir, 1);
    // Keep the animated hull, motor, flag and spray. Omit the rider.
    const sx = reduce ? 0 : (Math.floor(t * 12) % 4) * 96;
    c.translate(-42, -49);
    c.scale(84 / 96, 84 / 96);
    c.drawImage(sheet, sx, 158, 96, 34, 0, 62, 96, 34);
    c.drawImage(sheet, sx, 128, 25, 30, 0, 32, 25, 30);
    c.drawImage(sheet, sx + 65, 128, 31, 30, 65, 32, 31, 30);
    // Low, stepped windscreen over an empty cockpit.
    c.fillStyle = "#211526";
    c.fillRect(24, 59, 41, 5);
    c.fillRect(28, 55, 6, 5);
    c.fillRect(45, 54, 9, 6);
    c.fillRect(53, 56, 5, 5);
    c.fillRect(58, 58, 5, 4);
    c.fillStyle = "#733632";
    c.fillRect(29, 56, 4, 5);
    c.fillRect(34, 60, 11, 2);
    c.fillStyle = "#5285ab";
    c.fillRect(47, 55, 5, 5);
    c.fillRect(52, 57, 4, 4);
    c.fillRect(56, 59, 4, 2);
    c.fillStyle = "#c3f5ff";
    c.fillRect(47, 55, 5, 1);
    c.fillRect(52, 57, 3, 1);
    c.fillStyle = "#b22721";
    c.fillRect(25, 62, 40, 2);
    c.fillStyle = "#fff0ce";
    c.fillRect(25, 62, 40, 1);
    c.restore();
  }
  if (k.silver) {
    const b = k.silver;
    c.fillStyle = "#7b90bc";
    c.beginPath();
    c.arc(b.x, b.y, 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(b.x - 2, b.y - 2, 5, 0, Math.PI * 2);
    c.fill();
  }
  if (s.upgrades[pachinko]) {
    const count = t < k.rushUntil ? k.rushTarget : 7;
    for (let i = 0; i < count; i++) {
      c.fillStyle = "#241736";
      c.fillRect(p.x - count * 3 + i * 6, p.y - 54, 6, 7);
      c.fillStyle =
        i < k.silverHits ? (count < 7 ? "#ffda45" : "#effaff") : "#605977";
      c.fillRect(p.x - count * 3 + 1 + i * 6, p.y - 53, 4, 5);
    }
  }
  c.restore();
}

export function drawLuckCue(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  vw: number,
  vh: number,
  reduce: boolean,
  en: boolean,
  text: (
    label: string,
    x: number,
    y: number,
    color: string,
    size: number,
  ) => void,
  panel?: { bottom: number; right: number },
) {
  const { staff: k, time: t } = s;

  const x = vw - 9;
  let y = vh - 18;
  for (const [until, ja, eng, color] of [
    [k.rageUntil, "怒り", "RAGE", "#ff7791"],
    [k.rushUntil, "確変", "RUSH", "#ffda45"],
  ] as const) {
    if (until <= t) continue;
    text(
      (en ? eng : ja) + " " + Math.ceil(until - t) + "s",
      x - 43,
      y,
      color,
      13,
    );
    y -= 19;
  }
  const portrait = vw <= vh;
  const mobile =
    portrait || (c.canvas.clientHeight > 0 && c.canvas.clientHeight <= 500);
  const size = mobile
    ? Math.round(Math.min(96, vw * 0.236, vh * 0.2))
    : Math.min(54, Math.floor(vh * 0.15), Math.floor(vw * 0.16));
  const w = mobile ? Math.round(size * 3.72) : size * 2.85;
  const left = mobile && portrait ? (vw - w) / 2 : x - w;
  let top = Math.floor(mobile ? Math.max(54, vh * 0.128) : vh * 0.19);
  if (panel && left < panel.right + 6) top = Math.max(top, panel.bottom + 12);
  const center = (size + w) / 2;
  for (const cue of mobile ? k.mobileCues : [k.pachinkoCue, k.raceCue]) {
    if (!cue || t < cue.start || t >= cue.end) continue;
    const { id, start, end } = cue;
    if (panel && id === 1 && k.reels.wins && t < k.reels.stop) continue;
    const color = ["#ff8a37", "#fff057", "#57e8ff", "#ff4461"][id];
    const labels = cutins[id];

    c.save();
    const f = reduce ? 1 : Math.min(1, (t - start) / 0.1, (end - t) / 0.15);
    c.globalAlpha = f;
    c.translate(
      left + (mobile ? 0 : 16 * (1 - f)),
      top - (mobile ? 9 * (1 - f) : 0),
    );
    if (mobile) {
      c.fillStyle = "#100d2399";
      c.fillRect(-2, 2, w + 4, size + 5);
    }
    c.fillStyle = color;
    c.fillRect(-2, -2, w + 4, size + 4);
    c.fillStyle = "#180f29";
    c.fillRect(0, 0, w, size);
    if (mobile) {
      c.fillStyle = color;
      c.fillRect(size, 0, 2, size);
    }
    c.drawImage(
      sheet,
      (id % 2) * 256,
      Math.floor(id / 2) * 256,
      256,
      256,
      0,
      0,
      size,
      size,
    );
    text(
      labels[+en],
      center,
      size * (mobile ? 0.46 : 0.44),
      color,
      size * (mobile ? (en ? 0.26 : 0.326) : en ? 0.19 : 0.28),
    );
    text(
      id === 1 && k.rushTarget === 2
        ? en
          ? "2 hits to win"
          : "2発で再当選"
        : labels[2 + Number(en)],
      center,
      size * (mobile ? 0.8 : 0.77),
      "#fff",
      Math.max(10, size * (mobile ? 0.196 : 0.19)),
    );
    c.restore();
    top += size + 8;
  }
}

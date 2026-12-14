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
  mine = toast + 3;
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
] as const;
export const staffIcons = [9, 13, 10, 7];
type Toss = Point & {
  target: Guest;
  seen: Set<Guest>;
  remaining: number;
  age: number;
};
export type Recovery = "ramen" | "nap";
export class Staff {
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
  drive(s: Shift, moving: boolean) {
    const level = s.upgrades[bike],
      t = s.time;
    if (
      level &&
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
      this.nextRide = t + 14 - level * 1.25;
      this.bumped.clear();
      s.sound("engine");
    }
    this.riding = t < this.rideEnd;
    return this.riding ? 1.85 + 0.15 * level : 1;
  }
  tick(s: Shift, dt: number) {
    const { p, time: t, upgrades: u } = s;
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
    if (!this.riding && t >= this.nextRound) {
      const radius = 145 + u[toast] * 16;
      this.invited = s.guests
        .filter((g) => g.hp > 0 && Math.hypot(g.x - p.x, g.y - p.y) <= radius)
        .sort(
          (a, b) =>
            Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y),
        )
        .slice(0, 5 + u[toast] * 3);
      if (this.invited.length) {
        this.nextRound = t + 5.4 - 0.5 * u[toast];
        this.cheersAt = t + 0.75;
        for (const g of this.invited)
          if (g.kind !== 4) g.dazed = Math.max(g.dazed, 0.85);
        s.sound("glass");
      }
    }
    if (this.invited.length && t >= this.cheersAt) {
      const guests = this.invited.filter((g) => g.hp > 0);
      s.earned["staff-denim"] += guests.length;
      s.spotlight.shots += guests.length;
      s.spotlight.gain(t, guests.length * 2);
      this.shotMarks = guests.map(({ x, y }) => ({ x, y }));
      for (const g of guests)
        s.damage(g, s.power * (1.8 + 0.65 * u[toast]), staffSource);
      this.invited = [];
      if (guests.length) s.sound("cheers");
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
        this.nextToss = t + 4.2 - u[shaker] * 0.35;
        s.sound("throw");
      }
    }
    const b = this.toss;
    if (!b) return;
    b.age += dt;
    if (b.age > 2.5) {
      this.toss = undefined;
      return;
    }
    if (b.target.hp <= 0) {
      const next = this.nearest(s, b, b.seen, 210);
      if (!next) {
        this.toss = undefined;
        return;
      }
      b.target = next;
    }
    const g = b.target,
      dx = g.x - b.x,
      dy = g.y - b.y,
      d = Math.hypot(dx, dy);
    const k = Math.min(1, (490 * dt) / (d || 1));
    b.x += dx * k;
    b.y += dy * k;
    if (d > g.r + 9 + 490 * dt) return;
    b.seen.add(g);
    s.damage(g, s.power * (0.95 + 0.2 * u[shaker]), staffSource + 2);
    s.sound("glass");
    const next =
      --b.remaining > 0 ? this.nearest(s, b, b.seen, 172) : undefined;
    if (next) b.target = next;
    else this.toss = undefined;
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
  atlas: HTMLImageElement,
  tools: HTMLImageElement,
  props: HTMLImageElement,
  reduce: boolean,
  en: boolean,
  font: string,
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
  if (s.hurt && Math.sin(t * 38) > 0) c.filter = "brightness(1.65)";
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
  c.restore();
  if (a.invited.length || cheers) {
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

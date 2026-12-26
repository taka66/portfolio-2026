import type { Shift, Point } from "./game";
import { aroundSeats, clearSeats, bar, stools } from "./karaoke";
import { projectile } from "./projectiles";

const banners = [
  [
    "マイクを離さない！",
    "Mic hog!",
    "音程が迷子… 敵が続々来店！",
    "Off-key singing draws a crowd!",
  ],
  [
    "Tomoの十八番",
    "Tomo's signature song",
    "聞き惚れて10秒間、敵がスローに",
    "Enemies slow down for 10s",
  ],
  [
    "Muneがボトルを入れた！",
    "A bottle from Mune!",
    "ついでに12秒間援護！",
    "12s of backup!",
  ],
  [
    "酔っ払いMegu、来店",
    "Tipsy Megu arrives",
    "一杯飲んで30秒寝たら参戦！",
    "A drink, a 30s nap, then backup!",
  ],
  [
    "Asa × Kawa",
    "Asa × Kawa",
    "深夜の共作！ 音波で範囲攻撃",
    "Midnight duet · Sound waves",
  ],
  [
    "Asa × Fuji",
    "Asa × Fuji",
    "即興ラップ！ 音符の連続攻撃",
    "Freestyle · Rapid notes",
  ],
  [
    "Kawa × Fuji",
    "Kawa × Fuji",
    "熱唱！ サビで大爆発",
    "Power chorus · Explosive finale",
  ],
] as const;
const pairs = [
  [1, 2],
  [1, 3],
  [2, 3],
] as const;
const stool = { x: bar.right + 27, y: stools[4] - 19 };
const drinkAt = 2,
  sleepAt = drinkAt + 3,
  wakeAt = sleepAt + 30;
type Helper = Point & {
  born: number;
  next: number;
  facing: number;
  last: number;
  hit?: Point;
};
function visit(t: number): Helper {
  return { x: 147, y: 568, born: t, next: t, facing: -1, last: -Infinity };
}
function nearest(s: Shift, p: Point) {
  let best = Infinity,
    target;
  for (const g of s.guests) {
    if (g.hp <= 0) continue;
    const d = Math.hypot(g.x - p.x, g.y - p.y);
    if (d < best) {
      target = g;
      best = d;
    }
  }
  return target;
}

export class KaraokeEvents {
  remaining: number[] = [];
  id = -1;
  started = -Infinity;
  slowUntil = 0;
  mune?: Helper;
  megu?: Helper;
  pair = 0;
  private next = 0;
  private beat = 0;
  private previous = 0;
  get row() {
    return this.id === 4 ? 4 + this.pair : this.id;
  }
  get labels() {
    return banners[this.row];
  }
  song(t: number) {
    if (t < this.slowUntil) return "tomo";
    if (this.id === 4 && t - this.started < 10)
      return (["asa", "fuji", "kawa"] as const)[this.pair];
  }
  begin(s: Shift) {
    // Exclude Megu from the whole draw, including the last-event fallback.
    if (!this.remaining.length) this.remaining = s.isStaff ? [0, 1, 2, 4] : [0, 1, 2, 3, 4];
    const choices = this.remaining.filter(
      (i) =>
        i !== this.id &&
        !(i === 3 && this.megu) &&
        !(i === 0 && s.guests.length >= 160),
    );
    const pool = choices.length ? choices : this.remaining;
    this.id = pool[Math.floor(s.random() * pool.length)];
    this.remaining.splice(this.remaining.indexOf(this.id), 1);
    const t = s.time;
    this.started = this.previous = t;
    this.next = t + 0.45;
    this.beat = 0;
    if (this.id === 1) this.slowUntil = t + 10;
    if (this.id === 2) this.mune = visit(t);
    if (this.id === 3) this.megu = visit(t);
    if (this.id === 4) {
      const roll = s.random();
      this.pair = roll < 0.8 ? 0 : roll < 0.9 ? 1 : 2;
    }
    s.sound(this.id === 0 ? "bell" : "cheers");
  }
  tick(s: Shift, source: number) {
    const t = s.time,
      age = t - this.started,
      dt = Math.min(0.1, t - this.previous);
    this.previous = t;
    if (t >= this.next && this.id === 0 && this.beat < 3 && age < 5) {
      for (let i = 0; i < 6 && s.guests.length < 160; i++) s.add(0);
      this.beat++;
      this.next = t + 0.65;
    }
    if (this.id === 4 && t >= this.next && age < 10) {
      const target = nearest(s, s.p);
      const rap = this.pair === 1,
        chorus = this.pair === 2;
      const big = chorus && this.beat % 4 === 3;
      const center = rap || chorus ? target : s.p;
      if (center)
        s.floor.burst(
          s,
          center,
          big ? 210 : rap ? 58 : chorus ? 85 : 155,
          big ? 5 : rap ? 1 : 1.7,
          big ? "LIVE!" : "♪",
          big ? "#ffcf57" : rap ? "#ff89cb" : "#73f4ff",
          source,
        );
      this.beat++;
      this.next = t + (rap ? 0.32 : chorus ? 0.89 : (60 / 120.67) * 2);
    }
    if (this.mune && !this.assist(s, this.mune, false, dt, source))
      this.mune = undefined;
    if (this.megu && !this.assist(s, this.megu, true, dt, source))
      this.megu = undefined;
  }
  private assist(
    s: Shift,
    h: Helper,
    megu: boolean,
    dt: number,
    source: number,
  ) {
    const age = s.time - h.born,
      start = megu ? wakeAt : drinkAt;
    if (age >= start + (megu ? 15 : 12)) return false;
    if (age < drinkAt) {
      h.y = 568 + (stool.y - 568) * Math.min(1, age / 1.65);
      h.x = 147 + (stool.x - 147) * Math.max(0, (age - 1.65) / 0.35);
      return true;
    }
    if (age < start) {
      Object.assign(h, stool);
      return true;
    }
    if (h.next === h.born) {
      h.x = 139;
      h.y = stool.y;
      h.facing = 1;
      s.fx(h, 50, megu ? "#ffbb63" : "#84ffcd", megu ? "MEGU!" : "MUNE!", 0.65);
      s.sound(megu ? "cheers" : "glass");
      h.next = s.time + 0.45;
    }
    const enemy = nearest(s, h),
      goal = enemy ?? s.p;
    const dx = goal.x - h.x,
      dy = goal.y - h.y,
      d = Math.hypot(dx, dy);
    if (Math.abs(dx) > 3) h.facing = Math.sign(dx);
    if (enemy && d < 215 && s.time >= h.next) {
      h.last = s.time;
      h.next = s.time + (megu ? 0.75 : 1);
      h.hit = { x: enemy.x, y: enemy.y };
      s.sound("throw");
    }
    if (h.hit && s.time - h.last >= 0.24) {
      s.floor.burst(
        s,
        h.hit,
        megu ? 76 : 100,
        megu ? 2.4 : 3,
        megu ? "HIT!" : "CHEERS!",
        megu ? "#ffc059" : "#80ffca",
        source,
      );
      h.hit = undefined;
    }
    if (d > 100 && !h.hit) {
      const theta = aroundSeats(h, goal, 10, Math.atan2(dy, dx));
      h.x += Math.cos(theta) * dt * 205;
      h.y += Math.sin(theta) * dt * 205;
      clearSeats(h, 10);
    }
    return true;
  }
}

export function drawKaraokeEvent(
  c: CanvasRenderingContext2D,
  s: Shift,
  sheet: HTMLImageElement,
  props: HTMLImageElement,
  reduce: boolean,
) {
  const e = s.spotlight.karaoke,
    t = s.time,
    a = t - e.started;
  const step = reduce ? 0 : Math.floor(t * 6) % 4;
  function actor(p: Point, row: number, frame: number, dir = 1) {
    c.save();
    c.translate(Math.round(p.x), Math.round(p.y));
    c.scale(dir, 1);
    c.fillStyle = "#361e3655";
    c.beginPath();
    c.ellipse(0, 27, 18, 4, 0, 0, Math.PI * 2);
    c.fill();
    c.drawImage(sheet, frame * 96, row * 96, 96, 96, -34, -34, 68, 68);
    c.restore();
  }
  function label(p: Point, str: string, color: string, rise = 0) {
    c.font = "bold 16px sans-serif";
    c.textAlign = "center";
    c.lineWidth = 3;
    c.strokeStyle = "#281439";
    c.fillStyle = color;
    c.strokeText(str, p.x, p.y - 36 - rise);
    c.fillText(str, p.x, p.y - 36 - rise);
  }
  function notes(p: Point, color: string) {
    label(p, "♫  ♪", color, reduce ? 0 : (t * 24) % 18);
  }
  c.save();
  if (e.id === 0 && a < 5) notes({ x: 340, y: 224 }, "#ff675e");
  if (t < e.slowUntil) {
    const singer = s.isTomo ? s.p : (s.finale ?? { x: 155, y: 188 });
    if (!s.isTomo && !s.finale && !s.tomo) actor(singer, 0, step);
    notes(singer, "#ff9ade");
  }
  if (e.id === 4 && a < 10) {
    pairs[e.pair].forEach((row, i) => {
      if (row === 1 && s.isKawa && s.kawa.sleepyDuet.live(t)) return;
      const self = [false, s.isAsa, s.isKawa, s.isFuji][row];
      const p = self ? s.p : { x: 435 + i * 61, y: 171 };
      if (!self) actor(p, row, step, i ? -1 : 1);
      notes(p, i ? "#ffe072" : "#7beaff");
    });
  }
  for (const h of [e.mune, e.megu]) {
    if (!h) continue;
    const age = t - h.born,
      megu = h === e.megu,
      hit = t - h.last;
    if (megu && age >= sleepAt && age < wakeAt) {
      actor({ x: h.x, y: h.y - 11 }, 7, 2, -1);
      label(h, "Zzz " + Math.ceil(wakeAt - age), "#aeeaff");
      continue;
    }
    if (megu && age >= drinkAt && age < sleepAt) {
      actor(h, 5, reduce ? 3 : [0, 2, 3, 3][step], -1);
      continue;
    }
    if (megu && age >= wakeAt && age < wakeAt + 0.42) actor(h, 7, 3);
    else
      actor(
        h,
        (megu ? 4 : 8) + (hit < 0.38 ? (megu ? 2 : 1) : 0),
        hit < 0.38 ? Math.min(3, Math.floor(hit * 12)) : step,
        h.facing,
      );
    if (!megu && age < drinkAt + 2)
      projectile(
        c,
        props,
        "bottle",
        28,
        age < drinkAt ? h.x - 13 : 54,
        age < drinkAt ? h.y : stool.y,
      );
    if (age >= drinkAt)
      label(h, megu ? "MEGU" : "MUNE", megu ? "#ffd085" : "#80ffca");
    if (h.hit) {
      const f = hit / 0.24;
      projectile(
        c,
        props,
        megu ? "shot" : "bottle",
        26,
        h.x + (h.hit.x - h.x) * f,
        h.y + (h.hit.y - h.y) * f - (reduce ? 0 : 35 * Math.sin(f * Math.PI)),
      );
    }
  }
  c.restore();
}

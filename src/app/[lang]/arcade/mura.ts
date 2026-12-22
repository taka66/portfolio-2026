import { clamp } from "./field";
import { personalSkill } from "./growth";
import type { Guest, Point, Shift } from "./game";
import { wedding } from "./pingIds";

export const vintageWine = wedding + 1,
  bottomlessSake = vintageWine + 1,
  cardamom = vintageWine + 2,
  bilingual = vintageWine + 3,
  bigFriend = vintageWine + 4,
  kickOff = vintageWine + 5,
  businessTrip = vintageWine + 6,
  pralines = vintageWine + 7,
  mealPrep = vintageWine + 8,
  nightcap = vintageWine + 9;

export const midnight = (4 * 60) / 0.9;
export const flightPower = (level: number) => 2.5 + level;
export const chocolateCount = (level: number) => 3 + level;
export const mealPercent = (level: number) => 20 + level * 5;
export const nightPercent = (level: number) => 20 + level * 10;
export const fallTime = 0.55;
export const takeoff = 0.22,
  flightTime = 0.58;

export const muraMenu = [
  [
    "ワインは水です",
    "Wine like water",
    "赤ワインを飲むたびに周囲へ乾杯。通常弾も強化",
    "Keep sipping red wine for shockwaves and stronger shots.",
  ],
  [
    "日本酒、もう一合",
    "Another flask",
    "日本酒で広範囲攻撃。飲み続けると時々記憶が飛ぶ",
    "Sake hits a wide area. Repeated cups risk a brief blackout.",
  ],
  [
    "カルダモン高速おかわり",
    "Cardamom express",
    "カルダモン焼酎を3杯連続でおかわり。グラスを連射",
    "Three quick cardamom shochu refills fire volleys.",
  ],
  [
    "英語ペラペラ",
    "Fluent in cheers",
    "英語で歓声を飛ばす。酔うと関西弁で周囲を一喝",
    "Send an English cheer. When tipsy, stun the crowd in Kansai dialect.",
  ],
  [
    "ちょっと来て！",
    "Get over here!",
    "巨漢の男が駆けつけて敵を追い、地面を叩く",
    "Call the big guy to chase guests and slam the floor.",
  ],
  [
    "足で使うで！",
    "Kick-start",
    "巨漢の男を蹴り出して貫通攻撃。呼び出し中なら威力アップ",
    "Kick the big guy through a crowd. Stronger while summoned.",
  ],
  [
    "飛行機出張",
    "Business trip",
    "急な出張で離陸！ 近くの敵に向かって高速で飛び、進路上の敵を貫く。飛行中は無敵",
    "Fly through the nearest guest and everyone in your path. Invincible in flight.",
  ],
  [
    "ベルギーチョコ",
    "Belgian chocolates",
    "ベルギー直輸入のチョコが敵の頭上から降り注ぎ、着地した周囲にもダメージ",
    "Rain imported Belgian pralines on guests. Each landing deals splash damage.",
  ],
  [
    "お弁当作り置き",
    "Meal prep",
    "お弁当を1食ストック。HP40％以下で食べて回復し、30秒後にまた作る",
    "Pack one lunch. Eat at 40% HP or less to heal, then repack after 30 seconds.",
  ],
  [
    "深夜に覚醒",
    "Midnight second wind",
    "午前0時から30秒ごとにMuneにもう一杯おねだり。飲むと12秒間攻撃力アップ",
    "After midnight, ask Mune for a drink every 30s. Gain power for 12s per round.",
  ],
] as const;
export const muraPaths = [
  {
    key: "cellar",
    id: bottomlessSake,
    name: ["ちゃんぽん上等", "Mix it up"],
    effect: ["ワインと日本酒の範囲＋35%", "Wine and sake radius +35%"],
    skills: [vintageWine, bottomlessSake],
  },
  {
    key: "refill",
    id: cardamom,
    name: ["空になる前に", "Never empty"],
    effect: [
      "高速おかわりが5杯に増える",
      "Five rapid refills instead of three",
    ],
    skills: [cardamom, bilingual],
  },
  {
    key: "bossy",
    id: bigFriend,
    name: ["うちの用心棒", "My bodyguard"],
    effect: [
      "巨漢の男の滞在時間＋5秒",
      "The big guy stays five seconds longer",
    ],
    skills: [kickOff, bigFriend],
  },
] as const;
export const dawn = (8 * 60) / 0.9; // Shift starts at 20:00, runs 0.9 in-game minutes per second.
// Meal prep and midnight service run independently of the combat rotation.
const delays = [3.6, 5, 8, 6, 17, 7, 13, 8];
const red = "#ff87ad",
  gold = "#ffd074",
  mint = "#62ffda";
type Friend = Point & {
  until: number;
  facing: number;
  slam: number;
  dash: number;
  vx: number;
  vy: number;
  hit: Set<Guest>;
  power: number;
};
function nearest(s: Shift, p: Point) {
  let best: Guest | undefined,
    d = Infinity;
  for (const g of s.guests) {
    if (g.hp <= 0) continue;
    const n = Math.hypot(g.x - p.x, g.y - p.y);
    if (n < d) {
      best = g;
      d = n;
    }
  }
  return best;
}
export class Mura {
  path?: (typeof muraPaths)[number];
  helper?: Friend;
  cups = 0;
  sakeCups = 0;
  lostUntil = 0;
  action = 0;
  started = -Infinity;
  morning = false;
  private next = 1;
  packed = false;
  boostedUntil = 0;
  private prepAt = 0;
  private orderAt = midnight;
  service?: {
    skill: number;
    start: number;
    face: number;
    eating: boolean;
    served: boolean;
  };
  flight?: {
    start: number;
    dx: number;
    dy: number;
    hit: Set<Guest>;
    source: number;
  };
  chocolates: (Point & { land: number; frame: number; source: number })[] = [];

  flightStep(s: Shift, dt: number) {
    const f = this.flight;
    if (!f) return;
    const elapsed = s.time - f.start;
    const step =
      540 *
      (clamp(elapsed, 0, flightTime) - clamp(elapsed - dt, 0, flightTime));
    if (elapsed >= 0) s.hurt = Math.max(s.hurt, 0.22);
    return { x: f.dx * step, y: f.dy * step };
  }

  // Use the actual path after wall and furniture collisions.
  flyThrough(s: Shift, x: number, y: number) {
    const f = this.flight;
    if (!f || s.time < f.start) return;
    const dx = s.p.x - x,
      dy = s.p.y - y;
    for (const g of s.guests) {
      if (g.hp <= 0 || f.hit.has(g)) continue;
      const q = clamp(
        ((g.x - x) * dx + (g.y - y) * dy) / (dx * dx + dy * dy || 1),
        0,
        1,
      );
      if (Math.hypot(g.x - x - q * dx, g.y - y - q * dy) > 27 + g.r) continue;
      f.hit.add(g);
      s.damage(g, s.power * flightPower(s.upgrades[businessTrip]), f.source);
      s.fx(g, 26, mint, "", 0.22);
    }
    if (s.time >= f.start + flightTime) this.flight = undefined;
  }

  private rain(s: Shift, source: number, level: number) {
    const distance = (a: Point) => Math.hypot(a.x - s.p.x, a.y - s.p.y);
    const targets = s.guests
      .filter((g) => g.hp > 0)
      .sort((a, b) => distance(a) - distance(b));
    const count = chocolateCount(level);
    for (let i = 0; i < count; i++) {
      const g = targets[i % targets.length];
      const offset = i < targets.length ? 0 : 24;
      this.chocolates.push({
        x: g.x + offset * Math.cos(i * 2.4),
        y: g.y + offset * Math.sin(i * 2.4),
        land: s.time + 0.28 + fallTime + i * 0.1,
        frame: 6 + (i % 2),
        source,
      });
    }
    s.sound("bell");
  }

  private serve(s: Shift, base: number) {
    const t = s.time,
      u = s.upgrades;
    const a = this.service;
    if (a) {
      const age = t - a.start;
      if (a.skill === nightcap && !a.served && age >= 0.95) {
        this.drink(s);
        a.served = true;
        this.boostedUntil = t + 12;
        s.fx(s.p, 60, gold, "POWER +" + nightPercent(u[nightcap]) + "%", 0.9);
      }
      if (age < (a.skill === nightcap ? 1.55 : 0.88)) return true;
      if (a.skill === mealPrep && !a.eating) this.packed = true;
      this.service = undefined;
    }
    if (t < this.lostUntil) return false;
    const eating = this.packed && s.hp > 0 && s.hp <= s.maxHp * 0.4;
    if (
      !eating &&
      (s.spotlight.active || this.refills || t - this.started < 0.72)
    )
      return false;
    if (eating || (u[mealPrep] && !this.packed && t >= this.prepAt)) {
      this.service = {
        skill: mealPrep,
        start: t,
        face: s.face,
        eating,
        served: false,
      };
      if (eating) {
        this.packed = false;
        this.prepAt = t + 30;
        const before = s.hp;
        s.hp = Math.min(
          s.maxHp,
          before + Math.ceil((s.maxHp * mealPercent(u[mealPrep])) / 100),
        );
        s.fx(s.p, 46, mint, "+" + (s.hp - before) + " HP", 0.8);
        s.sound("glass");
      } else s.cast(base + mealPrep - vintageWine);
      return true;
    }
    if (u[nightcap] && t >= this.orderAt) {
      this.service = {
        skill: nightcap,
        start: t,
        face: s.face,
        eating: false,
        served: false,
      };
      this.orderAt = t + 30;
      s.cast(base + nightcap - vintageWine);
      s.night.announce(s, ["もういっぱいいいですか？", "One more, Mune?"]);
      s.sound("bell");
      return true;
    }
    return false;
  }

  private cursor = 0;
  private ready = new Map<number, number>();
  private refills = 0;
  private refillAt = 0;
  tipsy(s: Shift) {
    return s.spotlight.active || s.spotlight.charge >= 50;
  }
  private pose(s: Shift, skill: number) {
    this.action = skill;
    this.started = s.time;
  }
  private drink(s: Shift) {
    this.cups++;
    s.spotlight.gain(s.time, 5);
    s.sound("cheers");
  }
  toast(s: Shift, source: number, superBeat = false) {
    if (s.time < this.lostUntil) return;
    this.pose(s, superBeat ? cardamom : bilingual);
    this.drink(s);
    const g = nearest(s, s.p);
    s.floor.burst(
      s,
      superBeat && g ? g : s.p,
      superBeat ? 94 : 148,
      superBeat ? 2.7 : 1.8,
      superBeat ? "もう一杯！" : "いくで！",
      gold,
      source,
    );
  }
  private refill(s: Shift, source: number) {
    this.refills--;
    this.refillAt = s.time + (this.morning ? 0.12 : 0.24);
    this.pose(s, cardamom);
    this.drink(s);
    const g = nearest(s, s.p);
    if (!g) return;
    const a = Math.atan2(g.y - s.p.y, g.x - s.p.x);
    s.face = g.x < s.p.x ? -1 : 1;
    const level = s.upgrades[cardamom];
    for (let i = -level; i <= level; i++) {
      const angle = a + 0.19 * i;
      s.shots.push({
        ...s.p,
        vx: 440 * Math.cos(angle),
        vy: 440 * Math.sin(angle),
        life: 0.8,
        basic: "highball",
        source,
      });
    }
  }
  private call(s: Shift, skill: number, level: number, g: Guest) {
    const t = s.time,
      dir = g.x < s.p.x ? -1 : 1;
    const h = this.helper ?? {
      x: s.p.x + dir * 32,
      y: s.p.y,
      until: 0,
      facing: dir,
      slam: -Infinity,
      dash: 0,
      vx: 0,
      vy: 0,
      hit: new Set<Guest>(),
      power: 0,
    };
    this.helper = h;
    this.pose(s, skill);
    if (skill === bigFriend) {
      h.until = t + 5 + level * 2 + (this.path?.id === bigFriend ? 5 : 0);
      s.fx(s.p, 42, mint, this.tipsy(s) ? "はよ来て！" : "Over here!", 0.62);
      s.sound("bell");
    } else {
      s.face = dir;
      h.facing = dir;
      h.x = s.p.x + dir * 30;
      h.y = s.p.y;
      const a = Math.atan2(g.y - s.p.y, g.x - s.p.x);
      h.vx = 540 * Math.cos(a);
      h.vy = 540 * Math.sin(a);
      h.power = (1.75 + level) * (h.until > t ? 1.5 : 1);
      h.hit.clear();
      h.dash = t + 0.48;
      s.fx(h, 38, gold, this.tipsy(s) ? "行ってこい！" : "Go!", 0.42);
      s.sound("slap");
    }
  }
  private moveFriend(s: Shift, dt: number, base: number) {
    const h = this.helper,
      t = s.time;
    if (!h) return;
    if (s.heavyweightFighting || s.spotlight.izakaya.helper) {
      this.helper = undefined;
      return;
    }
    if (t < h.dash) {
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      for (const g of s.guests)
        if (
          g.hp > 0 &&
          !h.hit.has(g) &&
          Math.hypot(g.x - h.x, g.y - h.y) < 38 + g.r
        ) {
          h.hit.add(g);
          s.damage(g, s.power * h.power, base + kickOff - vintageWine);
          s.fx(g, 25, gold, "", 0.22);
        }
      return;
    }
    if (t >= h.until) {
      this.helper = undefined;
      return;
    }
    const g = nearest(s, h),
      goal = g ?? s.p;
    const dx = goal.x - h.x,
      dy = goal.y - h.y,
      d = Math.hypot(dx, dy);
    if (Math.abs(dx) > 2) h.facing = Math.sign(dx);
    if (g && d < 48 && t - h.slam >= 1.15) {
      h.slam = t;
      s.floor.burst(
        s,
        h,
        84,
        1.25 + 0.55 * s.upgrades[bigFriend],
        "DON!",
        mint,
        base + bigFriend - vintageWine,
      );
      s.sound("smash");
    }
    if (d > 18 && t - h.slam > 0.32) {
      const step = Math.min(1, (dt * 250) / d);
      h.x += dx * step;
      h.y += dy * step;
    }
  }
  tick(s: Shift, dt: number, base: number) {
    const t = s.time;
    if (!this.morning && t >= dawn) {
      this.morning = true;
      this.next = t;
      for (let skill = vintageWine; skill < businessTrip; skill++)
        this.ready.delete(skill);
      s.night.announce(s, [
        "朝4時！ ここからが本番や！",
        "4 AM! Now we’re talking!",
      ]);
    }
    this.moveFriend(s, dt, base);
    if (this.chocolates.length) {
      this.chocolates = this.chocolates.filter((drop) => {
        if (t < drop.land) return true;
        s.floor.burst(s, drop, 48, 1.1, "", "#ff9e76", drop.source);
        s.sound("pop");
        return false;
      });
    }
    if (this.flight || this.serve(s, base)) return;
    if (t < this.lostUntil || s.spotlight.superMove.live(t)) return;
    if (this.refills) {
      if (t >= this.refillAt) this.refill(s, base + cardamom - vintageWine);
      return;
    }
    if (t < this.next) return;
    const g = nearest(s, s.p);
    if (!g) return;
    const pace = this.morning ? 0.5 : 1;
    for (let i = 0; i < delays.length; i++) {
      const index = this.cursor;
      this.cursor = (index + 1) % delays.length;
      const skill = vintageWine + index,
        level = s.upgrades[skill],
        source = base + index;
      if (!level || t < (this.ready.get(skill) ?? 0)) continue;
      if (
        (skill === bigFriend || skill === kickOff) &&
        (s.heavyweightFighting || s.spotlight.izakaya.helper)
      )
        continue;
      if (skill >= businessTrip && s.spotlight.active) continue;
      this.next = t + 1.5 * pace;
      s.cast(source);
      this.ready.set(
        skill,
        t + delays[index] * (skill >= businessTrip ? 1 : pace),
      );
      const range = this.path?.id === bottomlessSake ? 1.35 : 1;
      this.pose(s, skill);
      if (skill === vintageWine) {
        this.drink(s);
        s.floor.burst(
          s,
          s.p,
          106 * range,
          personalSkill.wine(level),
          this.tipsy(s) ? "乾杯や！" : "Cheers!",
          red,
          source,
        );
      } else if (skill === bottomlessSake) {
        this.drink(s);
        this.sakeCups++;
        s.floor.burst(
          s,
          s.p,
          154 * range,
          personalSkill.sake(level),
          this.tipsy(s) ? "もう一合や！" : "More sake!",
          mint,
          source,
        );
        if (!s.spotlight.active && this.sakeCups >= 2 && s.random() < 0.2) {
          this.sakeCups = 0;
          this.lostUntil = t + 1.9;
          s.hurt = Math.max(s.hurt, 1.9);
          s.fx({ x: s.p.x, y: s.p.y - 40 }, 0, gold, "……ここどこ？", 1.65);
        }
      } else if (skill === cardamom) {
        this.refills = this.path?.id === cardamom ? 5 : 3;
        this.refill(s, source);
      } else if (skill === bilingual) {
        const drunk = this.tipsy(s);
        s.floor.burst(
          s,
          drunk ? s.p : g,
          drunk ? 168 : 86,
          level + 0.9,
          drunk ? "何してんねん！" : "Make some noise!",
          gold,
          source,
        );
        s.sound("bass");
      } else if (skill === businessTrip) {
        const angle = Math.atan2(g.y - s.p.y, g.x - s.p.x);
        this.flight = {
          start: t + takeoff,
          dx: Math.cos(angle),
          dy: Math.sin(angle),
          source,
          hit: new Set(),
        };
        s.face = g.x < s.p.x ? -1 : 1;
        s.sound("zing");
      } else if (skill === pralines) this.rain(s, source, level);
      else this.call(s, skill, level, g);
      break;
    }
  }
}

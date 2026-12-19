import { personalSkill } from "./growth";
import type { Guest, Point, Shift } from "./game";
import { wedding } from "./pingIds";

export const vintageWine = wedding + 1,
  bottomlessSake = vintageWine + 1,
  cardamom = vintageWine + 2,
  bilingual = vintageWine + 3,
  bigFriend = vintageWine + 4,
  kickOff = vintageWine + 5;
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
      this.ready.clear();
      s.night.announce(s, [
        "朝4時！ ここからが本番や！",
        "4 AM! Now we’re talking!",
      ]);
    }
    this.moveFriend(s, dt, base);
    if (t < this.lostUntil || s.spotlight.superMove.live(t)) return;
    if (this.refills) {
      if (t >= this.refillAt) this.refill(s, base + cardamom - vintageWine);
      return;
    }
    if (t < this.next) return;
    const g = nearest(s, s.p);
    if (!g) return;
    const pace = this.morning ? 0.5 : 1;
    for (let i = 0; i < muraMenu.length; i++) {
      const index = this.cursor;
      this.cursor = (index + 1) % muraMenu.length;
      const skill = vintageWine + index,
        level = s.upgrades[skill],
        source = base + index;
      if (!level || t < (this.ready.get(skill) ?? 0)) continue;
      if (
        skill >= bigFriend &&
        (s.heavyweightFighting || s.spotlight.izakaya.helper)
      )
        continue;
      this.next = t + 1.5 * pace;
      s.cast(source);
      this.ready.set(skill, t + [3.6, 5, 8, 6, 17, 7][index] * pace);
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
      } else this.call(s, skill, level, g);
      break;
    }
  }
}

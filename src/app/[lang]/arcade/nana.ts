import type { Point, Shift, Guest } from "./game";
import { nightcap, dawn } from "./mura";
export const danceStep = nightcap + 1,
  mixDeck = danceStep + 1,
  onMe = danceStep + 2,
  smokeBreak = danceStep + 3,
  bento = danceStep + 4,
  familyMeal = danceStep + 5,
  breakfast = danceStep + 6;
export const nanaMenu = [
  [
    "フロアステップ",
    "Floor step",
    "踊って周囲を攻撃。レコードの威力も上昇",
    "Dance to hit nearby guests and boost vinyl shots.",
  ],
  [
    "DJ Nana",
    "DJ Nana",
    "離れた客の足元に低音を響かせる",
    "Drop bass under distant guests.",
  ],
  [
    "ここ、私のおごり！",
    "On my tab",
    "一杯おごって周囲の客を足止め。酔い度も上昇",
    "Buy a round to stun guests and raise spirit.",
  ],
  [
    "ちょっと一服",
    "Smoke break",
    "煙を残して範囲内の客を減速",
    "Leave smoke that slows guests inside.",
  ],
  [
    "無意識のお弁当",
    "Sleep packing",
    "体力60%以下でお弁当を詰めて回復",
    "Automatically pack lunch to heal at 60% HP or less.",
  ],
  [
    "家族のご飯",
    "Family dinner",
    "覚醒するたびに家族のご飯を作って回復＋無敵",
    "Cook on awakening to heal and gain invulnerability.",
  ],
  [
    "気づけば朝ごはん",
    "Breakfast in bed",
    "朝4時以降に一度だけ自動で朝食。回復してレコードを強化",
    "At 4 AM cook once to heal and boost vinyl shots.",
  ],
] as const;
export const nanaPaths = [
  {
    key: "club",
    id: mixDeck,
    name: ["フロアの主役", "Headliner"],
    effect: ["ダンスとDJの範囲＋30%", "Dance and DJ radius +30%"],
    skills: [danceStep, mixDeck],
  },
  {
    key: "round",
    id: onMe,
    name: ["太っ腹", "Generous host"],
    effect: ["一杯おごる間隔が半分", "Buy rounds twice as often"],
    skills: [onMe, smokeBreak],
  },
  {
    key: "kitchen",
    id: bento,
    name: ["作り置き", "Meal prep"],
    effect: ["料理の回復量＋50%", "Meals heal 50% more"],
    skills: [bento, familyMeal, breakfast],
  },
] as const;
const pink = "#ff6fbd",
  mint = "#58ffed";
export class Nana {
  path?: (typeof nanaPaths)[number];
  cups = 0;
  morning = false;
  action = 0;
  started = -Infinity;
  smoke?: Point & { until: number; r: number };
  private mealAt = 0;
  private lunchAt = 0;
  private drinkAt = 3;
  private ready = [1, 2, 4, 6];
  private beats = 0;
  strength(s: Shift) {
    return (
      1 +
      0.13 * s.upgrades[danceStep] +
      0.05 * Math.min(6, this.cups) +
      (this.morning ? 0.15 * s.upgrades[breakfast] : 0)
    );
  }
  slow(s: Shift, g: Guest) {
    const z = this.smoke;
    return z &&
      s.time < z.until &&
      g.kind !== 4 &&
      Math.hypot(g.x - z.x, g.y - z.y) < z.r
      ? 0.35
      : 1;
  }
  private pose(s: Shift, action: number) {
    this.action = action;
    this.started = s.time;
  }
  private far(s: Shift) {
    let target: Point = s.p,
      best = -1;
    for (const g of s.guests) {
      const d = Math.hypot(g.x - s.p.x, g.y - s.p.y);
      if (g.hp > 0 && d > best && d < 320) {
        target = g;
        best = d;
      }
    }
    return target;
  }
  beat(s: Shift, source: number, superBeat = false) {
    const away = this.beats++ % 2 === 0;
    if (this.action < bento || s.time - this.started >= 0.85)
      this.pose(s, away ? mixDeck : danceStep);
    s.floor.burst(
      s,
      away ? this.far(s) : s.p,
      superBeat ? 160 : 124,
      superBeat ? 2.6 : 1.6,
      away ? "DROP!" : "STEP!",
      away ? mint : pink,
      source,
    );
    s.sound("bass");
  }
  private cook(s: Shift, id: number, hp: number, label: string) {
    this.pose(s, id);
    const before = s.hp;
    s.hp = Math.min(
      s.maxHp,
      s.hp + Math.round(hp * (this.path?.id === bento ? 1.5 : 1)),
    );
    s.fx(
      s.p,
      48,
      "#fff590",
      label + (s.hp > before ? " +" + (s.hp - before) : ""),
      0.86,
    );
    s.sound("bell");
  }
  tick(s: Shift, base: number) {
    const t = s.time,
      u = s.upgrades;
    if (
      u[familyMeal] &&
      s.spotlight.active &&
      this.mealAt !== s.spotlight.until
    ) {
      this.mealAt = s.spotlight.until;
      s.hurt = Math.max(s.hurt, 1 + u[familyMeal] * 0.6);
      this.cook(s, familyMeal, 5 + 3 * u[familyMeal], "家族のご飯");
      return;
    }
    if (t - this.started < 0.9) return;
    if (u[breakfast] && !this.morning && t >= dawn) {
      this.morning = true;
      this.cook(s, breakfast, 20 + 10 * u[breakfast], "朝ごはん！");
      return;
    }
    if (u[bento] && t >= this.lunchAt && s.hp <= s.maxHp * 0.6) {
      this.lunchAt = t + 24;
      this.cook(s, bento, 9 + 5 * u[bento], "お弁当");
      return;
    }
    if (s.spotlight.active || !s.guests.length) return;
    if (t >= this.drinkAt) {
      this.drinkAt = t + 8;
      this.cups++;
      this.pose(s, 0);
      s.spotlight.gain(t, 9);
      s.sound("cheers");
      s.fx(s.p, 36, "#ffcf74", this.cups <= 6 ? "酒豪 +5%" : "乾杯！", 0.6);
      return;
    }
    for (let i = 0; i < this.ready.length; i++) {
      const id = danceStep + i,
        lv = u[id];
      if (!lv || t < this.ready[i]) continue;
      s.cast(base + i);
      this.ready[i] = t + [2.7, 4.1, this.path?.id === onMe ? 5 : 10, 13][i];
      this.pose(s, id);
      const range = this.path?.id === mixDeck ? 1.3 : 1;
      if (id === smokeBreak) {
        this.smoke = { ...s.p, r: 85 + lv * 10, until: t + 3 + lv };
        s.fx(s.p, 48, "#d2deff", "一服", 0.5);
      } else if (id === onMe) {
        s.spotlight.gain(t, 12);
        s.sound("cheers");
        s.floor.burst(
          s,
          s.p,
          160,
          0.7 * lv,
          "私のおごり！",
          "#ffd56d",
          base + i,
        );
        for (const g of s.guests)
          if (g.kind !== 4 && Math.hypot(g.x - s.p.x, g.y - s.p.y) < 160)
            g.dazed = Math.max(g.dazed, 1 + lv * 0.5);
      } else {
        const dj = id === mixDeck;
        s.floor.burst(
          s,
          dj ? this.far(s) : s.p,
          (dj ? 92 : 105) * range,
          0.8 + 0.55 * lv,
          dj ? "DROP!" : "STEP!",
          dj ? mint : pink,
          base + i,
        );
        s.sound("bass");
      }
      break;
    }
  }
}

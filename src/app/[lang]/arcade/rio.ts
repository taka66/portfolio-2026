import type { Shift, Point } from "./game";
import { breakfast } from "./nana";
export const rioRiff = breakfast + 1,
  leadVoice = rioRiff + 1,
  oddMeter = rioRiff + 2,
  feedback = rioRiff + 3,
  singBack = rioRiff + 4,
  waterBreak = rioRiff + 5;
export const rioMenu = [
  [
    "切り裂くリフ",
    "Cutting riff",
    "ピックを強化し、ギターで周囲を攻撃",
    "Boost picks and strum a shockwave.",
  ],
  [
    "突き抜ける歌声",
    "Soaring voice",
    "マイクから近くの客に向けて声を飛ばす",
    "Project a vocal blast at a nearby guest.",
  ],
  [
    "七拍子の間奏",
    "Seven beats",
    "3・2・2で刻むドラムの三連撃",
    "Three drum accents in a 3+2+2 groove.",
  ],
  [
    "ハウリングジャンプ",
    "Feedback leap",
    "一瞬無敵になり、着地で大音響",
    "Jump through danger and land with a blast.",
  ],
  [
    "全員、最前列！",
    "Front row",
    "客席から歌声が返り、離れた敵を巻き込む",
    "The crowd sings back from across the floor.",
  ],
  [
    "お水ください",
    "Water, please",
    "一杯でふらつく時間を短縮して回復",
    "Drink water after a sip to recover sooner and heal.",
  ],
] as const;
export const rioPaths = [
  {
    key: "mic",
    id: leadVoice,
    name: ["マイク一本", "One mic"],
    effect: ["歌声と合唱の範囲＋35%", "Vocal and crowd radius +35%"],
    skills: [leadVoice, singBack],
  },
  {
    key: "noise",
    id: feedback,
    name: ["ノイズロック", "Noise rock"],
    effect: ["リフと着地の威力＋40%", "Riffs and landings hit 40% harder"],
    skills: [rioRiff, feedback],
  },
  {
    key: "math",
    id: oddMeter,
    name: ["変拍子中毒", "Odd groove"],
    effect: ["七拍子の間奏を2周演奏", "Play two bars of seven"],
    skills: [oddMeter, waterBreak],
  },
] as const;
const gold = "#ffc14e",
  blue = "#66ddff";
export class Rio {
  path?: (typeof rioPaths)[number];
  started = -Infinity;
  action = 0;
  tipsyUntil = 0;
  sip = -Infinity;
  private nextDrink = 8;
  private next = [1, 2, 4, 6, 9];
  private accents: number[] = [];
  private landing = 0;
  private response?: Point & { at: number };
  private phase = 0;
  sway(s: Shift) {
    return s.time < this.tipsyUntil
      ? 0.48 * Math.sin(5 * (s.time - this.sip))
      : 0;
  }
  strength(s: Shift) {
    return 1 + 0.16 * s.upgrades[rioRiff];
  }
  private target(s: Shift, far = false) {
    let point = s.p,
      best = Infinity;
    for (const g of s.guests) {
      const d = Math.hypot(g.x - s.p.x, g.y - s.p.y),
        value = far ? -d : d;
      if (g.hp > 0 && d <= 330 && value < best) {
        point = g;
        best = value;
      }
    }
    return point;
  }
  private pose(s: Shift, id: number) {
    this.started = s.time;
    this.action = id;
  }
  beat(s: Shift, src: number, superBeat = false) {
    const vocal = this.phase++ % 2 === 0;
    this.pose(s, vocal ? leadVoice : rioRiff);
    s.floor.burst(
      s,
      vocal ? this.target(s) : s.p,
      superBeat ? 155 : 118,
      superBeat ? 2.55 : 1.7,
      vocal ? "HEY!" : "JUMP!",
      vocal ? blue : gold,
      src,
    );
    s.sound("bass");
  }
  tick(s: Shift, base: number) {
    const t = s.time,
      u = s.upgrades,
      voice = this.path?.id === leadVoice ? 1.35 : 1,
      amp = this.path?.id === feedback ? 1.4 : 1;
    if (this.landing && t >= this.landing) {
      this.landing = 0;
      s.floor.burst(
        s,
        s.p,
        145,
        (1.5 + 0.65 * u[feedback]) * amp,
        "HOWL!",
        gold,
        base + feedback - rioRiff,
      );
      s.sound("smash");
    }
    if (this.response && t >= this.response.at) {
      s.floor.burst(
        s,
        this.response,
        100 * voice,
        1.2 + u[singBack] * 0.65,
        "HEY!",
        gold,
        base + singBack - rioRiff,
      );
      this.response = undefined;
      s.sound("bass");
    }
    while (this.accents.length && t >= this.accents[0]) {
      this.accents.shift();
      s.floor.burst(
        s,
        s.p,
        105,
        0.45 + 0.28 * u[oddMeter],
        "",
        blue,
        base + oddMeter - rioRiff,
      );
      s.sound("bass");
    }
    if (s.spotlight.active || t - this.started < 0.85 || !s.guests.length)
      return;
    if (t >= this.nextDrink) {
      this.nextDrink = t + 19;
      this.sip = t;
      this.tipsyUntil = t + 4.6 - u[waterBreak] * 0.85;
      this.pose(s, 0);
      s.sound("cheers");
      s.spotlight.gain(t, 18);
      if (u[waterBreak]) s.hp = Math.min(s.maxHp, s.hp + 4 * u[waterBreak]);
      s.fx(s.p, 42, gold, u[waterBreak] ? "お水ください" : "一口だけ…", 0.8);
      return;
    }
    if (t - this.sip < 1.85) return;
    for (let i = 0; i < this.next.length; i++) {
      const id = rioRiff + i,
        lv = u[id];
      if (!lv || t < this.next[i]) continue;
      s.cast(base + i);
      this.next[i] = t + [3, 4.5, 8, 10, 9][i];
      this.pose(s, id);
      const src = base + i;
      if (id === rioRiff)
        s.floor.burst(s, s.p, 94, (0.7 + lv * 0.45) * amp, "RIFF!", gold, src);
      if (id === leadVoice)
        s.floor.burst(
          s,
          this.target(s),
          85 * voice,
          1 + lv * 0.6,
          "AH!",
          blue,
          src,
        );
      if (id === oddMeter) {
        this.accents = (
          this.path?.id === oddMeter ? [0, 3, 5, 7, 10, 12] : [0, 3, 5]
        ).map((n) => t + n * 0.16);
        s.fx(s.p, 35, blue, "3 + 2 + 2", 0.72);
      }
      if (id === feedback) {
        this.landing = t + 0.46;
        s.hurt = Math.max(s.hurt, 0.55);
      }
      if (id === singBack) {
        const g = this.target(s, true);
        this.response = { x: g.x, y: g.y, at: t + 0.55 };
        s.floor.burst(s, s.p, 92 * voice, lv * 0.6, "SING!", blue, src);
      }
      s.sound("bass");
      break;
    }
  }
}

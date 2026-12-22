import { putter } from "./kaiGolf";
import type { Shift, Guest, Point } from "./game";

export const rushNaoto = putter + 1,
  slamNaoto = rushNaoto + 1,
  chug = slamNaoto + 1,
  beer = chug + 1,
  fightKai = beer + 1,
  shoutName = fightKai + 1,
  fightMura = shoutName + 1,
  cheersMura = fightMura + 1,
  finishLine = cheersMura + 1;
export const naotoMenu = [
  [
    "突進",
    "Charge",
    "近くの敵に向かって無敵で突進。進路上の敵をなぎ倒す。",
    "Charge through nearby enemies while invincible.",
  ],
  [
    "地面叩き",
    "Ground pound",
    "飛び上がって床を叩き、周囲の敵を足止め。",
    "Leap and stun everyone around the landing.",
  ],
  [
    "一気飲み",
    "Bottoms up",
    "ビールを一気飲み。暴走して連続攻撃、または寝落ちして無敵回復。",
    "Chug a beer, then rampage or sleep off the damage while invincible.",
  ],
  [
    "アイコスをつまみにビール",
    "Smoke and a beer",
    "煙で周囲を足止めし、ビールでHPを回復。",
    "Stun nearby enemies with smoke, then drink to heal.",
  ],
  [
    "Kaiとの喧嘩",
    "Brawl with Kai",
    "Kaiと殴り合い、拳がぶつかるたびに周囲を攻撃。",
    "Trade punches with Kai for three shockwaves.",
  ],
  [
    "俺がNaotoだ",
    "I’m Naoto",
    "大声で広範囲を攻撃。5秒間攻撃力＋35%。",
    "Shout across the room and gain 35% power for 5 seconds.",
  ],
  [
    "Muraとの喧嘩",
    "Brawl with Mura",
    "Muraの蹴りで吹っ飛び、敵に体当たりして着地攻撃。",
    "Mura kicks you through the crowd. Smash down on landing.",
  ],
  [
    "Muraとの乾杯",
    "Cheers with Mura",
    "仲直りの乾杯でHPを回復し、SUPERゲージも上昇。",
    "Make up over a drink to restore HP and charge SUPER.",
  ],
  [
    "競馬のゴール前で死ぬ気で応援",
    "Photo finish",
    "馬券を握って絶叫。疾走する競走馬が敵を貫き、ゴールで範囲攻撃。",
    "Cheer a racehorse through enemies for a blast at the finish.",
  ],
] as const;
export const naotoPaths = [
  {
    key: "heavy",
    id: slamNaoto,
    name: ["重量級", "Heavyweight"],
    effect: [
      "地面叩きと突進の範囲＋35%",
      "Ground pound and charge radius +35%",
    ],
    skills: [slamNaoto, rushNaoto],
  },
  {
    key: "pint",
    id: beer,
    name: ["生大", "Extra large"],
    effect: ["飲酒の回復量＋50%", "Drink healing +50%"],
    skills: [beer, chug, cheersMura],
  },
  {
    key: "brawl",
    id: fightKai,
    name: ["喧嘩上等", "Brawler"],
    effect: ["Kai・Muraとの喧嘩の威力＋40%", "Brawl damage +40%"],
    skills: [fightKai, fightMura],
  },
] as const;
export const naotoDelay = (id: number, level: number) =>
  [7, 8, 17, 19, 11, 16, 13, 22, 12][id - rushNaoto] * (1 - 0.09 * (level - 1));
type Action = {
  id: number;
  start: number;
  face: number;
  dir: Point;
  origin: Point;
  source: number;
  phase: number;
  sleep: boolean;
  hit: Set<Guest>;
};
const gold = "#ffc052";
export class Naoto {
  path?: (typeof naotoPaths)[number];
  action?: Action;
  boostUntil = 0;
  lastBeat = -Infinity;
  private ready = naotoMenu.map(() => 0);
  private cursor = 0;
  get sleeping() {
    return this.action?.sleep && this.action.phase > 0;
  }
  step(s: Shift, dt: number) {
    const a = this.action;
    if (!a || s.spotlight.active) return;
    if (this.sleeping) return { x: 0, y: 0 };
    const elapsed = s.time - a.start;
    const kick = a.id === fightMura;
    if (a.id !== rushNaoto && !kick) return;
    const t = elapsed - (kick ? 0.46 : 0.24);
    if (t < 0 || t > 0.32) return;
    s.hurt = Math.max(s.hurt, 0.18);
    const speed = kick ? 490 : 350;
    return { x: a.dir.x * speed * dt, y: a.dir.y * speed * dt };
  }
  beat(s: Shift, source: number) {
    this.action = undefined;
    this.lastBeat = s.time;
    s.floor.burst(s, s.p, 160, 1.65, "", gold, source);
  }
  horse(a: Action, t: number) {
    const d = Math.max(0, Math.min(1, (t - a.start - 0.42) / 0.86)) * 238 - 36;
    return { x: a.origin.x + a.dir.x * d, y: a.origin.y + a.dir.y * d };
  }
  tick(s: Shift, base: number) {
    const t = s.time;
    if (s.spotlight.active) {
      this.action = undefined;
      return;
    }
    if (!this.action) {
      let target: Guest | undefined,
        dist = Infinity;
      for (const g of s.guests) {
        const d = Math.hypot(g.x - s.p.x, g.y - s.p.y);
        if (g.hp > 0 && d < dist) {
          target = g;
          dist = d;
        }
      }
      if (!target) return;
      for (let i = 0; i < naotoMenu.length; i++) {
        const index = (i + this.cursor) % naotoMenu.length,
          id = index + rushNaoto,
          level = s.upgrades[id];
        if (
          !level ||
          t < this.ready[index] ||
          (id === slamNaoto && dist > 110) ||
          (id === rushNaoto && dist > 190)
        )
          continue;
        const face = Math.sign(target.x - s.p.x) || s.face;
        this.action = {
          id,
          start: t,
          face,
          dir: dist
            ? { x: (target.x - s.p.x) / dist, y: (target.y - s.p.y) / dist }
            : { x: face, y: 0 },
          origin: { ...s.p },
          source: base + index,
          phase: 0,
          sleep: id === chug && s.random() < 0.3,
          hit: new Set(),
        };
        this.cursor = (index + 1) % naotoMenu.length;
        this.ready[index] = t + naotoDelay(id, level);
        s.cast(base + index);
        if (id === shoutName)
          s.night.announce(s, ["俺がNaotoだ！", "I’m Naoto!"]);
        if (id === finishLine)
          s.night.announce(s, ["差せぇぇぇ！", "Go, go, GO!"]);
        return;
      }
      return;
    }
    const a = this.action,
      { id, source } = a,
      e = t - a.start,
      level = s.upgrades[id];
    const strength =
      (1 + 0.16 * (level - 1)) *
      (this.path?.key === "brawl" && (id === fightKai || id === fightMura)
        ? 1.4
        : 1);
    const wide = this.path?.key === "heavy" ? 1.35 : 1;
    const burst = (radius: number, power: number, at: Point = s.p) => {
      s.floor.burst(s, at, radius, power * strength, "", gold, source);
      s.sound("smash");
    };
    const heal = (amount: number) => {
      const hp = s.hp;
      s.hp = Math.min(
        s.maxHp,
        hp +
          Math.round(
            (amount + level * 2) * (this.path?.key === "pint" ? 1.5 : 1),
          ),
      );
      s.fx(s.p, 45, "#55ffcc", "+" + (s.hp - hp) + " HP", 0.6);
      s.sound("cheers");
    };
    const charge = (at: Point, r: number) => {
      for (const g of s.guests)
        if (
          g.hp > 0 &&
          !a.hit.has(g) &&
          Math.hypot(g.x - at.x, g.y - at.y) < r
        ) {
          a.hit.add(g);
          g.dazed = Math.max(g.dazed, 0.65);
          s.damage(g, s.power * strength * 2.4, source);
        }
    };
    let duration = 1;
    switch (id) {
      case rushNaoto:
        duration = 0.7;
        if (e >= 0.24 && e <= 0.62) charge(s.p, 43 * wide);
        break;
      case slamNaoto:
        if (e >= 0.5 && !a.phase) {
          a.phase++;
          burst(106 * wide, 2.6);
        }
        break;
      case chug:
        duration = 1.85;
        if (e >= 0.66) {
          if (a.sleep) {
            if (!a.phase) {
              a.phase++;
              heal(18);
              s.hurt = Math.max(s.hurt, 1.25);
            }
          } else if (a.phase < 4 && e >= 0.66 + a.phase * 0.29) {
            a.phase++;
            burst(94, 1.05);
          }
        }
        break;
      case beer:
        duration = 1.4;
        if (e >= 0.32 && !a.phase) {
          a.phase++;
          s.floor.burst(s, s.p, 100, 0.5, "", "#d8d7fa", source);
        }
        if (e >= 0.93 && a.phase === 1) {
          a.phase++;
          heal(10);
        }
        break;
      case fightKai:
        duration = 1.36;
        if (a.phase < 3 && e >= 0.28 + a.phase * 0.38) {
          a.phase++;
          burst(90, 1.14, { x: s.p.x + a.face * 26, y: s.p.y });
        }
        break;
      case shoutName:
        if (e >= 0.28 && !a.phase) {
          a.phase++;
          burst(155, 1.55);
          this.boostUntil = t + 5;
          s.fx(s.p, 46, gold, "POWER +35%", 0.8);
        }
        break;
      case fightMura:
        duration = 1.2;
        if (e >= 0.46 && e < 0.8) charge(s.p, 48);
        if (e >= 0.8 && !a.phase) {
          a.phase++;
          burst(94, 1.8);
        }
        break;
      case cheersMura:
        duration = 1.23;
        if (e >= 0.55 && !a.phase) {
          a.phase++;
          heal(7);
          s.spotlight.gain(t, 8 + level);
          s.fx(s.p, 65, gold, "CHEERS!", 0.8);
        }
        break;
      case finishLine:
        duration = 1.55;
        if (e >= 0.42 && !a.phase) {
          const pos = this.horse(a, t);
          charge(pos, 45);
          if (e >= 1.28) {
            a.phase++;
            burst(88, 2, pos);
          }
        }
        break;
    }
    if (e >= duration) this.action = undefined;
  }
}

import type { Guest, Point, Shift } from "./game";
import { setlog } from "./setlog";

// Append to the saved skill list without moving existing discovery bits.
export const rifle = setlog + 1,
  traps = rifle + 1,
  boar = rifle + 2,
  tanuki = rifle + 3,
  meal = rifle + 4,
  friends = rifle + 5,
  couple = rifle + 6,
  quarrel = rifle + 7,
  ito = rifle + 8,
  pin = rifle + 9,
  wedding = rifle + 10;

export const pingMenu = [
  [
    "猟銃",
    "Hunting gun",
    "近いほど強い散弾。強化で弾数アップ",
    "Close-range spread. More pellets per level.",
  ],
  [
    "罠師の三つ道具",
    "Trap kit",
    "トラバサミで大打撃、くくり罠で拘束、投網で集団を止める",
    "Cycle through crushing jaws, a long snare and a wide net.",
  ],
  [
    "猪突猛進",
    "Boar rush",
    "猪が一直線に突進して敵を貫く",
    "Charge straight through a crowd.",
  ],
  [
    "たぬきの化かし討ち",
    "Tanuki trick",
    "たぬきが敵を追い、周囲を混乱させる",
    "Chase a guest and stun the group.",
  ],
  [
    "命に感謝して",
    "With gratitude",
    "HPが8割以下で手を合わせ、ジビエを食べて回復",
    "Give thanks and eat wild game below 80% HP.",
  ],
  [
    "女子会、集合！",
    "Girls’ night",
    "女友達2人と左右から挟んで3連撃",
    "Two friends flank your target for a triple strike.",
  ],
  [
    "夫婦の呼吸",
    "In sync",
    "Asaと演奏。本人Lv.12で2バス、20でKawa、32＋技Lv.3でMune加入",
    "Drum with Asa. Double kick at Lv.12, Kawa at 20, Mune at 32 with skill Lv.3.",
  ],
  [
    "Kawa、ちょっと！",
    "Kawa, seriously?",
    "Kawaとの口喧嘩で双方から衝撃波",
    "Trade barbs with Kawa, sending out two shockwaves.",
  ],
  [
    "ito・価値観のズレ",
    "ito: Read the room",
    "足の速い客を止め、タフな客の弱点を突く。劣勢なら威力倍増",
    "Stun fast guests and punish tough ones. Double power below half HP.",
  ],
  [
    "ピン留め",
    "Pinpoint",
    "最も体力がある相手にピンを刺し、散弾が追尾",
    "Pin the healthiest target and home in with every pellet.",
  ],
  [
    "知らない人の結婚式",
    "A stranger’s wedding",
    "想像だけで号泣。涙の波で周囲を足止めし無敵に",
    "Imagine a wedding. Tears stun the crowd and grant brief immunity.",
  ],
] as const;
export const pingPaths = [
  {
    key: "hunter",
    id: pin,
    name: ["百発百中", "Sharpshooter"],
    effect: ["ロック中の相手に威力＋35%", "Deal +35% to pinned targets"],
    skills: [rifle, pin, traps],
  },
  {
    key: "forest",
    id: boar,
    name: ["山の仲間", "Forest guide"],
    effect: ["猪とたぬきの威力＋50%", "Animal damage +50%"],
    skills: [tanuki, boar, meal],
  },
  {
    key: "circle",
    id: friends,
    name: ["顔が広い", "Social butterfly"],
    effect: [
      "女子会・夫婦技・口喧嘩の間隔を30%短縮",
      "Friends, Asa and Kawa return 30% faster",
    ],
    skills: [couple, quarrel, friends],
  },
] as const;

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
type Animal = Point & {
  pet: number;
  vx: number;
  vy: number;
  until: number;
  hit: Set<Guest>;
  damage: number;
  source: number;
};
type Trap = Point & { kind: number; until: number; level: number };
export function bandStage(level: number, rank: number) {
  if (level >= 32 && rank >= 3) return 4;
  if (level >= 20) return 3;
  return level >= 12 ? 2 : 1;
}
export const bandBeat = 0.32;
export const finale = {
  chord: 4 * bandBeat,
  rest: 1.72,
  bow: 2.12,
  rise: 2.92,
  end: 3.6,
};
type Action = {
  bowed?: boolean;
  band: number;
  sourceSide: number;
  skill: number;
  start: number;
  target: Guest;
  level: number;
  source: number;
  beat: number;
};
const older = new Set([10, 13, 15, 18, 19, 20, 23, 25, 26]);
const women = new Set([7, 12, 14, 22]);
const amber = "#ffc95c",
  green = "#b6ed82";
export class Ping {
  path?: (typeof pingPaths)[number];
  marked?: Guest;
  markEnd = 0;
  fired = -Infinity;
  traps: Trap[] = [];
  pets: Animal[] = [];
  action?: Action;
  get fullBand() { return this.action?.band === 4; }
  private trapIndex = 0;
  private ready = new Map<number, number>();
  private next = 0;
  private cursor = 0;
  lock(s: Shift) {
    const g = this.marked;
    return g &&
      g.hp > 0 &&
      s.time < this.markEnd &&
      distance(s.p, g) < 310 &&
      s.guests.includes(g)
      ? g
      : undefined;
  }
  multiplier(g: Guest, t: number) {
    // Izakaya patrons share a random underlying guest skin.
    const affinity =
      g.patron !== undefined
        ? g.patron >= 4
          ? 0.8
          : 1.35
        : g.lucky
          ? 1
          : older.has(g.skin)
            ? 1.35
            : women.has(g.skin)
              ? 0.8
              : 1;
    return (
      affinity *
      (this.path?.id === pin && this.marked === g && t < this.markEnd
        ? 1.35
        : 1)
    );
  }
  target(s: Shift) {
    let best: Guest | undefined;
    for (const g of s.guests)
      if (g.hp > 0 && distance(g, s.p) < 280 && (!best || g.hp > best.hp))
        best = g;
    return best;
  }
  salvo(s: Shift, source: number, duet = false) {
    const g = this.lock(s) ?? this.target(s);
    if (!g) return;
    s.sound(duet ? "asaDrum" : "shotgun");
    this.fired = s.time;
    s.face = g.x < s.p.x ? -1 : 1;
    s.fx(g, 54, amber, duet ? "♪" : "", 0.26);
    for (const a of s.guests)
      if (distance(a, g) < 54)
        s.damage(a, s.power * (duet ? 2.2 : 1.35), source);
  }
  tick(s: Shift, dt: number, base: number) {
    const t = s.time;
    this.traps = this.traps.filter((tr) => {
      if (t >= tr.until) return false;
      const victim = s.guests.find(
        (g) => g.hp > 0 && distance(g, tr) < g.r + 19,
      );
      if (!victim) return true;
      const radius = tr.kind === 2 ? 84 : 32;
      s.fx(tr, radius, green, ["BITE", "SNARE", "NET"][tr.kind], 0.45);
      for (const g of s.guests)
        if (g === victim || distance(tr, g) < radius) {
          if (g.kind !== 4)
            g.dazed = Math.max(g.dazed, [0.4, 2.8, 1.4][tr.kind]);
          s.damage(
            g,
            s.power * tr.level * (tr.kind === 0 ? 3 : 1.25),
            base + traps - rifle,
          );
        }
      return false;
    });
    this.pets = this.pets.filter((a) => {
      if (t >= a.until) return false;
      if (a.pet) {
        const goal = this.lock(s) ?? this.target(s);
        if (goal) {
          const angle = Math.atan2(goal.y - a.y, goal.x - a.x);
          a.vx = 225 * Math.cos(angle);
          a.vy = 225 * Math.sin(angle);
        }
      }
      a.x += dt * a.vx;
      a.y += dt * a.vy;
      for (const g of s.guests) {
        if (g.hp <= 0 || a.hit.has(g) || distance(a, g) > g.r + 16) continue;
        if (a.pet) {
          s.fx(a, 78, green, "ぽん！", 0.45);
          for (const b of s.guests)
            if (distance(a, b) < 78) {
              if (b.kind !== 4) b.dazed = Math.max(b.dazed, 1.6);
              s.damage(b, a.damage, a.source);
            }
          return false;
        }
        a.hit.add(g);
        s.damage(g, a.damage, a.source);
      }
      return true;
    });
    if (this.action) {
      const a = this.action,
        age = t - a.start;
      if (a.band) {
        // Four quarter notes. Double kick adds the offbeats.
        const count = a.band === 1 ? 4 : 8;
        if (a.beat < count && age >= bandBeat / 2 + a.beat * (4 * bandBeat / count)) {
          this.perform(s, a);
          a.beat++;
        }
        if (a.band === 4 && !a.bowed && age >= finale.bow) {
          a.bowed = true;
          s.sound("cheers");
        }
        if (age >= (a.band === 4 ? finale.end : finale.chord + 0.24)) this.action = undefined;
        return;
      }
      const beats =
        a.skill === friends
          ? 3
          : a.skill === quarrel
            ? 2
            : 1;
      if (
        a.beat < beats &&
        age >= (a.skill === meal ? 0.68 : 0.2) + a.beat * 0.23
      ) {
        this.perform(s, a);
        a.beat++;
      }
      if (age >= (a.skill === meal || a.skill === wedding ? 1.25 : 0.88))
        this.action = undefined;
      return;
    }
    if (t < this.next || s.spotlight.superMove.live(t)) return;
    const target = this.target(s);
    if (!target) return;
    const count = pingMenu.length - 1;
    for (let i = 0; i < count; i++) {
      const skill = traps + this.cursor;
      this.cursor = (this.cursor + 1) % count;
      const level = s.upgrades[skill];
      if (
        !level ||
        t < (this.ready.get(skill) ?? 0) ||
        (skill === meal && s.hp > s.maxHp * 0.8)
      )
        continue;
      const delay = [5, 7, 8, 21, 10, 10, 10, 15, 8, 18][skill - traps];
      const social =
        skill >= friends && skill <= quarrel && this.path?.id === friends;
      this.ready.set(skill, t + (delay - level + 1) * (social ? 0.7 : 1));
      this.next = t + 1.35;
      this.action = {
        skill,
        sourceSide: s.p.x < 100 ? -1 : 1,
        band: skill === couple ? bandStage(s.level, level) : 0,
        target,
        level,
        start: t,
        source: base + skill - rifle,
        beat: 0,
      };
      break;
    }
  }
  private perform(s: Shift, a: Action) {
    const { skill, level, beat, source } = a;
    const g = a.target.hp > 0 ? a.target : (this.target(s) ?? a.target);
    a.target = g;
    const { p, time: t } = s,
      power = s.power * (1 + 0.4 * (level - 1));
    const wave = (
      at: Point,
      r: number,
      mult: number,
      stun: number,
      label: string,
    ) => {
      s.fx(at, r, green, label, 0.48);
      for (const b of s.guests)
        if (distance(at, b) < r) {
          if (b.kind !== 4) b.dazed = Math.max(b.dazed, stun);
          s.damage(b, power * mult, source);
        }
    };
    switch (skill) {
      case traps:
        this.traps.push({
          ...p,
          kind: this.trapIndex++ % 3,
          level,
          until: t + 16,
        });
        break;
      case boar:
      case tanuki: {
        const angle = Math.atan2(g.y - p.y, g.x - p.x);
        this.pets.push({
          ...p,
          pet: skill - boar,
          vx: 320 * Math.cos(angle),
          vy: 320 * Math.sin(angle),
          until: t + 1.6,
          hit: new Set(),
          damage: power * (this.path?.id === boar ? 3 : 2),
          source,
        });
        break;
      }
      case meal: {
        const heal = Math.min(s.maxHp - s.hp, 8 + level * 5);
        s.hp += heal;
        s.fx({ x: p.x, y: p.y - 24 }, 24, green, "いただきます +" + heal, 0.85);
        break;
      }
      case friends:
        s.sound(beat === 2 ? "shotgun" : "slap");
        wave(g, 55, 1, 0.25, ["１", "２", "３！"][beat]);
        break;
      case couple: {
        const accent = a.band === 1 || beat % 2 === 0;
        s.sound("asaDrum");
        const finish = beat === 7 && a.band === 4;
        if (accent || finish) s.sound("electric");
        if (finish) s.sound("strum");
        if (a.band >= 3 && beat % 4 === 2) {
          s.sound("strum");
          s.sound("kawaVocal");
        }
        if (a.band === 4 && (beat % 4 === 0 || finish)) s.sound("asaBass");
        wave(g, finish ? 260 : 90 + (a.band - 1) * 26,
          finish ? 3 : accent ? 0.75 : 0.35, beat === 0 ? 1 : 0,
          finish ? "♫!" : accent ? "♪" : "");
        break;
      }
      case quarrel:
        wave(
          { x: p.x + (beat ? 46 : 0), y: p.y },
          121,
          1.2,
          0.35,
          beat ? "なんで！？" : "Kawa！",
        );
        break;
      case ito:
        for (const b of s.guests)
          if (b.hp > 0 && distance(p, b) < 260) {
            const fast = b.speed > 65;
            if (fast && b.kind !== 4) b.dazed = Math.max(b.dazed, 2);
            s.fx(b, 19, amber, fast ? "速" : "隙", 0.55);
            s.damage(
              b,
              (power + (fast ? 0 : Math.min(power * 2, b.max * 0.12))) *
                (s.hp < s.maxHp / 2 ? 2 : 1),
              source,
            );
          }
        break;
      case pin:
        s.sound("ping");
        this.marked = g;
        this.markEnd = t + 2 + level;
        s.fx(g, 31, amber, "LOCK ON", 0.54);
        s.damage(g, power, source);
        break;
      case wedding:
        s.hurt = Math.max(s.hurt, 1 + level * 0.4);
        wave(p, 168, 1, 2, "");
        s.fx(
          { x: p.x, y: p.y - 65 },
          0,
          "#ffcae6",
          "誰か知らないけど…お幸せに！",
          0.9,
        );
        break;
    }
  }
}

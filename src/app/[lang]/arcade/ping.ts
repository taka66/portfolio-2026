import { tea } from "./drinks";
import { personalSkill } from "./growth";
import { HouseCat, houseCat, releaseAt } from "./pingCat";
import { Rivalry, rivalry } from "./rivalry";
import type { Guest, Point, Shift } from "./game";
import { clamp, W, H } from "./field";
import { dishShelf, pourOver, scatter, bowling, golf, pinfall, nearest, PinPlay } from "./pingPins";
import { rifle, traps, boar, tanuki, meal, friends, couple, quarrel, ito, pin, wedding } from "./pingIds";
export * from "./pingIds";

// Keep Mura, Nana and Rio's existing discovery IDs intact.
export { dishShelf, pourOver };
export const homeMenu = [
  ["とっておきの器", "Porcelain wall", "和皿を飾った棚で敵の進路と飛び道具を防ぐ。強化で長持ち", "Display Japanese plates to block guests and shots. Upgrades last longer."],
  ["一杯ずつ、丁寧に", "Slow pour", "コーヒーの香りで近くの客が一度立ち止まる。強化で範囲と時間アップ", "The aroma stops each nearby guest once. Upgrades increase radius and duration."],
] as const;
export const rotation = [
  [traps, 5], [boar, 7], [tanuki, 8], [meal, 21],
  [friends, 10], [couple, 10], [quarrel, 10], [ito, 15],
  [pin, 8], [wedding, 18], [dishShelf, 14], [pourOver, 12],
  [scatter, 9], [bowling, 10], [golf, 12], [pinfall, 11], [rivalry, 20], [houseCat, 14],
] as const;
const brewTime = 1.25;
const shelfTime = 0.62;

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
    "MuraとChiが左右から挟み、Pingと3連撃",
    "Mura and Chi flank the target for a triple strike with Ping.",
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
  play?: PinPlay;
  rivalry?: Rivalry;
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
const women = new Set([7, 12, 14, 22, 31]);
const amber = "#ffc95c",
  green = "#b6ed82";
export class Ping {
  cat?: HouseCat;
  sorrowUntil = 0;
  path?: (typeof pingPaths)[number];
  marked?: Guest;
  markEnd = 0;
  fired = -Infinity;
  traps: Trap[] = [];
  pets: Animal[] = [];
  action?: Action;
  get held() {
    const a = this.action;
    return a?.skill === pinfall && a.play && a.play.hits < 3 && a.target.kind !== 4 ? a.target : undefined;
  }
  get fullBand() { return this.action?.band === 4; }
  shelf?: Point & { until: number };
  coffee?: Point & { until: number; radius: number; level: number; served: WeakSet<Guest> };
  private pauses = new WeakMap<Guest, number>();
  smelling(g: Guest, time: number) {
    return (this.pauses.get(g) ?? 0) > time;
  }
  block(s: Shift, shot: Point) {
    const wall = this.shelf;
    if (!wall || wall.until <= s.time || distance(wall, shot) > 34) return false;
    s.report.blocks++;
    s.fx(shot, 18, "#a5efff", "守", 0.3);
    s.sound("ping");
    return true;
  }
  repel(g: Guest) {
    const wall = this.shelf;
    if (!wall) return;
    const d = distance(wall, g);
    if (d >= 30 + g.r) return;
    const a = Math.atan2(g.y - wall.y, g.x - wall.x);
    g.x = wall.x + Math.cos(a) * (30 + g.r);
    g.y = wall.y + Math.sin(a) * (30 + g.r);
  }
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
    if (this.cat?.tick(s, dt)) this.cat = undefined;
    if (this.shelf && t >= this.shelf.until) this.shelf = undefined;
    if (this.coffee && t >= this.coffee.until) this.coffee = undefined;
    const cup = this.coffee;
    if (cup) for (const g of s.guests) {
      if (g.hp <= 0 || g.kind === 4 || cup.served.has(g) || distance(g, cup) > cup.radius) continue;
      cup.served.add(g);
      s.report.pausedGuests++;
      const pause = 1.5 + 0.5 * cup.level;
      this.pauses.set(g, t + pause);
      g.dazed = Math.max(g.dazed, pause);
      s.fx({ x: g.x, y: g.y - 36 }, 0, "#ffdfab", "いい香り…", 0.85);
    }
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
      if (a.skill === houseCat) {
        if (!a.beat && age >= releaseAt) {
          a.beat++;
          this.cat = new HouseCat(s, a.sourceSide, a.level, a.source);
          s.sound("ping");
        }
        if (age >= 1) this.action = undefined;
        return;
      }
      if (a.rivalry) {
        if (a.rivalry.tick(s, a.level, a.source)) this.action = undefined;
        return;
      }
      if (a.play) {
        if (a.play.tick(s, age, a.target, a.level, a.source, a.sourceSide)) this.action = undefined;
        return;
      }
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
      if (a.skill === dishShelf || a.skill === pourOver) {
        const shelf = a.skill === dishShelf;
        const at = shelf ? shelfTime : brewTime;
        if (!a.beat && age >= at) {
          const dx = a.target.x - s.p.x, dy = a.target.y - s.p.y;
          const angle = Math.atan2(dy, dx);
          if (shelf) {
            s.report.walls++;
            this.shelf = {
              x: clamp(s.p.x + 60 * Math.cos(angle), 30, W - 30),
              y: clamp(s.p.y + 60 * Math.sin(angle), 30, H - 30),
              until: t + 3 + 2 * a.level,
            };
            if (a.level >= 2 && s.upgrades[houseCat] >= 2) {
              this.cat ??= new HouseCat(s, a.sourceSide, s.upgrades[houseCat], s.catSource);
              this.cat.x = this.shelf.x;
              this.cat.y = this.shelf.y;
              s.floor.burst(s, this.shelf, 145, 4 + a.level, "大惨事！", "#8ceaff", s.catSource);
            }
          } else {
            const iced = a.level >= 2 && s.upgrades[tea] >= 2;
            s.report.pours++;
            this.coffee = {
              x: clamp(s.p.x + a.sourceSide * 26, 12, W - 12), y: s.p.y,
              until: t + (iced ? 8 : 5), radius: 85 + 20 * a.level + (iced ? 45 : 0), level: a.level, served: new WeakSet(),
            };
          }
          a.beat++;
          s.sound("ping");
        }
        if (age >= at + 0.18) this.action = undefined;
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
    const primary = this.target(s);
    if (!primary) return;
    const count = rotation.length;
    for (let i = 0; i < count; i++) {
      const [skill, delay] = rotation[this.cursor];
      this.cursor = (this.cursor + 1) % count;
      const level = s.upgrades[skill];
      if (
        !level ||
        t < (this.ready.get(skill) ?? 0) ||
        (skill === meal && s.hp > s.maxHp * 0.8)
      )
        continue;
      const target = skill === pinfall ? nearest(s, level) : primary;
      if (!target) continue;
      const social =
        skill >= friends && skill <= quarrel && this.path?.id === friends;
      this.ready.set(skill, t + personalSkill.pingDelay(delay,level) * (social ? 0.7 : 1));
      this.next = t + 1.35;
      this.action = {
        skill,
        sourceSide: skill >= dishShelf ? (target.x < s.p.x ? -1 : 1) : s.p.x < 100 ? -1 : 1,
        band: skill === couple ? bandStage(s.level, level) : 0,
        target,
        level,
        start: t,
        rivalry: skill === rivalry ? new Rivalry(t) : undefined,
        play: skill >= scatter && skill <= pinfall ? new PinPlay(s, skill, target, level) : undefined,
        source: skill >= scatter ? s.pinSource + skill - scatter
          : skill >= dishShelf ? 0 : base + skill - rifle,
        beat: 0,
      };
      if (skill !== dishShelf && skill !== pourOver) s.cast(this.action.source);
      if (skill === couple) s.report.teams++;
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
        wave(g, 55 + 22 * (level - 1), 1, 0.25, ["１", "２", "３！"][beat]);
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
        wave(g, finish ? 260 : 90 + (a.band - 1) * 26 + 16 * (level - 1),
          finish ? 3 : accent ? 0.75 : 0.35, beat === 0 ? 1 : 0,
          finish ? "♫!" : accent ? "♪" : "");
        break;
      }
      case quarrel:
        wave(
          { x: p.x + (beat ? 46 : 0), y: p.y },
          121 + 16 * (level - 1),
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

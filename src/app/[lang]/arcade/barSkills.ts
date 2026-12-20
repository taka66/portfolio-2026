import type { Shift, Guest, Point } from "./game";
import { last500 } from "./tomoDuel";

// Keep previous menu and discovery IDs intact.
export const squat = last500 + 1, outburst = squat + 1, kiss = squat + 2,
  coverMune = squat + 3, coverMegu = squat + 4;
export const barMenu = [
  ["人生に悩んで屈伸", "Existential squats", "2回しゃがんで攻撃をかわし、立ち上がるたびに周囲を攻撃してHPを回復", "Duck twice with invincibility. Each rise hits nearby guests and restores HP."],
  ["フツーに殺しますよ", "I’ll literally kill you", "嫌いな客が近づくか、4人以上に囲まれると発狂。周囲を攻撃してひるませる", "Scream when a special guest approaches or a crowd surrounds you. Damage and stun nearby guests."],
  ["ちゅっ多様性", "Kiss roulette", "投げキスで普通の客を即撃破、または7秒間味方にする（最大3人）。ボスや特別な客にはダメージ", "Blow kisses to KO ordinary guests or recruit them for 7s. Bosses and special guests take damage instead."],
  ["救いのMuneの代打", "Cover for Mune", "酔い潰れたMuneに代わって料理を振る舞う。周囲を攻撃し、HPを回復", "Take over the kitchen for a passed-out Mune. Serve a hot meal to damage nearby guests and heal."],
  ["救いのMeguの代打", "Cover for Megu", "酔い潰れたMeguに代わって生ビールを配り、近くの客にダメージを与えて足止め", "Take over the taps for a passed-out Megu. Serve beer to damage and stun nearby guests."],
] as const;
export const barDelay = (id: number, level: number) =>
  [13, 10, 8, 15, 12][id - squat] - (level - 1) * 0.75;
type Flight = { from: Point; target: Guest; start: number; id: number; source: number };
type Cast = { id: number; start: number; beat: number; face: number; source: number; targets: Guest[] };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const ordinary = (g: Guest) => g.kind !== 4 && !g.special && !g.vip && !g.lucky && g.role === undefined;
export const flightTime = 0.44;

export class BarSkills {
  action?: Cast;
  flights: Flight[] = [];
  private ready = new Map<number, number>();
  private rest = 0;

  tick(s: Shift, canStart: boolean) {
    const t = s.time;
    for (let i = this.flights.length - 1; i >= 0; i--) {
      const f = this.flights[i];
      if (t - f.start < flightTime && f.target.hp > 0) continue;
      this.flights.splice(i, 1);
      const g = f.target;
      if (g.hp <= 0 || !s.guests.includes(g)) continue;
      const level = s.upgrades[f.id];
      if (f.id === kiss && ordinary(g) && g !== s.finale && g !== s.overtime?.boss) {
        if (s.random() < 0.5 && s.traits.buddies.length < 3) {
          g.hp = 0;
          s.traits.addBuddy(s, g, f.source);
        } else {
          const index = s.staff.invited.indexOf(g);
          if (index >= 0) s.staff.invited.splice(index, 1);
          s.damage(g, g.hp, f.source);
          s.fx(g, 26, "#ff83bf", "♥ KO", 0.45);
        }
      } else {
        if (f.id === coverMegu && g.kind !== 4) g.dazed = Math.max(g.dazed, 1.6);
        s.damage(g, s.power * (2 + level), f.source);
        s.fx(g, 22, f.id === kiss ? "#ff83bf" : "#ffcf56", f.id === kiss ? "♥" : "乾杯！", 0.45);
      }
    }
    if (!this.action) {
      if (!canStart || t < this.rest || s.encore.cut || s.spotlight.active) return;
      for (const id of s.isStaff ? [outburst, squat, kiss] : [coverMune, coverMegu]) {
        const level = s.upgrades[id];
        if (!level || t < (this.ready.get(id) ?? 0)) continue;
        const range = id === kiss || id === coverMegu ? 285 : id === outburst ? 132 : 145;
        const near = s.guests.filter(g => g.hp > 0 && !s.entering(g) && distance(g, s.p) <= range)
          .sort((a,b) => distance(a,s.p) - distance(b,s.p));
        if (!near.length || (id === outburst && near.length < 4 &&
            !near.some(g => g.special || g.vip || g.role !== undefined || g.kind === 4))) continue;
        const source = s.barSource + id - squat;
        this.action = { id, start: t, beat: 0, face: near[0].x < s.p.x ? -1 : 1, source, targets: near };
        this.ready.set(id, t + barDelay(id, level));
        s.cast(source);
        if (id === squat) s.hurt = Math.max(s.hurt, 1.2);
        if (id === outburst) s.sound("smash");
        break;
      }
    }
    const a = this.action;
    if (!a) return;
    const { id, source } = a, age = t - a.start, level = s.upgrades[id];
    const serve = id >= coverMune;
    const hitAt = id === squat ? 0.42 + a.beat * 0.55 : serve ? 0.85 : 0.22;
    if (a.beat < (id === squat ? 2 : 1) && age >= hitAt) {
      a.beat++;
      if (id === kiss || id === coverMegu) {
        const count = id === kiss ? 1 + Math.floor(level / 2) : 4 + level;
        const targets = a.targets.filter(g => g.hp > 0).slice(0, count);
        targets.forEach((target, i) => this.flights.push({
          id, target, source, start: t + i * 0.045,
          from: { x: s.p.x + a.face * (serve ? 27 : 20), y: s.p.y - (serve ? 15 : 25) },
        }));
        s.sound(serve ? "cheers" : "pop");
      } else if (id === outburst) {
        const radius = 145 + level * 15;
        for (const g of s.guests)
          if (g.hp > 0 && g.kind !== 4 && distance(g,s.p) < radius) g.dazed = Math.max(g.dazed, 1.5);
        s.floor.burst(s, s.p, radius, 3 + level, "!!", "#ff5476", source);
      } else {
        const heal = Math.min(s.maxHp - s.hp, serve ? 5 + 2 * level : level + 1);
        s.hp += heal;
        s.sound(serve ? "bell" : "slap");
        s.floor.burst(s, s.p, serve ? 185 : 145, (serve ? 3 : 1) + level,
          heal ? "HP +" + heal : serve ? "できた！" : "…", "#79ffe3", source);
      }
    }
    if (age >= (serve ? 1.65 : id === squat ? 1.2 : 0.9)) {
      this.action = undefined;
      this.rest = t + 0.65;
    }
  }
}

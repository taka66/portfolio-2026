import type { Guest, Point, Shift } from "./game";
import { W, H, clamp } from "./field";
import { waterBreak } from "./rio";

export const dishShelf = waterBreak + 1, pourOver = dishShelf + 1;
export const scatter = pourOver + 1, bowling = scatter + 1, golf = bowling + 1, pinfall = golf + 1;
export const pinMenu = [
  ["ピンだらけ！", "Pin parade", "画びょう、待ち針、ボウリングのピンを次々と落として攻撃", "Drop pushpins, sewing pins and bowling pins in succession."],
  ["ストライク！", "Strike!", "球で敵を貫き、10本のピンを倒して周囲に追撃", "Roll through guests and scatter ten pins for an area hit."],
  ["ホールインワン", "Hole in one", "旗を狙って高く打ち上げ、カップの周りに大ダメージ", "Chip into the cup for a powerful area hit."],
  ["ピンフォール", "Pinfall", "近くの相手を押さえ込み、3カウントで倒す。ボスには大ダメージ", "Pin the closest guest for a three-count. Bosses take heavy damage."],
] as const;

const dist = (a: Point, b: Point) => Math.hypot(a.x-b.x, a.y-b.y);
export function nearest(s: Shift, rank: number) {
  let best: Guest | undefined;
  let reach = 60 + 10 * rank;
  for (const g of s.guests) {
    if (g.hp <= 0 || s.entering(g)) continue;
    const d = dist(s.p, g);
    if (d <= reach) {
      reach = d;
      best = g;
    }
  }
  return best;
}

export const release = 0.48, landing = 1.12;
export const dropAt = (i: number) => 0.32 + i * 0.13;
export const flight = (age: number) => clamp((age-release)/(landing-release), 0, 1);
export class PinPlay {
  aim: Point;
  start?: Point;
  drops: Point[] = [];
  struck = new Set<Guest>();
  hits = 0;
  constructor(s: Shift, readonly skill: number, target: Guest, rank: number) {
    this.aim = { x: target.x, y: target.y };
    if (skill === golf) {
      this.aim.x = clamp(target.x + (target.x < s.p.x ? -1 : 1) * 28, 16, W-16);
      this.aim.y = clamp(target.y + 18, 12, H-12);
    }
    if (skill !== scatter) return;
    const guests = s.guests.filter(g => g.hp > 0 && dist(g,s.p) < 280);
    for (let i = 0; i < 3 + rank * 2; i++) {
      const g = guests[i % guests.length] ?? target;
      const a = i * 2.4, r = i < guests.length ? 0 : 30 + i * 2;
      this.drops.push({x: clamp(g.x + r*Math.cos(a), 10, W-10), y: clamp(g.y + r*Math.sin(a), 10, H-10)});
    }
  }
  ball(u: number) {
    const from = this.start ?? this.aim;
    return {x: from.x + (this.aim.x-from.x)*u, y: from.y + (this.aim.y-from.y)*u};
  }
  tick(s: Shift, age: number, g: Guest, rank: number, source: number, dir: number) {
    const power = s.power * (1 + (rank-1)*0.4);
    const impact = (at: Point, radius: number, strength: number, label: string) => {
      s.fx(at, radius, "#ffce73", label, 0.46);
      for (const other of s.guests)
        if (other.hp > 0 && dist(at, other) <= radius + other.r)
          s.damage(other, power * strength, source);
    };
    if (this.skill === pinfall) {
      if (this.hits === 3) return age >= 1.65;
      if (g.hp <= 0 || !s.guests.includes(g)) return true;
      if (g.kind !== 4) {
        g.x = s.p.x + dir * 18;
        g.y = s.p.y;
      }
      if (age >= 0.45 + this.hits * 0.4) {
        this.hits++;
        s.sound(this.hits === 3 ? "bell" : "slap");
        if (this.hits === 3) {
          s.damage(g, g.kind === 4 ? power * 8 : Math.ceil(g.hp / s.ping.multiplier(g,s.time)), source);
        }
      }
      return false;
    }
    if (this.skill === scatter) {
      while (this.hits < this.drops.length && age >= dropAt(this.hits)) {
        const i = this.hits++;
        s.sound("ping");
        impact(this.drops[i], 42, 0.85, "");
      }
      return age >= dropAt(this.drops.length-1) + 0.38;
    }
    if (age < release) return false;
    if (!this.start) {
      this.start = { x: s.p.x + 17 * dir, y: s.p.y + 15 };
      s.sound("throw");
    }
    if (this.skill === bowling && !this.hits) {
      const ball = this.ball(flight(age));
      for (const other of s.guests) {
        if (other.hp <= 0 || this.struck.has(other) || dist(ball, other) > 14 + other.r) continue;
        this.struck.add(other);
        s.damage(other, power * 2, source);
      }
    }
    if (!this.hits && age >= landing) {
      this.hits++;
      s.sound(this.skill === golf ? "bell" : "smash");
      if (this.skill === golf) impact(this.aim, 112, 5, "HOLE IN ONE!");
      else impact(this.aim, 94, 3, "STRIKE!");
    }
    return age >= landing + 0.5;
  }
}

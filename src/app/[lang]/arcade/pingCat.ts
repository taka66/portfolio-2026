import type { Guest, Shift } from "./game";
import { rivalry } from "./rivalry";

export const houseCat = rivalry + 1;
export const catCard = [
  "猫の手も借りたい", "A helping paw",
  "ケージから飼い猫を出す。近くの敵を追いかけて、飛びついて猫パンチ！",
  "Let your cat out of its carrier to chase and swat nearby guests.",
] as const;
export const releaseAt = 0.65;

export class HouseCat {
  x: number;
  y: number;
  until: number;
  frame = 3;
  lift = 0;
  private next = 0;

  constructor(s: Shift, public dir: number, readonly rank: number, readonly source: number) {
    this.x = s.p.x + dir * 26;
    this.y = s.p.y;
    this.until = s.time + 4 + rank;
  }

  tick(s: Shift, dt: number) {
    const t = s.time;
    const remaining = this.until - t;
    this.lift = 0;
    if (remaining <= 0) return true;
    if (remaining < 0.55) {
      this.frame = 8;
      return false;
    }
    if (this.next - t > 0.42) {
      this.frame = 7;
      this.lift = 6;
      return false;
    }
    let distance = Infinity;
    let target: Guest | undefined;
    for (const g of s.guests) {
      if (g.hp <= 0) continue;
      const d = Math.hypot(g.x - this.x, g.y - this.y);
      if (d < distance) {
        distance = d;
        target = g;
      }
    }
    const goal = target ?? s.p;
    const dx = goal.x - this.x, dy = goal.y - this.y;
    const gap = Math.hypot(dx, dy) - (target ? target.r + 8 : 30);
    if (Math.abs(dx) > 1) this.dir = Math.sign(dx);
    if (gap > 0.01) {
      const step = Math.min(gap, dt * 235) / Math.hypot(dx, dy);
      this.x += dx * step;
      this.y += dy * step;
      this.frame = 4 + Math.floor(t * 10) % 2;
    } else this.frame = target ? 3 : 8;
    if (target && gap <= 24 && t >= this.next - 0.2) {
      this.frame = 6;
      this.lift = 10;
      if (gap <= 0.01 && t >= this.next) {
        this.next = t + 0.62;
        this.frame = 7;
        s.fx(target, 18, "#ffca76", "", 0.18);
        s.damage(target, s.power * (1 + this.rank * 0.5), this.source);
      }
    }
    return false;
  }
}

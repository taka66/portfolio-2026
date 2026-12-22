import { W, H } from "./field";
import type { Guest, Point, Shift } from "./game";

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export class ChiBoxer {
  x: number;
  y: number;
  face: number;
  frame = 0;
  private last: number;
  private next: number;
  private punch = 0;
  private readonly start: number;

  constructor(s: Shift) {
    this.start = this.last = s.time;
    this.next = s.time + 0.4;
    this.face = s.p.x + 36 < W - 15 ? 1 : -1;
    this.x = s.p.x + this.face * 36;
    this.y = s.p.y;
  }

  tick(s: Shift, source: number) {
    const t = s.time, dt = Math.min(0.08, t - this.last);
    this.last = t;
    if (t - this.start >= 8) return false;
    if (t - this.start < 0.32) return true;
    const recovery = this.next - t;
    if (recovery > 0 && this.frame === 7) {
      if (recovery < 0.45) this.frame = 8;
      return true;
    }
    if (recovery > 0 && this.frame === 8 && recovery > 0.3) return true;
    if (recovery > 0.13 && (this.frame === 3 || this.frame === 5)) return true;

    let target: Guest | undefined, nearest = Infinity;
    for (const g of s.guests) {
      if (g.hp <= 0 || distance(g, s.p) > 210) continue;
      const d = distance(this, g);
      if (d < nearest) {
        nearest = d;
        target = g;
      }
    }
    const at = target ?? s.p;
    const side = at.x < 42 ? -1 : at.x > W - 42 ? 1 : at.x < this.x ? -1 : 1;
    this.face = side;
    const dx = at.x - side * (target ? 26 : 38) - this.x;
    const dy = at.y - this.y;
    const d = Math.hypot(dx, dy);
    if (d > 0) {
      const step = Math.min(1, dt * 275 / d);
      this.x = Math.max(15, Math.min(W - 15, this.x + dx * step));
      this.y = Math.max(15, Math.min(H - 15, this.y + dy * step));
    }
    this.frame = d > 2 ? 1 + Math.floor(t * 10) % 2 : 4;
    if (!target || d > 12) return true;
    if (recovery > 0) {
      if (this.punch === 2) this.frame = 6;
      return true;
    }

    // Jab, straight, then a sweeping hook that catches the surrounding crowd.
    const punch = this.punch;
    this.frame = [3, 5, 7][punch];
    this.next = t + [0.29, 0.37, 0.61][punch];
    this.punch = (punch + 1) % 3;
    const power = s.power * [0.65, 1.3, 1][punch];
    for (const g of s.guests) {
      if (g !== target && (punch !== 2 || g.hp <= 0 || distance(this, g) > 52 + g.r))
        continue;
      s.damage(g, power, source);
      s.fx(g, 12, punch === 2 ? "#ccff51" : "#ffcf64", "✦", 0.18);
    }
    return true;
  }
}

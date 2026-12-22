import { W, H, clamp } from "./field";
import type { Guest, Shift } from "./game";

export class ChiStumbler {
  x: number;
  y: number;
  face = 1;
  frame = 0;
  private readonly start: number;
  private last: number;
  private nextRush: number;
  private rush?: { at: number; dx: number; dy: number };
  private hit = new Set<Guest>();

  constructor(s: Shift) {
    this.start = this.last = s.time;
    this.nextRush = s.time + 0.9;
    this.x = s.p.x < 55 ? s.p.x + 38 : s.p.x - 38;
    this.y = clamp(s.p.y + 18, 15, H - 15);
  }

  private move(dx: number, dy: number) {
    this.x = clamp(this.x + dx, 15, W - 15);
    this.y = clamp(this.y + dy, 15, H - 15);
  }

  tick(s: Shift, source: number) {
    const age = s.time - this.start;
    if (age >= 8) return false;
    const dt = Math.min(0.08, s.time - this.last);
    this.last = s.time;
    if (age < 0.35) return true;

    if (this.rush) {
      const { at, dx, dy } = this.rush;
      const t = s.time - at;
      if (t < 0.18) this.frame = 3;
      else if (t < 0.52) {
        this.frame = t < 0.4 ? 4 : 5;
        this.move(dx * 285 * dt, dy * 285 * dt);
        for (const g of s.guests) {
          if (g.hp <= 0 || this.hit.has(g) || Math.hypot(g.x - this.x, g.y - this.y) > 21 + g.r)
            continue;
          this.hit.add(g);
          s.damage(g, 2.5 * s.power, source);
          if (g.kind !== 4) g.dazed = Math.max(g.dazed, 0.55);
          s.fx(g, 18, "#ffd788", "✦", 0.22);
        }
      } else if (t < 0.66) this.frame = 6;
      else if (t < 0.94) this.frame = 7;
      else if (t < 1.14) this.frame = 8;
      else {
        this.rush = undefined;
        this.nextRush = s.time + 0.55;
        this.hit.clear();
      }
      return true;
    }

    let target: Guest | undefined, nearest = Infinity;
    for (const g of s.guests) {
      if (g.hp <= 0 || Math.hypot(g.x - s.p.x, g.y - s.p.y) > 210) continue;
      const d = Math.hypot(g.x - this.x, g.y - this.y);
      if (d < nearest) {
        target = g;
        nearest = d;
      }
    }
    const at = target ?? s.p;
    const angle = Math.atan2(at.y - this.y, at.x - this.x);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    this.face = dx < 0 ? -1 : 1;
    // Stagger across the approach, then commit to one direction through the crowd.
    const sway = Math.sin(age * 10);
    this.frame = sway > 0 ? 1 : 2;
    if (target && nearest <= 58 && s.time < this.nextRush) {
      this.move(-dy * sway * 142 * dt, dx * sway * 142 * dt);
    } else if (target && nearest <= 58) {
      this.rush = { at: s.time, dx, dy };
      this.frame = 3;
    } else if (target || Math.hypot(s.p.x - this.x, s.p.y - this.y) > 42) {
      this.move((dx * 178 - dy * sway * 142) * dt, (dy * 178 + dx * sway * 142) * dt);
    }
    return true;
  }
}

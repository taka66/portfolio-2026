import type { Shift } from "./game";
import { W } from "./field";

const period = 0.92;
const turns = 3;
const duration = turns * period + 0.3;

export class SleepyDuet {
  private start = -Infinity;
  private ready = 0;
  private waves = 0;
  private facing = 1;

  live(t: number) {
    return t - this.start < duration;
  }

  frame(t: number) {
    const age = t - this.start;
    return age >= period * turns ? 0 : Math.floor((age * 8) / period) % 8;
  }

  tick(s: Shift, level: number, source: number) {
    const t = s.time;
    if (!this.live(t)) {
      if (
        s.comedy.act ||
        t < this.ready ||
        s.spotlight.active ||
        t < s.spotlight.cutUntil ||
        t < s.kawa.until ||
        t < s.kawa.drinkUntil ||
        s.kawa.steps ||
        t - s.kawa.reconciliation.started < 6.8 ||
        s.encore.cut ||
        !s.guests.some(
          (g) =>
            g.hp > 0 &&
            Math.hypot(g.x - s.p.x, g.y - s.p.y) < 130 + level * 15 + g.r,
        )
      )
        return false;
      this.facing = s.p.x < 60 ? -1 : s.p.x > W - 60 ? 1 : s.face;
      s.cast(source);
      s.report.teams++;
      this.start = t;
      this.ready = t + 14;
      this.waves = 0;
      s.sound("strum");
    }
    if (this.waves < turns && t - this.start >= (this.waves + 1) * period) {
      this.waves++;
      // Crown of the sleeping partner on the first frame of each turn.
      const head = { x: s.p.x - 30 * this.facing, y: s.p.y - 9 };
      const radius = 130 + 15 * level;
      s.fx(head, radius, "#71eaff", "♪", 0.55);
      s.sound("bass");
      for (const g of s.guests) {
        if (g.hp > 0 && Math.hypot(g.x - head.x, g.y - head.y) <= radius + g.r)
          s.damage(g, s.power * (0.8 + level * 0.35), source);
      }
    }
    return true;
  }

  draw(
    c: CanvasRenderingContext2D,
    s: Shift,
    sheet: HTMLImageElement,
    reduce: boolean,
  ) {
    const frame = reduce ? 0 : this.frame(s.time);
    c.save();
    c.translate(Math.round(s.p.x), Math.round(s.p.y));
    c.scale(this.facing, 1);
    c.fillStyle = "#29183255";
    c.beginPath();
    c.ellipse(-15, 22, 34, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.drawImage(
      sheet,
      (frame % 4) * 96,
      Math.floor(frame / 4) * 96,
      96,
      96,
      -53,
      -48,
      74,
      74,
    );
    const phase = reduce ? 0 : ((s.time - this.start) % period) / period;
    c.font = "bold 11px monospace";
    c.strokeStyle = "#21233d";
    c.lineWidth = 3;
    for (const [label, x, y, color] of [
      ["Zz", -41, -31, "#adf7ff"],
      ["♫", 20, -39, "#ffdb59"],
    ] as const) {
      c.save();
      c.translate(x, y - phase * 9);
      c.scale(this.facing, 1);
      c.strokeText(label, 0, 0);
      c.fillStyle = color;
      c.fillText(label, 0, 0);
      c.restore();
    }
    c.restore();
  }
}

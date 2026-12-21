import { personalSkill } from "./growth";
import type { Shift } from "./game";

const rise = 0.84,
  land = 3.84,
  end = 4.48;
export class Levitation {
  private start = -Infinity;
  private ready = 0;
  private pulses = 0;
  active(t: number) {
    return t - this.start < end;
  }
  tick(s: Shift, level: number, source: number) {
    const t = s.time;
    if (!this.active(t)) {
      if (
        !level ||
        t < this.ready ||
        s.mune.car.riding ||
        s.comedy.act ||
        s.mune.stage ||
        s.encore.cut ||
        s.drinks.show ||
        s.spotlight.superMove.live(t) ||
        s.mune.pose(t, false) !== undefined ||
        !s.guests.some((g) => g.hp > 0)
      )
        return;
      s.cast(source);
      this.start = t;
      this.ready = t + 16;
      this.pulses = 0;
      s.sound("bell");
    }
    const age = t - this.start;
    if (this.pulses < 5 && age >= rise + 0.3 + this.pulses * 0.6) {
      this.pulses++;
      if (this.pulses === 1) s.sound("bass");
      for (const g of s.guests)
        if (g.hp > 0) s.damage(g, s.power * personalSkill.levitate(level), source);
    }
  }
  pose(t: number) {
    const a = t - this.start;
    if (a >= end) return;
    if (a < rise) return Math.min(3, Math.floor(a / 0.2));
    if (a < land) return a < rise + 0.28 || a > land - 0.23 ? 4 : 5;
    return Math.min(3, Math.floor((end - a) / 0.15));
  }
  draw(
    c: CanvasRenderingContext2D,
    s: Shift,
    sheet: HTMLImageElement,
    plum: boolean,
    reduce: boolean,
  ) {
    const age = s.time - this.start,
      frame = this.pose(s.time);
    if (frame === undefined) return;
    const lift = Math.max(
      0,
      Math.min(1, (age - rise) / 0.35, (land - age) / 0.35),
    );
    const y = -Math.round(
      lift * (reduce ? 14 : 24 + 3 * Math.sin((age - rise) * 4)),
    );
    c.save();
    c.translate(Math.round(s.p.x), Math.round(s.p.y));
    c.fillStyle = "#24122b66";
    c.beginPath();
    c.ellipse(0, 22, 21 - lift * 7, 4, 0, 0, 2 * Math.PI);
    c.fill();
    if (lift > 0) {
      c.save();
      c.translate(0, y - 15);
      c.strokeStyle = "#ffe88a";
      c.fillStyle = "#ffce51";
      c.globalAlpha = lift * 0.21;
      c.beginPath();
      c.arc(0, 0, 37, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = lift * 0.86;
      c.lineWidth = 1.5;
      c.stroke();
      if (!reduce) c.rotate(age * 0.42);
      for (let i = 0; i < 24; i++) {
        c.rotate(Math.PI / 12);
        c.fillRect(-1, 40, 2, i % 2 ? 5 : 10);
      }
      c.restore();
      if (!reduce) {
        const phase = (age - rise - 0.3) / 0.6;
        if (phase >= 0 && phase < 5) {
          c.save();
          c.globalAlpha = 0.82 * (1 - (phase % 1));
          c.strokeStyle = "#ffe68c";
          c.lineWidth = 3;
          c.beginPath();
          c.arc(0, y - 12, 34 + (phase % 1) * 210, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        }
      }
    }
    c.scale(s.face, 1);
    c.drawImage(sheet, frame * 96, plum ? 96 : 0, 96, 96, -37, y - 47, 74, 74);
    c.restore();
  }
}

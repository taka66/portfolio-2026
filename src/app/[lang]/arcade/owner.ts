import type { Guest, Point, Shift } from "./game";
import { Regular } from "./regulars";

const inks = ["#fff0bf", "#41dcff", "#ff505f"];
const fan = [-0.56, -0.28, 0, 0.28, 0.56];
const ring = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
const riff = [-0.32, 0, 0.32];
const patterns = [fan, ring, riff];
const flight = 1.6;

// One path function for both the warning line and the live hitbox.
export function crestPath(kind: number, angle: number, u: number) {
  const a = Math.PI * u;
  const along = kind === 2 ? 350 * u : 330 * Math.sin(a);
  const across =
    kind === 0
      ? 32 * Math.sin(2 * a)
      : kind === 1
        ? 64 * Math.sin(6 * a) * Math.sin(a)
        : 125 * Math.sin(a);
  return {
    x: along * Math.cos(angle) - across * Math.sin(angle),
    y: along * Math.sin(angle) + across * Math.cos(angle),
  };
}
type Note = Point & {
  angle: number;
  age: number;
  frame: number;
  speed: number;
  near?: boolean;
  grazed?: boolean;
};
export class Owner extends Regular {
  constructor() {
    super("mohawk");
  }
  electric = false;
  crest = 0;
  pattern = 0;
  private beat = 0;
  private notes: Note[] = [];
  private flying?: Point;
  private struck = false;
  private crestPass = { near: false, grazed: false };
  private enterPose(action: Owner["action"]) {
    this.action = action;
    this.age = 0;
  }
  override tick(s: Shift, g: Guest, dt: number) {
    this.impact = undefined;
    if (s.encore.cut || g.hp <= 0) return 0;
    let damage = 0;
    this.notes = this.notes.filter((n) => {
      n.age += dt;
      n.x += dt * n.speed * Math.cos(n.angle);
      n.y += dt * n.speed * Math.sin(n.angle);
      const distance = Math.hypot(n.x - s.p.x, n.y - s.p.y);
      if (s.isPing && s.ping.block(s, n)) return false;
      s.floor.pass(s, n, distance, 15);
      if (distance < 15) {
        this.impact = n;
        damage = n.frame === 11 ? 16 : 12;
        return false;
      }
      return n.age < 2.3;
    });
    if (g.dazed > 0 && this.action === "walk") return damage;
    // Hasten recovery, never the windup or projectile flight.
    this.age += this.action === "walk" || this.action === "brake" || this.action === "land"
      ? dt / s.attackInterval : dt;
    const t = this.age;
    const second = !!s.holdout?.second;
    if (this.action === "walk") {
      this.dir = g.x < s.p.x ? 1 : -1;
      const dist = Math.hypot(s.p.x - g.x, s.p.y - g.y);
      if (t >= (second ? 0.36 : 0.58) && dist <= 320) {
        this.angle = Math.atan2(s.p.y - g.y, s.p.x - g.x);
        this.electric = second;
        this.enterPose(this.beat % 2 === 0 ? "windup" : "chord");
      }
    } else if (this.action === "windup" && t >= 0.65) {
      this.enterPose("throw");
      this.struck = false;
      this.crestPass = { near: false, grazed: false };
      s.sound("throw");
    } else if (this.action === "throw") {
      const offset = crestPath(this.crest, this.angle, Math.min(1, t / flight));
      this.flying = { x: g.x + offset.x, y: g.y + offset.y };
      const distance = Math.hypot(this.flying.x - s.p.x, this.flying.y - s.p.y);
      if (!this.struck && s.isPing && s.ping.block(s, this.flying)) this.struck = true;
      if (!this.struck) s.floor.pass(s, this.crestPass, distance, 21);
      if (!this.struck && distance < 21) {
        damage = 19;
        this.struck = true;
      }
      if (t >= flight) {
        this.flying = undefined;
        this.crest = (this.crest + 1) % 3;
        this.beat++;
        this.enterPose("walk");
      }
    } else if (this.action === "chord") {
      const count = this.pattern === 2 ? 3 : this.electric ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const start = 0.7 + i * 0.24;
        if (t < start || t - dt >= start) continue;
        for (const [j, a] of patterns[this.pattern].entries()) {
          this.notes.push({
            x: g.x,
            y: g.y,
            angle: this.angle + a,
            age: 0,
            frame: this.electric ? 11 : 12 + (j % 4),
            speed: this.electric ? 260 : 188,
          });
        }
        s.sound(this.electric ? "zing" : "strum");
      }
      if (t >= 1.35 + (count - 1) * 0.24) {
        this.pattern = (this.pattern + 1) % patterns.length;
        this.beat++;
        this.enterPose("walk");
      }
    }
    return damage;
  }
  draw(
    c: CanvasRenderingContext2D,
    g: Guest,
    sheet: HTMLImageElement,
    reduce: boolean,
  ) {
    const sprite = (f: number, x: number, y: number, w: number) =>
      c.drawImage(
        sheet,
        (f % 4) * 96,
        576 + Math.floor(f / 4) * 96,
        96,
        96,
        x,
        y,
        w,
        w,
      );
    const t = this.age;
    c.save();
    c.translate(g.x, g.y);
    if (this.action === "windup" || (this.action === "chord" && t < 0.7)) {
      c.save();
      c.strokeStyle =
        this.action === "windup"
          ? inks[this.crest]
          : this.electric
            ? "#51ecff"
            : "#ff98d4";
      c.lineWidth = 2;
      c.setLineDash([5, 5]);
      c.beginPath();
      if (this.action === "windup") {
        c.moveTo(0, 0);
        for (let i = 1; i <= 64; i++) {
          const p = crestPath(this.crest, this.angle, i / 64);
          c.lineTo(p.x, p.y);
        }
      } else
        for (const a of patterns[this.pattern]) {
          c.moveTo(0, 0);
          c.lineTo(
            320 * Math.cos(this.angle + a),
            320 * Math.sin(this.angle + a),
          );
        }
      c.stroke();
      c.restore();
    }
    c.scale(this.dir, 1);
    if (g.flash > 0) c.filter = "brightness(1.6)";
    const regen = this.action === "throw" && t > 0.32;
    const lead = this.action === "chord" && this.electric;
    // Each crest has four rows of five poses. The new one grows while the old one flies.
    const style = regen ? (this.crest + 1) % 3 : this.crest;
    const pose = regen
      ? reduce
        ? 19
        : 16 + Math.min(3, Math.floor((t - 0.32) / 0.32))
      : lead
        ? reduce
          ? 14
          : 12 + Math.min(3, Math.floor(t * 5))
        : this.frame(g.step, reduce);
    c.drawImage(
      sheet,
      (pose % 5) * 96,
      960 + (style * 4 + Math.floor(pose / 5)) * 110,
      96,
      110,
      -56,
      regen || lead ? -95 : -88,
      112,
      128,
    );
    c.restore();
    if (this.flying) {
      c.save();
      c.translate(this.flying.x, this.flying.y);
      if (!reduce) c.rotate(t * 16);
      c.shadowColor = "#fff4d6";
      c.shadowBlur = 6;
      sprite(8 + this.crest, -24, -24, 48);
      c.restore();
    }
    for (const n of this.notes) sprite(n.frame, n.x - 17, n.y - 17, 34);
  }
}

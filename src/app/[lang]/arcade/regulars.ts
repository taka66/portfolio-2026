import { beat, danceLength, tickDancer } from "./dancer";
import { drawFigure, tickArtist } from "./artist";
import { Maltese } from "./maltese";
import type { RegularType } from "./guests";
import type { Guest, Point, Shift } from "./game";
import { W, H, clamp } from "./field";
import { clearTables } from "./tables";

type Action =
  | "walk"
  | "brace"
  | "dash"
  | "brake"
  | "shriek"
  | "dance"
  | "pose"
  | "drink"
  | "sleep"
  | "rage"
  | "jump"
  | "land"
  | "windup"
  | "throw"
  | "sketch"
  | "summon"
  | "point"
  | "pounce"
  | "fetch"
  | "chord";
type Shot = Point & { frame: number; angle: number; age: number; hit: boolean };
const slamRadius = 76;
const delta = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export class Regular {
  action: Action = "walk";
  age = 0;
  dir = 1;
  private alternate: boolean;
  private origin = { x: 0, y: 0 };
  aim = { x: 0, y: 0 };
  angle = 0;
  shots: Shot[] = [];
  readonly dog?: Maltese;
  constructor(
    readonly type: RegularType,
    alternate = false,
  ) {
    if (type === "maltese") this.dog = new Maltese();
    this.alternate = alternate;
  }
  enter(action: Action) {
    this.action = action;
    this.age = 0;
  }
  private launch(frame: number, angle: number, g: Guest) {
    this.shots.push({ frame, angle, x: g.x, y: g.y, age: 0, hit: false });
  }
  private fly(g: Guest, p: Point, dt: number) {
    let damage = 0;
    for (const b of this.shots) {
      b.age += dt;
      if (b.frame === 12) {
        const t = Math.min(1, b.age / 1.6);
        const along = 300 * Math.sin(Math.PI * t),
          across = (t < 0.5 ? 14 : 38) * Math.sin(2 * Math.PI * t);
        b.x = g.x + along * Math.cos(b.angle) - across * Math.sin(b.angle);
        b.y = g.y + along * Math.sin(b.angle) + across * Math.cos(b.angle);
      } else {
        b.x += 175 * dt * Math.cos(b.angle);
        b.y += 175 * dt * Math.sin(b.angle);
      }
      if (!b.hit && delta(b, p) < (b.frame === 12 ? 21 : 16)) {
        damage = b.frame === 12 ? 13 : 9;
        b.hit = true;
      }
    }
    this.shots = this.shots.filter((b) =>
      b.frame === 12 ? b.age < 1.6 : !b.hit && b.age < 2.4,
    );
    return damage;
  }
  tick(s: Shift, g: Guest, dt: number) {
    if (s.encore.cut) return 0;
    const p = s.p;
    const shot = this.shots.length ? this.fly(g, p, dt) : 0;
    if (g.dazed > 0 && this.action !== "jump" && this.action !== "throw" &&
        this.action !== "pounce" && this.action !== "fetch" && this.action !== "summon")
      return shot;
    this.age += dt;
    if (this.type === "dancer") return tickDancer(this, s, g, dt);
    if (this.type === "artist") return tickArtist(this, s, g, dt);
    if (this.dog) return this.dog.tick(this, s, g, dt);
    const t = this.age;
    switch (this.action) {
      case "walk": {
        this.dir = g.x < p.x ? 1 : -1;
        if (this.type === "leopard") {
          if (t >= 3.5 && delta(g, p) <= 300) {
            this.angle = Math.atan2(p.y - g.y, p.x - g.x);
            this.enter("windup");
          }
          break;
        }
        const band = this.type === "mohawk";
        if (t < 0.72 || delta(g, p) > (band ? 285 : 225)) break;
        this.angle = Math.atan2(p.y - g.y, p.x - g.x);
        this.aim = { ...p };
        const next = band
          ? this.alternate
            ? "chord"
            : "windup"
          : this.alternate
            ? "drink"
            : "brace";
        this.enter(next);
        this.alternate = !this.alternate;
        if (next === "drink") s.sound("glass");
        break;
      }
      case "brace":
        if (t >= 0.75) {
          this.enter("dash");
          s.sound("zing");
        }
        break;
      case "dash":
        g.x = clamp(g.x + Math.cos(this.angle) * 440 * dt, g.r, W - g.r);
        g.y = clamp(g.y + Math.sin(this.angle) * 440 * dt, g.r, H - g.r);
        if (t >= 0.56) this.enter("brake");
        break;
      case "brake":
      case "land":
        if (t >= 0.65) this.enter("walk");
        break;
      case "drink":
        if (t >= 1.05) {
          if (s.random() < 0.5) this.enter("sleep");
          else {
            this.aim = { ...p };
            if (s.hasTables) clearTables(this.aim, g.r, s.toppled);
            this.dir = g.x < this.aim.x ? 1 : -1;
            this.enter("rage");
            s.sound("crazy");
          }
        }
        break;
      case "sleep":
        if (t >= 4) this.enter("walk");
        break;
      case "rage":
        if (t >= 0.7) {
          this.origin = { x: g.x, y: g.y };
          this.enter("jump");
        }
        break;
      case "jump": {
        const f = Math.min(1, t / 0.55);
        g.x = this.origin.x + (this.aim.x - this.origin.x) * f;
        g.y = this.origin.y + (this.aim.y - this.origin.y) * f;
        if (f === 1) {
          this.enter("land");
          s.fx(g, slamRadius, "#ff6847", "", 0.4);
          s.sound("smash");
          if (delta(g, p) < slamRadius) return 18;
        }
        break;
      }
      case "windup":
        if (t >= 0.65) {
          this.launch(this.type === "leopard" ? 15 : 12, this.angle, g);
          this.enter("throw");
          s.sound("throw");
        }
        break;
      case "throw":
        if (this.type === "leopard" ? t >= 0.32 : !this.shots.length) this.enter("walk");
        break;
      case "chord":
        if (t >= 0.7 && t - dt < 0.7) {
          for (let i = -1; i <= 1; i++)
            this.launch(14 + i, this.angle + i * 0.28, g);
          s.sound("strum");
        }
        if (t >= 1.18) this.enter("walk");
        break;
    }
    return shot;
  }
  frame(step: number, reduce: boolean) {
    const t = this.age;
    if (this.type === "leopard") {
      if (this.action === "windup") return t < 0.27 ? 12 : 13;
      if (this.action === "throw") return 14;
      return reduce ? 8 : 8 + Math.floor(step);
    }
    switch (this.action) {
      case "walk":
        return reduce ? 0 : Math.floor(step);
      case "brace":
        return 4;
      case "dash":
        return reduce ? 5 : 5 + (Math.floor(t * 12) % 2);
      case "brake":
        return 7;
      case "sketch":
        if (t < 0.24) return 7;
        return reduce ? 8 : [8, 9, 8, 9, 10][Math.min(4, Math.floor((t - 0.24) / 0.2))];
      case "summon":
        return 11;
      case "point":
      case "pounce":
        return 7;
      case "fetch":
        return 6;
      case "shriek":
        return 7;
      case "dance":
        return reduce ? 10 : 8 + (Math.floor(2 * t / beat) % 8);
      case "pose":
        return 15;
      case "drink":
        if (this.dog || this.type === "artist" || this.type === "dancer") return t < 0.3 ? 4 : t < 0.92 ? 5 : 6;
        return t < 0.3 ? 8 : 9;
      case "sleep":
        return t < 0.4 ? 10 : 11;
      case "rage":
        return 12;
      case "jump":
        return t < 0.13 ? 13 : 14;
      case "land":
        return 15;
      case "windup":
        return t < 0.34 ? 4 : 5;
      case "throw":
        return t < 0.45 ? 6 : 7;
      case "chord":
        return reduce ? 10 : 8 + Math.min(3, Math.floor(t / 0.24));
    }
  }
}

export function regularSize(g: Guest, r: Regular) {
  return (r.type === "hoodie" ? 86 : 70) * (g.kind === 4 ? 1.35 : 1);
}
export function drawRegular(
  c: CanvasRenderingContext2D,
  g: Guest,
  r: Regular,
  img: HTMLImageElement,
  reduce: boolean,
) {
  const size = regularSize(g, r);
  const sprite = (f: number, x: number, y: number, w: number) =>
    c.drawImage(img, (f % 4) * 96, Math.floor(f / 4) * 96, 96, 96, x, y, w, w);
  c.save();
  if (
    r.action === "shriek" ||
    r.action === "brace" ||
    r.action === "windup" ||
    (r.action === "chord" && r.age < 0.7)
  ) {
    c.save();
    c.translate(g.x, g.y);
    c.rotate(r.angle);
    c.setLineDash([6, 5]);
    c.strokeStyle = r.action === "brace" ? "#ffad55" : "#ff9dda";
    c.lineWidth = 2;
    for (const a of r.action === "chord" ? [-0.28, 0, 0.28] : [0]) {
      c.beginPath();
      c.moveTo(0, 0);
      const length = r.action === "shriek" ? danceLength : r.action === "brace" ? 246 : 300;
      c.lineTo(length * Math.cos(a), length * Math.sin(a));
      c.stroke();
    }
    c.restore();
  }
  if (r.action === "rage" || r.action === "jump") {
    c.beginPath();
    c.arc(r.aim.x, r.aim.y, slamRadius, 0, 2 * Math.PI);
    c.fillStyle = "#fa363644";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#ffa351";
    c.stroke();
  }
  c.save();
  c.translate(g.x, g.y);
  c.fillStyle = "#100a2455";
  c.beginPath();
  c.ellipse(0, size * 0.31, size * 0.32, 5, 0, 0, 2 * Math.PI);
  c.fill();
  c.scale(r.dir, 1);
  const lift =
    !reduce && r.action === "dance"
      ? 8 * Math.abs(Math.sin(Math.PI * r.age / beat))
      : !reduce && r.action === "jump"
      ? Math.sin((r.age / 0.55) * Math.PI) * 62
      : 0;
  const breath = !reduce && r.action === "sleep" ? Math.sin(r.age * 4) * 2 : 0;
  if (g.flash > 0) c.filter = "brightness(1.6)";
  sprite(
    r.frame(g.step, reduce),
    -size / 2,
    -size * 0.64 - lift - breath,
    size,
  );
  c.restore();
  if (r.action === "summon") drawFigure(c, g, r, reduce, sprite);
  r.dog?.draw(c, r, g.step, reduce, sprite);
  if (r.action === "sleep") {
    c.fillStyle = "#befaff";
    c.font = "bold 14px monospace";
    c.fillText("zZ", g.x + 16, g.y - 33 + breath);
  }
  for (const b of r.shots) {
    c.save();
    c.translate(b.x, b.y);
    if ((b.frame === 12 || r.type === "leopard") && !reduce) c.rotate(b.age * 16);
    c.shadowColor = b.frame === 12 ? "#ffc4ff" : "#ffffff";
    c.shadowBlur = 5;
    const width = r.type === "leopard" ? 60 : 40;
    sprite(b.frame, -width / 2, -width / 2, width);
    c.restore();
  }
  c.restore();
}

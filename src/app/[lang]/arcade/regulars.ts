import { beat, danceLength, tickDancer } from "./dancer";
import { drawFigure, figureFlight, figureJumpAt, tickArtist } from "./artist";
import { Maltese } from "./maltese";
import type { RegularType } from "./guests";
import type { Guest, Point, Shift } from "./game";
import { W, H, clamp } from "./field";
import { clearTables } from "./tables";

const tackleRange = 300;
const tackleDuration = 0.5;
const tackleWindup = 0.9;
const tackleRecovery = 0.9;

type Action =
  | "walk"
  | "brace"
  | "dash"
  | "brake"
  | "retort"
  | "cook"
  | "shoot"
  | "hairFlip"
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
  | "knit"
  | "frogLeap"
  | "drums"
  | "chord";
type Shot = Point & { frame: number; angle: number; age: number; hit: boolean; near?: boolean; grazed?: boolean };
const isBoomerang = (type: RegularType, b: Shot) => type === "mohawk" && b.frame === 12;

// Daisuke's sheet pairs each cooking pose (4–7) with a dish (12–15).
const dishes = [
  { speed: 205, angles: [0], size: 36 }, // ramen
  { speed: 250, angles: [-0.18, 0.18], size: 27 }, // nigiri
  { speed: 330, angles: [0], size: 30 }, // yakiniku
  { speed: 190, angles: [-0.34, 0, 0.34], size: 31 }, // gapao
];
const windupAt = 0.85;
const serveAt = 1.28;
const handAt = (g: Point, dir: number) => ({ x: g.x + dir * 17, y: g.y - 10 });
const retortAt = 0.9;
const retortReach = 208;
const retortAngle = Math.PI / 7;
const kickAt = 0.85;
const ballAt = (g: Point, dir: number) => ({ x: g.x + dir * 20, y: g.y + 18 });
const slamRadius = 76;
const flipRadius = 86;
const flipStart = 0.8;
const flipHit = flipStart + 0.1;
const flipEnd = flipStart + 0.4;
const knitAt = 1.35;
const frogFlight = 0.76;
const frogRadius = 56;
const bunnyAngles = [-0.32, 0.32];
const drumBeats = [0.85, 1.35, 1.85];
const drumRadius = [38, 38, 58];
const chordAt = 0.7;
const hardWindupScale = 0.7;
// Infinity denotes a dedicated preparation pose. Mixed poses stop speeding up
// at the hit, projectile release or start of movement.
const windupEnd: Partial<Record<Action, number>> = {
  knit: knitAt, drums: drumBeats[0], brace: Infinity, windup: Infinity, drink: Infinity, rage: Infinity,
  shriek: Infinity, point: Infinity, sketch: Infinity,
  summon: figureJumpAt, cook: serveAt, shoot: kickAt,
  retort: retortAt, hairFlip: flipHit, chord: chordAt,
};
const delta = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export class Regular {
  action: Action = "walk";
  age = 0;
  dir = 1;
  dishIndex = 0;
  yarnIndex = 0;
  get yarnAngles() { return this.yarnIndex === 1 ? bunnyAngles : [0]; }
  radius(b: Shot) { return isBoomerang(this.type,b) ? 21 : 16; }
  get dish() { return dishes[this.dishIndex]; }
  // Time saved in an attack is spent recovering before the next windup.
  private recovery = 0;
  private alternate: boolean;
  private origin = { x: 0, y: 0 };
  aim = { x: 0, y: 0 };
  angle = 0;
  impact?: Pick<Shot,"angle"|"frame">;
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
  private launch(frame: number, angle: number, g: Point) {
    this.shots.push({ frame, angle, x: g.x, y: g.y, age: 0, hit: false });
  }
  private fly(g: Guest, s: Shift, dt: number) {
    let damage = 0;
    for (const b of this.shots) {
      b.age += dt;
      if (isBoomerang(this.type, b)) {
        const t = Math.min(1, b.age / 1.6);
        const along = 300 * Math.sin(Math.PI * t),
          across = (t < 0.5 ? 14 : 38) * Math.sin(2 * Math.PI * t);
        b.x = g.x + along * Math.cos(b.angle) - across * Math.sin(b.angle);
        b.y = g.y + along * Math.sin(b.angle) + across * Math.cos(b.angle);
      } else {
        const speed = this.type === "daisuke" ? dishes[b.frame - 12].speed :
          this.type === "knitter" ? (b.frame === 12 ? 305 : 195) :
          this.type === "drummer" ? 255 : this.type === "striker" ? 310 : 175;
        const travel = speed * (s.hard ? Math.min(dt, 2.4 - b.age + dt) : dt);
        b.x += travel * Math.cos(b.angle);
        b.y += travel * Math.sin(b.angle);
      }
      if (b.hit) continue;
      if (s.isPing && s.ping.block(s, b)) {
        b.hit = true;
        b.age = Infinity;
        continue;
      }
      const distance = delta(b, s.p);
      const radius = this.radius(b);
      s.floor.pass(s, b, distance, radius);
      if (distance < radius) {
        this.impact = b;
        damage = isBoomerang(this.type, b) ? 13 : 9;
        b.hit = true;
      }
    }
    this.shots = this.shots.filter((b) =>
      isBoomerang(this.type, b) ? b.age < 1.6 : !b.hit && b.age < 2.4,
    );
    return damage;
  }
  tick(s: Shift, g: Guest, dt: number) {
    this.impact = undefined;
    if (s.encore.cut) return 0;
    const p = s.p;
    // Advance flight and lifetime together to keep projectile range unchanged.
    const shot = this.shots.length ? this.fly(g, s, s.hard ? dt * 1.25 : dt) : 0;
    if (s.isPing && s.ping.smelling(g, s.time)) return shot;
    if (g.dazed > 0 && this.action !== "jump" && this.action !== "frogLeap" && this.action !== "throw" &&
        this.action !== "pounce" && this.action !== "fetch" && this.action !== "summon")
      return shot;
    if (this.action === "frogLeap" && s.hard) dt *= 1.25;
    const movingAttack = this.action === "dash" || this.action === "jump" ||
      this.action === "dance" || this.action === "pounce" ||
      (this.action === "summon" && figureFlight(this.age));
    const end = windupEnd[this.action] ?? 0;
    if (s.hard && this.age < end) {
      // Only accelerate the fraction of this frame before the release.
      const saved = Math.min(dt / hardWindupScale, end - this.age) * (1 - hardWindupScale);
      this.recovery += saved;
      dt += saved;
    } else if (s.hard && movingAttack) {
      this.recovery += dt * 0.2;
      dt *= 1.2;
    } else if (this.action === "walk" && this.recovery > 0) {
      const wait = Math.min(dt, this.recovery);
      this.recovery -= wait;
      dt -= wait;
    }
    const previous = this.age;
    this.age += this.action === "walk" || this.action === "brake" || this.action === "land"
      ? dt / s.attackInterval : dt;
    if (this.type === "dancer" || this.type === "nana") return tickDancer(this, s, g, dt);
    if (this.type === "artist") return tickArtist(this, s, g, dt);
    if (this.dog) return this.dog.tick(this, s, g, dt);
    const t = this.age;
    switch (this.action) {
      case "walk": {
        this.dir = g.x < p.x ? 1 : -1;
        if (this.type === "linebacker") {
          if (t >= 0.85 && delta(g, p) <= 260) {
            this.angle = Math.atan2(p.y - g.y, p.x - g.x);
            this.enter("brace");
            s.sound("set");
          }
          break;
        }
        if (this.type === "knitter") {
          if (t >= 1.1 && delta(g, p) <= 300) {
            this.aim = { ...p };
            this.angle = Math.atan2(p.y - g.y, p.x - g.x);
            this.enter("knit");
          }
          break;
        }
        if (this.type === "drummer") {
          if (t >= 1.1 && delta(g, p) <= 300) {
            this.aim = { ...p };
            this.angle = Math.atan2(p.y - g.y, p.x - g.x);
            this.enter(this.alternate ? "windup" : "drums");
            this.alternate = !this.alternate;
          }
          break;
        }
        if (this.type === "daisuke") {
          if (t >= 1 && delta(g, p) <= 300) {
            const hand = handAt(g, this.dir);
            this.angle = Math.atan2(p.y - hand.y, p.x - hand.x);
            this.enter("cook");
          }
          break;
        }
        if (this.type === "heckler") {
          if (t >= 1 && delta(g, p) <= retortReach) {
            this.angle = Math.atan2(p.y - g.y, p.x - g.x);
            this.enter("retort");
          }
          break;
        }
        if (this.type === "striker") {
          if (t >= 1.4 && delta(g, p) <= 300) {
            const ball = ballAt(g, this.dir);
            this.angle = Math.atan2(p.y - ball.y, p.x - ball.x);
            this.enter("shoot");
          }
          break;
        }
        if (this.type === "longhair") {
          if (t >= 0.9 && delta(g, p) <= flipRadius - 12) this.enter("hairFlip");
          break;
        }
        if (this.type === "leopard") {
          if (t >= 3.5 && delta(g, p) <= 300) {
            this.angle = Math.atan2(p.y - g.y, p.x - g.x);
            this.enter("windup");
          }
          break;
        }
        if (this.type === "rio") {
          if (t >= 0.85 && delta(g,p) <= 300) {
            this.angle = Math.atan2(p.y-g.y,p.x-g.x);
            this.enter("chord");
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
      case "cook":
        if (t >= serveAt && previous < serveAt) {
          for (const offset of this.dish.angles)
            this.launch(12 + this.dishIndex, this.angle + offset, handAt(g, this.dir));
          s.sound("throw");
        }
        if (t >= serveAt + 0.86) {
          this.dishIndex = (this.dishIndex + 1) % dishes.length;
          this.enter("walk");
        }
        break;
      case "retort":
        if (t >= retortAt && previous < retortAt) {
          s.sound("slapEnd");
          const d = delta(g, p);
          const forward = (p.x - g.x) * Math.cos(this.angle) + (p.y - g.y) * Math.sin(this.angle);
          if (d <= retortReach && forward >= d * Math.cos(retortAngle)) return 14;
        }
        if (t >= 2.4) this.enter("walk");
        break;
      case "hairFlip":
        if (t >= flipHit && previous < flipHit) {
          s.sound("zing");
          s.fx(g, flipRadius, "#c8e8ff", "", 0.32);
          if (delta(g, p) < flipRadius) return 12;
        }
        if (t >= flipEnd + 0.8) this.enter("walk");
        break;
      case "brace":
        if (t >= (this.type === "linebacker" ? tackleWindup : 0.75)) {
          this.enter("dash");
          s.sound(this.type === "linebacker" ? "hut" : "zing");
        }
        break;
      case "dash": {
        const tackle = this.type === "linebacker";
        const travel = tackle ? tackleRange / tackleDuration * Math.min(dt, tackleDuration - previous)
          : 440 * (s.hard ? Math.min(dt, 0.56 - t + dt) : dt);
        g.x = clamp(g.x + Math.cos(this.angle) * travel, g.r, W - g.r);
        g.y = clamp(g.y + Math.sin(this.angle) * travel, g.r, H - g.r);
        if (t >= (tackle ? tackleDuration : 0.56)) this.enter("brake");
        break;
      }
      case "brake":
      case "land":
        if (t >= (this.type === "linebacker" ? tackleRecovery : 0.65)) this.enter("walk");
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
      case "shoot":
        if (t >= kickAt && previous < kickAt) {
          this.launch(15, this.angle, ballAt(g, this.dir));
          s.sound("slap");
        }
        if (t >= kickAt + 0.6) this.enter("walk");
        break;
      case "knit":
        if (t >= knitAt) {
          if (this.yarnIndex === 2) {
            this.enter("frogLeap");
          } else {
            for (const offset of this.yarnAngles)
              this.launch(12 + this.yarnIndex, this.angle + offset, g);
            this.enter("throw");
          }
          this.yarnIndex = (this.yarnIndex + 1) % 3;
          s.sound("pop");
        }
        break;
      case "frogLeap":
        if (t >= frogFlight) {
          this.enter("walk");
          s.fx(this.aim, frogRadius, "#9effa8", "✦", 0.32);
          s.sound("smash");
          if (delta(this.aim, p) <= frogRadius) {
            this.impact = { frame: 14, angle: this.angle };
            return 14;
          }
        }
        break;
      case "drums": {
        const i = drumBeats.findIndex(at => previous < at && t >= at);
        if (i >= 0) {
          const crash = i === drumBeats.length - 1;
          const hit = delta(this.aim, p) <= drumRadius[i];
          s.fx(this.aim, drumRadius[i], crash ? "#ffe674" : "#ff7a66", crash ? "✦" : "♪", 0.28);
          s.sound(crash ? "drumCrash" : "drumTom");
          this.aim = { ...p };
          if (hit) return crash ? 15 : 9;
        }
        if (t >= 2.35) this.enter("walk");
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
        if (this.type === "mohawk" ? !this.shots.length : t >= 0.32) {
          // The boomerang returns earlier, but its normal cycle lasts 1.6s.
          if (s.hard && this.type === "mohawk") this.recovery += Math.min(0.32, Math.max(0, 1.6 - t));
          this.enter("walk");
        }
        break;
      case "chord":
        if (t >= chordAt && previous < chordAt) {
          for (let i = -1; i <= 1; i++)
            this.launch(14 + i, this.angle + i * 0.28, g);
          s.sound(this.type === "rio" ? "electric" : "strum");
        }
        if (t >= 1.18) this.enter("walk");
        break;
    }
    return shot;
  }
  frame(step: number, reduce: boolean) {
    const t = this.age;
    if (this.type === "linebacker") {
      const pose = (start: number, duration: number) => start + Math.min(3, Math.floor(4 * t / duration));
      if (this.action === "brace") return reduce ? 7 : pose(4, tackleWindup);
      if (this.action === "dash") return reduce ? 9 : pose(8, tackleDuration);
      if (this.action === "brake") return reduce ? 13 : pose(12, tackleRecovery);
      return reduce ? 0 : Math.floor(step) % 4;
    }
    if (this.type === "knitter") {
      if (this.action === "throw") return 11;
      // Frame 0 faces the viewer. Use the passing step between both strides.
      if (this.action === "walk") return reduce ? 2 : [2, 1, 2, 3][Math.floor(step) % 4];
    }
    if (this.type === "drummer") {
      if (this.action === "windup") return t < 0.27 ? 8 : 9;
      if (this.action === "throw") return 10;
      if (this.action === "walk") return reduce || t < 0.24 ? 0 : 1 + Math.floor(step) % 2;
    }
    if (this.type === "rio" && this.action === "chord") {
      if (reduce) return t < chordAt ? 8 : 10;
      return t < 0.35 ? 9 : t < 0.6 ? 8 : t < 0.76 ? 10 : t < 1 ? 11 : 10;
    }
    if (this.type === "nana" && this.action !== "walk") {
      if (this.action === "drink") return 10;
      if (this.action === "dance") return 4 + (reduce ? 0 : Math.floor(t/beat)%4);
      return this.action === "pose" ? 9 : 6;
    }
    if (this.type === "leopard") {
      if (this.action === "windup") return t < 0.27 ? 12 : 13;
      if (this.action === "throw") return 14;
      return reduce ? 8 : 8 + Math.floor(step);
    }
    switch (this.action) {
      case "knit":
        if (t < 0.18) return 4;
        if (t < 0.9) return reduce ? 5 : 5 + Math.floor((t - 0.18) / 0.12) % 3;
        return 8 + this.yarnIndex;
      case "frogLeap":
        return 11;
      case "drums":
        if (t >= drumBeats[2]) return 6;
        return drumBeats.some(at => t >= at && t < at + 0.22) ? 5 : 4;
      case "walk":
        if (this.type === "striker" && t >= 0.8)
          return reduce ? 4 : 4 + Math.floor(step) % 3;
        return reduce ? 0 : Math.floor(step);
      case "cook":
        if (t < windupAt) return 4 + this.dishIndex;
        if (t < serveAt) return 8;
        return t < serveAt + 0.15 ? 9 : t < serveAt + 0.53 ? 10 : 11;
      case "shoot":
        if (reduce) return t < kickAt ? 7 : 12;
        if (t < kickAt) return t < 0.18 ? 7 : t < 0.36 ? 8 : t < 0.5 ? 9 : t < 0.77 ? 10 : 11;
        return t < 1.03 ? 12 : t < 1.23 ? 13 : 14;
      case "retort":
        if (t < retortAt) return reduce ? 7 : 4 + Math.min(4, Math.floor(t / 0.18));
        if (t < 1.5) return reduce ? 10 : t < 1 ? 9 : t < 1.3 ? 10 : 11;
        return reduce ? 15 : 12 + Math.min(3, Math.floor((t - 1.5) / 0.225));
      case "hairFlip":
        if (reduce) return t < flipStart ? 5 : t < flipEnd ? 8 : 14;
        if (t < flipStart) return 4 + Math.floor(t * 5);
        if (t < flipEnd) return 8 + Math.min(3, Math.floor((t - flipStart) * 10));
        return 12 + Math.min(3, Math.floor((t - flipEnd) * 5));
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
  if (r.type === "drummer") return r.action === "drums" ? 82 : 64;
  return (r.type === "linebacker" ? 80 : r.type === "hoodie" || r.type === "heckler" ? 86 : r.type === "striker" ? 76 : 70) * (g.kind === 4 ? 1.35 : 1);
}
export function drawRegular(
  c: CanvasRenderingContext2D,
  g: Guest,
  r: Regular,
  img: HTMLImageElement,
  reduce: boolean,
  pinDir = 0,
) {
  const size = regularSize(g, r);
  const cell = img.width / 4;
  const sprite = (f: number, x: number, y: number, w: number) =>
    c.drawImage(img, (f % 4) * cell, Math.floor(f / 4) * cell, cell, cell, x, y, w, w);
  c.save();
  c.save();
  c.translate(g.x, g.y);
  c.fillStyle = "#100a2455";
  c.beginPath();
  c.ellipse(0, size * 0.31, size * 0.32, 5, 0, 0, 2 * Math.PI);
  c.fill();
  if (pinDir) {
    c.translate(0, 17);
    c.rotate(pinDir * Math.PI / 2);
  }
  c.scale(r.dir, 1);
  const lift =
    !reduce && r.action === "dance"
      ? 8 * Math.abs(Math.sin(Math.PI * r.age / beat))
      : !reduce && r.action === "jump"
      ? Math.sin((r.age / 0.55) * Math.PI) * 62
      : 0;
  const breath = !reduce && r.action === "sleep" ? Math.sin(r.age * 4) * 2 : 0;
  if (!reduce && r.action === "cook" && r.age < windupAt)
    c.translate(0, -Math.abs(Math.sin(r.age * 15)) * 2);
  if (g.flash > 0) c.filter = "brightness(1.6)";
  sprite(
    r.type === "knitter" && r.action === "walk" && (g.dazed > 0 || !g.speed)
      ? 0 : r.frame(g.step, reduce),
    -size / 2,
    -size * 0.64 - lift - breath,
    size,
  );
  c.restore();
  if (r.type === "linebacker" && (r.action === "brace" || r.action === "dash")) {
    c.save();
    const hit = r.action === "dash";
    const call = hit ? "HUT!" : "SET!";
    const x = clamp(g.x, 30, W - 30);
    const y = Math.max(19, g.y - size * 0.61);
    c.font = "italic 900 17px sans-serif";
    c.textAlign = "center";
    c.lineJoin = "round";
    c.lineWidth = 4;
    c.strokeStyle = "#190f23";
    c.fillStyle = hit ? "#fff" : "#ffcf35";
    c.strokeText(call, x, y);
    c.fillText(call, x, y);
    c.restore();
  }
  if (r.action === "cook" && r.age >= windupAt && r.age < serveAt)
    sprite(12 + r.dishIndex, g.x - 10 * r.dir - 12, g.y - 27, 24);
  if (r.action === "frogLeap") {
    const f = r.age / frogFlight;
    c.save();
    c.translate(g.x + (r.aim.x - g.x) * f,
      g.y + (r.aim.y - g.y) * f - (reduce ? 0 : 58 * Math.sin(Math.PI * f)));
    c.scale(r.dir, 1);
    sprite(14, -19, -19, 38);
    c.restore();
  }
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
    if ((isBoomerang(r.type, b) || r.type === "drummer" || r.type === "leopard" || r.type === "striker") && !reduce) c.rotate(b.age * 16);
    c.shadowColor = isBoomerang(r.type, b) ? "#ffc4ff" : "#ffffff";
    c.shadowBlur = 5;
    const width = r.type === "drummer" ? 29 : r.type === "daisuke" ? dishes[b.frame - 12].size : r.type === "leopard" ? 60 : r.type === "striker" ? 23 : 40;
    if (r.type === "knitter") {
      if (b.frame === 13 && !reduce) c.translate(0, -10 * Math.abs(Math.sin(b.age * 10)));
      c.scale(Math.cos(b.angle) < 0 ? -1 : 1, 1);
      sprite(b.frame, -16, -16, 32);
    } else if (r.type === "rio") {
      c.fillStyle = "#fff484";
      c.font = "bold 26px sans-serif";
      c.textAlign = "center";
      c.fillText("♪",0,9);
    } else sprite(b.frame, -width / 2, -width / 2, width);
    c.restore();
  }
  c.restore();
}

export function telegraph(c: CanvasRenderingContext2D, g: Guest, r: Regular, reduce: boolean) {
  c.save();
  if (
    (r.action === "knit" && r.yarnIndex !== 2) ||
    (r.action === "cook" && r.age < serveAt) ||
    (r.action === "shoot" && r.age < kickAt) ||
    r.action === "shriek" ||
    r.action === "brace" ||
    r.action === "windup" ||
    (r.action === "chord" && r.age < chordAt)
  ) {
    c.save();
    const origin = r.action === "cook" ? handAt(g, r.dir) : r.action === "shoot" ? ballAt(g, r.dir) : g;
    c.translate(origin.x, origin.y);
    c.rotate(r.angle);
    c.setLineDash([6, 5]);
    c.strokeStyle = "#ff4764";
    c.lineWidth = 2;
    const angles = r.action === "knit" ? r.yarnAngles
      : r.action === "cook" ? r.dish.angles
      : r.action === "chord" ? [-0.28, 0, 0.28] : [0];
    for (const a of angles) {
      c.beginPath();
      c.moveTo(0, 0);
      const length = r.type === "linebacker" ? tackleRange : r.action === "shriek" ? danceLength : r.action === "brace" ? 246 : 300;
      c.lineTo(length * Math.cos(a), length * Math.sin(a));
      c.strokeStyle = "#490e2b";
      c.lineWidth = 5;
      c.stroke();
      c.strokeStyle = "#ff6378";
      c.lineWidth = 2;
      c.stroke();
    }
    c.restore();
  }
  if ((r.action === "knit" && r.yarnIndex === 2) || r.action === "frogLeap") {
    c.beginPath();
    c.arc(r.aim.x, r.aim.y, frogRadius, 0, Math.PI * 2);
    c.fillStyle = "#ff384735";
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "#ff4764";
    c.stroke();
    if (r.action === "frogLeap" && !reduce) {
      c.beginPath();
      c.arc(r.aim.x, r.aim.y, frogRadius * (1 - r.age / frogFlight), 0, Math.PI * 2);
      c.strokeStyle = "#dcff80";
      c.stroke();
    }
  }
  if (r.action === "drums") {
    const i = drumBeats.findIndex(at => r.age < at);
    if (i >= 0) {
      const radius = drumRadius[i];
      const start = i ? drumBeats[i - 1] : 0;
      const progress = (r.age - start) / (drumBeats[i] - start);
      c.beginPath();
      c.arc(r.aim.x, r.aim.y, radius, 0, Math.PI * 2);
      c.fillStyle = "#ff384735";
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = "#ff4764";
      c.stroke();
      c.beginPath();
      c.arc(r.aim.x, r.aim.y, radius, -Math.PI / 2, Math.PI * (2 * progress - 0.5));
      c.strokeStyle = "#ffe674";
      c.stroke();
    }
  }
  if (r.action === "retort" && r.age < retortAt + 0.28) {
    const hit = r.age >= retortAt;
    c.save();
    c.translate(g.x, g.y);
    c.rotate(r.angle);
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, retortReach, -retortAngle, retortAngle);
    c.closePath();
    c.fillStyle = hit ? "#ffb12366" : "#ff73252e";
    c.fill();
    c.lineWidth = hit ? 4 : 2;
    c.strokeStyle = hit ? "#fff18a" : "#ff4764";
    c.stroke();
    if (hit && !reduce) {
      c.strokeStyle = "#fff9d9";
      for (let i = -2; i <= 2; i++) {
        c.save();
        c.rotate(i * retortAngle / 3);
        c.beginPath();
        c.moveTo(48 + (r.age - retortAt) * 420, -14);
        c.lineTo(retortReach - Math.abs(i) * 14, -14);
        c.stroke();
        c.restore();
      }
    }
    c.restore();
  }
  if (r.action === "hairFlip" && r.age < flipEnd) {
    c.save();
    c.translate(g.x, g.y);
    if (r.age < flipHit) {
      c.beginPath();
      c.arc(0, 0, flipRadius, 0, Math.PI * 2);
      c.fillStyle = "#ff85412b";
      c.fill();
      c.strokeStyle = "#ff9e61";
      c.lineWidth = 2;
      c.stroke();
    }
    if (!reduce && r.age >= flipStart) {
      c.scale(r.dir, 0.62);
      c.rotate((r.age - flipStart) * Math.PI * 5);
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(0, 0, flipRadius - i * 6, i * 0.4, Math.PI + i * 0.7);
        c.strokeStyle = i === 1 ? "#c8e8ff" : "#271d34";
        c.lineWidth = i === 1 ? 2 : 5;
        c.stroke();
      }
    }
    c.restore();
  }
  if (r.action === "rage" || r.action === "jump") {
    c.beginPath();
    c.arc(r.aim.x, r.aim.y, slamRadius, 0, 2 * Math.PI);
    c.fillStyle = "#fa363644";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#ff4764";
    c.stroke();
  }
  c.restore();
}

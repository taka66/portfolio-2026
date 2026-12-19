import { personalSkill } from "./growth";
import { pixelItem } from "./itemArt";
import type { Guest, Point, Shift } from "./game";

type Fumes = Point & {
  born: number;
  radius: number;
  hit: Set<Guest>;
};

const lifetime = 1.25;
const blastRadius = 136;

export class VintageCar {
  riding = false;
  mods = 0;
  private heading?: number;
  private nextDrift = 0;
  driftUntil = 0;
  private nextRide = 0;
  private end = 0;
  private nextPuff = 0;
  private bumped = new Set<Guest>();
  fumes: Fumes[] = [];
  trouble = Infinity;
  blast?: Point & { born: number };

  drive(s: Shift, moving: boolean, level: number) {
    if (
      moving &&
      !s.mune.stage &&
      !s.mune.levitation.active(s.time) &&
      s.time >= this.nextRide &&
      !s.spotlight.superMove.live(s.time) &&
      s.guests.some(
        (g) => g.hp > 0 && Math.hypot(g.x - s.p.x, g.y - s.p.y) < 210,
      )
    ) {
      this.heading = undefined;
      if (s.mune.path?.key === "garage")
        s.mune.transform(s.mune.path.id, s.time);
      this.end = s.time + personalSkill.drive(level);
      this.nextRide = s.time + 14 - this.mods;
      this.nextPuff = s.time + 0.25;
      // One roll per outing, independent of frame rate or steering.
      this.trouble = s.random() < 0.1 ? this.end - 0.6 : Infinity;
      this.bumped.clear();
      s.sound("engine");
    }
    this.riding = s.time < this.end;
    return this.riding ? 1.35 + this.mods * 0.08 : 1;
  }

  tick(s: Shift, dx: number, dy: number, level: number, source: number) {
    const { p, time: t } = s;
    if (this.riding && t >= this.trouble) {
      this.riding = false;
      this.end = t;
      this.trouble = Infinity;
      this.blast = { ...p, born: t };
      this.bumped.clear();
      s.floor.burst(s, p, blastRadius, 5 + level, "BOOM!", "#ffb431", source);
      s.sound("bass");
      if (this.mods === 3) s.fx(p, 35, "#53ffcd", "SAFE!", 0.6);
      else {
        s.fx({ x: p.x, y: p.y + 38 }, 10, "#ff635a", "-10 HP", 0.45);
        if (s.takeHit(10, Math.max(0.8, s.hurt), 0.24)) return true;
      }
    }
    const length = Math.hypot(dx, dy);
    if (this.riding && length > 0) {
      if (s.mune.path?.key === "garage") {
        const angle = Math.atan2(dy, dx);
        if (this.heading === undefined) this.heading = angle;
        if (Math.cos(angle - this.heading) < 0.45 && t >= this.nextDrift) {
          this.mods = Math.min(3, this.mods + 1);
          this.driftUntil = t + 0.4;
          this.nextDrift = t + 0.9;
          s.floor.burst(
            s,
            p,
            85 + this.mods * 16,
            1.5 + 0.35 * this.mods,
            "DRIFT " + this.mods,
            "#ffbe52",
            source,
          );
          s.sound("engine");
        }
        if (t < this.nextDrift) this.heading = angle;
      }
      for (const g of s.guests) {
        if (
          g.hp <= 0 ||
          this.bumped.has(g) ||
          Math.hypot(g.x - p.x, g.y - p.y) > g.r + 31
        )
          continue;
        this.bumped.add(g);
        s.damage(g, s.power * (1.2 + 0.3 * level), source);
      }
      if (t >= this.nextPuff) {
        this.nextPuff = t + 0.85;
        this.fumes.push({
          x: p.x - (42 * dx) / length,
          y: p.y - (42 * dy) / length,
          born: t,
          radius: 30 + level * 5,
          hit: new Set(),
        });
      }
    }
    if (!this.riding) this.bumped.clear();
    if (this.fumes.length) {
      this.fumes = this.fumes.filter((f) => t - f.born < lifetime);
      for (const f of this.fumes) {
        for (const g of s.guests) {
          if (
            g.hp <= 0 ||
            f.hit.has(g) ||
            Math.hypot(g.x - f.x, g.y - f.y) > f.radius + g.r
          )
            continue;
          f.hit.add(g);
          g.dazed = Math.max(g.dazed, 0.35);
          s.damage(g, s.power * (1 + level * 0.45), source);
        }
      }
    }
    return false;
  }
}

const puff = pixelItem(
  [
    ".....kkkkk.....",
    "...kkwwwwwkk...",
    "..kwwwwhhhllk..",
    ".kwwhhhhhllllk.",
    ".kwhhhlllllllk.",
    "kwhhhlllllllllk",
    "kwhhllllllllldk",
    "khhlllllllllddk",
    "khllllllllllddk",
    "klllllllllldddk",
    ".klllllllldddk.",
    ".kdllllllddddk.",
    "..kdddddddddk..",
    "...kkdddddkk...",
    ".....kkkkk.....",
  ],
  { k: "#433955", w: "#dfdeed", h: "#c2bcd4", l: "#908ba4", d: "#635e7b" },
);

export function drawExhaust(
  c: CanvasRenderingContext2D,
  s: Shift,
  reduce: boolean,
) {
  const car = s.mune.car;
  if (!car.fumes.length) return;
  c.save();
  for (const f of car.fumes) {
    const age = (s.time - f.born) / lifetime;
    c.globalAlpha = 0.8 * Math.min(1, (1 - age) * 2);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const reach =
        f.radius * Math.sqrt(i / 9) * (reduce ? 0.68 : 0.32 + age * 0.53);
      const x = Math.round(f.x + Math.cos(a) * reach);
      const y = Math.round(
        f.y + Math.sin(a) * reach * 0.8 - (reduce ? 0 : age * 12),
      );
      const r = Math.round((reduce ? 11 : 8 + age * 7) + (i % 4));
      c.save();
      c.translate(x, y);
      c.scale(r / 8, r / 8);
      puff(c, 0, 0);
      c.restore();
    }
  }
  c.restore();
}

export function drawCar(
  c: CanvasRenderingContext2D,
  s: Shift,
  img: HTMLImageElement,
  reduce: boolean,
) {
  const { p, time: t } = s;
  const warning = s.mune.car.trouble - t < 0.7;
  const moving = s.moving && !reduce;
  c.save();
  c.translate(Math.round(p.x), Math.round(p.y));
  c.scale(s.face, 1);
  c.fillStyle = "#160d2977";
  c.beginPath();
  c.ellipse(0, 19, 45, 8, 0, 0, Math.PI * 2);
  c.fill();
  if (moving) {
    c.rotate(Math.sin(s.stride * 1.7) * 0.026);
    c.translate(0, Math.round(Math.sin(s.stride * 2) * 1.5));
  }
  if (t < s.mune.car.driftUntil && !reduce)
    c.rotate((s.mune.car.driftUntil - t) * 0.8);
  c.drawImage(img, -48, -47, 96, 72);
  for (let i = 0; i < s.mune.car.mods; i++) {
    c.fillStyle = ["#ffba36", "#57ffed", "#fe5791"][i];
    c.fillRect(-19 + 12 * i, 22, 10, 3);
  }
  if (moving) {
    for (const x of [-33, 5]) {
      const a = s.stride * 1.8;
      c.fillStyle = "#ffffffcc";
      c.fillRect(
        x + Math.round(Math.cos(a) * 3),
        12 + Math.round(Math.sin(a) * 4),
        2,
        2,
      );
    }
  }
  if (warning) {
    c.fillStyle = "#421938";
    c.fillRect(-9, -69, 18, 21);
    c.fillStyle = "#ffb740";
    c.fillRect(-3, -67, 6, 10);
    c.fillRect(-2, -55, 4, 4);
  }
  c.restore();
}

export function drawCarBlast(
  c: CanvasRenderingContext2D,
  s: Shift,
  reduce: boolean,
) {
  const blast = s.mune.car.blast;
  if (!blast || s.time - blast.born >= 0.54) return;
  const age = (s.time - blast.born) / 0.54;
  c.save();
  c.globalAlpha = 1 - age * age;
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4;
    const r =
      (reduce ? 0.5 : Math.sqrt(age)) * blastRadius * (0.48 + (i % 5) * 0.12);
    const x = Math.round(blast.x + Math.cos(a) * r),
      y = Math.round(blast.y + Math.sin(a) * r);
    const size = Math.ceil((1 - age) * (8 + (i % 6)));
    for (const [j, color] of ["#d53120", "#ff8425", "#ffef8a"].entries()) {
      const w = Math.ceil(size * (1 - j * 0.3));
      c.fillStyle = color;
      c.fillRect(x - w, y - w, 2 * w, 2 * w);
    }
  }
  c.restore();
}

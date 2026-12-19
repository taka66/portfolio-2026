import { causes } from "./combat";
import { drawKaiPose } from "./kaiPose";
import type { Guest, Point, Shift } from "./game";
import { clamp, W, H } from "./field";

type Attack = Point & {
  frame: number;
  from: Point;
  start: number;
  duration: number;
  radius: number;
};
const squid = 12,
  glass = 13,
  bunny = 14,
  elephant = 15,
  octopus = 16,
  tapir = 17,
  bird = 18;
const dolls = [bunny, elephant, octopus, tapir, bird];
export class Kai {
  second = false;
  changed = -Infinity;
  next = 0;
  locked = 0;
  slowed = 0;
  attacks: Attack[] = [];
  private turn = 0;
  private pose = 0;
  private until = 0;

  change(t: number) {
    this.second = true;
    this.changed = t;
    this.next = t + 1;
    this.turn = 0;
    this.until = this.locked = this.slowed = 0;
    this.attacks = [];
  }
  frame(t: number, step: number) {
    if (t - this.changed < 0.9) return 5 + Math.floor((t - this.changed) / 0.3);
    if (t < this.until) return this.pose;
    return (this.second ? 8 : 0) + (Math.floor(step) % 2);
  }
  tick(s: Shift, b: Guest) {
    const { time: t, p } = s;
    if (t >= this.next && b.dazed <= 0) {
      const dist = Math.hypot(p.x - b.x, p.y - b.y);
      const cast = (
        frame: number,
        x: number,
        y: number,
        radius: number,
        duration: number,
        delay = 0,
      ) => {
        this.attacks.push({
          frame,
          x: clamp(x, 12, W - 12),
          y: clamp(y, 12, H - 12),
          from: { x: b.x, y: b.y },
          radius,
          duration,
          start: t + delay,
        });
      };
      this.until = t + 0.66;
      const turn = this.turn++;
      if (this.second) {
        const all = turn % 6 === 5;
        this.pose = all ? 11 : 10;
        for (const [i, doll] of (all ? dolls : [dolls[turn % 6]]).entries()) {
          const angle = (i * Math.PI * 2) / 5;
          const x = p.x + (all ? 85 * Math.cos(angle) : 0),
            y = p.y + (all ? 85 * Math.sin(angle) : 0);
          cast(
            doll,
            x,
            y,
            doll === elephant ? 86 : doll === bird ? 31 : 54,
            doll === bird ? 0.68 : 1.05,
            i * 0.14,
          );
          if (doll === bunny && !all)
            cast(bunny, x + Math.sign(p.x - b.x) * 82, y, 46, 0.94, 0.42);
        }
        this.next = t + (all ? 2.35 : 1.32) * s.attackInterval;
      } else {
        const move = turn % 4;
        this.pose = move === 1 ? 3 : move === 2 && dist < 130 ? 4 : 2;
        if (this.pose === 3) cast(glass, p.x, p.y, 52, 0.95);
        else if (this.pose === 4) cast(4, b.x, b.y, 126, 0.76);
        else if (move === 3) {
          for (let i = -2; i <= 2; i++)
            cast(squid, p.x + i * 76, p.y, 42, 1.02, (i + 2) * 0.12);
        } else {
          const angle = Math.atan2(p.y - b.y, p.x - b.x);
          for (const a of [-0.38, 0, 0.38])
            cast(
              squid,
              b.x + dist * Math.cos(angle + a),
              b.y + dist * Math.sin(angle + a),
              36,
              0.87,
            );
        }
        this.next = t + 1.55 * s.attackInterval;
      }
    }
    let close = false, hit = false;
    for (const a of this.attacks) {
      if (t < a.start + a.duration) continue;
      a.duration = -1;
      const distance = Math.hypot(a.x - p.x, a.y - p.y);
      if (distance > a.radius) {
        if (distance < a.radius + 14) close = true;
        continue;
      }
      hit = true;
      if (s.hurt) continue;
      if (a.frame === glass || a.frame === tapir) {
        this.locked = t + (a.frame === glass ? 0.45 : 0.32);
        s.fx(p, 35, "#ffd369", a.frame === glass ? "!!" : "Zzz", 0.5);
      } else {
        if (a.frame === octopus) this.slowed = t + 1.1;
        if (
          s.takeHit(a.frame === 4 || a.frame === elephant ? 25 : 16, 0.68, 0.12, causes.kai, s.finale)
        ) {
          this.attacks = [];
          return true;
        }
      }
    }
    if (close && !hit && s.moving && !s.hurt && !s.staff.riding && !s.mune.car.riding)
      s.floor.dodge(s);
    this.attacks = this.attacks.filter((a) => a.duration > 0);
    return false;
  }
}

export function drawKai(
  c: CanvasRenderingContext2D,
  s: Shift,
  b: Guest,
  img: HTMLImageElement,
  reduce: boolean,
) {
  const k = s.kai!,
    t = s.time;
  function sprite(f: number, x: number, y: number, size: number, face = 1) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(face, 1);
    c.drawImage(
      img,
      (f % 6) * 96,
      576 + Math.floor(f / 6) * 96,
      96,
      96,
      -size / 2,
      -size / 2,
      size,
      size,
    );
    c.restore();
  }
  c.save();
  if (b.flash > 0) c.globalAlpha = 0.68;
  const f = k.frame(t, reduce ? 0 : b.step),
    dir = s.p.x < b.x ? -1 : 1;
  c.translate(Math.round(b.x), Math.round(b.y));
  // Render the 96px boss cell at native size, anchored at the soles.
  const scale = 96 / 74;
  c.translate(0, Math.round(24 * (1 - scale)));
  c.scale(dir * scale, scale);
  drawKaiPose(c, img, f);
  c.restore();
  for (const a of k.attacks) {
    if (t < a.start) continue;
    const u = clamp((t - a.start) / a.duration, 0, 1);
    c.save();
    c.fillStyle = a.frame === glass ? "#ffaa394c" : "#e1235555";
    c.strokeStyle = a.frame === glass ? "#ffd168" : "#ff6682";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.strokeStyle = "#fff5b2";
    c.beginPath();
    c.arc(a.x, a.y, a.radius * u, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    if (a.frame === 4) continue;
    const x = a.from.x + (a.x - a.from.x) * u,
      y = a.from.y + (a.y - a.from.y) * u - 30 * (1 - u);
    sprite(
      a.frame,
      x,
      y - (reduce ? 0 : Math.sin(u * Math.PI) * (a.frame === bunny ? 108 : 46)),
      a.frame === elephant ? 68 : 48,
      a.x < a.from.x ? -1 : 1,
    );
  }
}

// Counter coordinates between the regulars and at two open places.
const seats = [85, 436, 185, 545];
export function kitchenPose(t: number, reduce: boolean) {
  const cycle = Math.floor(t / 16),
    beat = t % 16;
  const seat = seats[cycle % seats.length];
  const grill = 266,
    bar = 598;
  const arrival =
    4.5 +
    (3.5 * Math.abs(seat - grill)) / (Math.abs(seat - grill) + bar - seat);
  const carrying = beat >= 4.5 && beat < arrival;
  // Frame 3 already includes the platter. Place it only as Kai turns away.
  const returning = beat >= 14;
  const walking =
    !reduce && (returning || carrying || (beat >= arrival + 1 && beat < 9));
  const [from, to, start, end] = returning
    ? [bar, grill, 14, 16]
    : beat < arrival + 1
      ? [grill, seat, 4.5, arrival]
      : [seat, bar, arrival + 1, 9];
  const u = clamp((beat - start) / (end - start), 0, 1);
  const ramp = 0.12;
  const easeIn = (v: number) => (v * v) / (2 * ramp * (1 - ramp));
  const progress =
    u < ramp
      ? easeIn(u)
      : u > 1 - ramp
        ? 1 - easeIn(1 - u)
        : (u - ramp / 2) / (1 - ramp);
  const x = reduce ? 430 : Math.round(from + (to - from) * progress);
  const stride = progress * Math.max(1, Math.round(Math.abs(to - from) / 83));
  const step = (Math.round(stride * 8) + 2) % 8;
  const frame =
    beat < 1
      ? 0
      : beat < 2.4
        ? 1
        : beat < 4.5
          ? 2
          : beat < arrival + 1
            ? 3
            : beat < 10
              ? 4
              : beat < 11
                ? 5
                : beat < 12
                  ? 6
                  : beat < 14
                    ? 7
                    : 0;
  return {
    x,
    frame: walking ? 8 + step : frame,
    flip: walking && to < from,
    lift: walking ? Math.round(1 + Math.cos(stride * Math.PI * 4)) : 0,
    plate:
      !reduce && (carrying || (beat >= arrival + 1 && beat < 12))
        ? {
            x: carrying ? x + Math.sign(to - from) * 15 : seat,
            y: carrying
              ? -38
              : Math.round(-34 + 17 * clamp((beat - arrival - 1) / 0.23, 0, 1)),
          }
        : undefined,
    drink: cycle % 2 === 0 ? "Hoppy" : "Oolong",
  };
}
export function drawKitchen(
  c: CanvasRenderingContext2D,
  s: Shift,
  img: HTMLImageElement,
  reduce: boolean,
  en: boolean,
) {
  const { frame, x, drink, flip, lift, plate } = kitchenPose(s.time, reduce);
  // Crop the apron at the counter edge (149 - 173) even at the top of a step.
  const walking = frame >= 8;
  const size = walking ? 56 : 44;
  const height = walking ? 43 + lift : 44;
  c.save();
  c.translate(x, -24);
  if (flip) c.scale(-1, 1);
  c.drawImage(
    img,
    (frame % 4) * 80,
    960 + Math.floor(frame / 4) * 80,
    80,
    Math.round((80 * height) / size),
    -size / 2,
    -height,
    size,
    height,
  );
  c.restore();
  if (plate) {
    // Reuse the grilled squid from the serving pose, excluding the hands.
    c.drawImage(img, 265, 1013, 34, 4, plate.x - 8, plate.y - 5, 16, 2);
    c.drawImage(img, 262, 1017, 42, 11, plate.x - 10, plate.y - 3, 20, 5);
    c.drawImage(img, 267, 1028, 32, 4, plate.x - 8, plate.y + 2, 16, 2);
  }
  if (frame === 7 && s.time >= s.counter.nextDrink) {
    c.save();
    c.fillStyle = "#211222ea";
    c.fillRect(x - 73, -101, 146, 21);
    c.fillStyle = "#ffd785";
    c.textAlign = "center";
    c.font = "bold 12px sans-serif";
    c.fillText(
      en
        ? drink + " · EXTRA STRONG"
        : (drink === "Hoppy" ? "ホッピー" : "ウーロンハイ") + "・濃いめ",
      x,
      -86,
    );
    c.restore();
  }
  const order = s.counter.served;
  if (order) {
    const f = clamp((s.time - order.start) / 0.55, 0, 1);
    c.drawImage(
      img,
      96,
      768,
      96,
      96,
      order.x + (s.p.x - order.x) * f - 18,
      -54 + (s.p.y + 36) * f,
      36,
      36,
    );
  }
}

import type { Guest, Point, Shift } from "./game";
import { W, H, clamp } from "./field";
import { tables } from "./tables";

export const calls = [
  { at: 125, size: 30 },
  { at: 315, size: 100 },
];
export const tap = { x: 124, y: 50 };
export const popRadius = 185;
const near = (a: Point, b: Point, r: number) =>
  (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= r * r;
export function crowd(g: Shift, p: Point) {
  let count = 0;
  for (const a of g.guests) if (a.hp > 0 && near(a, p, popRadius)) count++;
  return count;
}
export function pop(g: Shift, p: Point, shots: number) {
  const n = crowd(g, p);
  for (let j = 0; j < shots; j++) {
    const a = (j * 2 * Math.PI) / shots;
    g.shots.push({
      ...p,
      vx: 340 * Math.cos(a),
      vy: 340 * Math.sin(a),
      life: 1.15,
      source: 20,
      bubble: true,
    });
  }
  g.floor.burst(
    g,
    p,
    popRadius,
    3 + Math.min(27, n * 0.7),
    n >= 10 ? "POP! ×" + n : "POP!",
    "#ffe373",
  );
  g.sound("pop");
}
export class House {
  offer = 0;
  target = 0;
  before = 0;
  deadline = 0;
  left = 0;
  next = 0;
  bottle?: Point;
  tapReady = 75;
  pourUntil = 0;
  nextPour = 0;
  nextBall = 195;
  ball?: Point;
  land = 0;
  drum = { ...tables[2], vx: 0, vy: 0, ready: 360, until: 0 };
  struck = new Set<Guest>();
  enabled(g: Shift) {
    return (
      g.hasTables && !g.daily && !g.anniversary && !g.endless && !g.floor.tour
    );
  }
  ring(g: Shift, dt: number) {
    if (!this.enabled(g)) return false;
    const call = calls.find((c) => g.time < c.at && g.time + dt >= c.at);
    if (!call || this.answered === call.size) return false;
    this.offer = call.size;
    g.mode = "booking";
    g.sound("phone");
    return true;
  }
  answer(g: Shift, yes: boolean) {
    if (g.mode !== "booking") return;
    g.mode = "play";
    const size = this.offer;
    this.offer = 0;
    // The clock is frozen immediately before the call boundary.
    this.answered = size;
    if (!yes) return;
    this.target = this.left = size;
    this.before = g.kills;
    this.next = g.time;
    this.deadline = g.time + 20;
    this.bottle = { x: g.p.x < 430 ? 533 : 327, y: 254 };
    g.hurt = Math.max(g.hurt, 1);
    g.sound("bell");
  }
  answered = 0;
  tick(g: Shift, dt: number) {
    if (!this.enabled(g)) return;
    const t = g.time,
      d = this.drum;
    if (this.target) {
      if (t >= this.deadline || g.kills - this.before >= this.target) {
        const ok = g.kills - this.before >= this.target;
        if (ok) g.vault.drop(g.p, t, this.target === 100 ? 0.99 : 0.97);
        g.night.announce(
          g,
          ok
            ? ["団体様、お会計！", "PARTY CLEARED!"]
            : ["団体様、お時間です", "TIME'S UP!"],
        );
        this.target = this.left = 0;
        this.bottle = undefined;
      } else {
        if (this.left && t >= this.next) {
          const n = Math.min(this.left, 160 - g.guests.length, 15);
          const offset = this.left * 0.37;
          for (let i = 0; i < n; i++) {
            g.add(0, ((i + offset) * 2 * Math.PI) / n);
            const a = g.guests[g.guests.length - 1];
            a.rush = true;
            this.left--;
          }
          this.next = t + 0.36;
        }
        if (this.bottle && near(g.p, this.bottle, 34)) {
          pop(g, this.bottle, 36);
          this.bottle = undefined;
        }
      }
    }
    if (t >= this.tapReady && near(g.p, tap, 36)) {
      this.tapReady = t + 70;
      this.pourUntil = t + 2;
      this.nextPour = t;
      g.sound("pop");
    }
    if (t < this.pourUntil && t >= this.nextPour) {
      this.nextPour = t + 0.16;
      for (const a of g.guests)
        if (a.hp > 0 && a.x >= tap.x - 20 && Math.abs(a.y - tap.y) < 38)
          g.damage(a, g.power * 0.85, 20);
    }
    if (t >= this.nextBall && !this.ball && !g.finale) {
      this.ball = { ...g.p };
      this.land = t + 2;
      this.nextBall = t + 100;
      g.sound("bell");
    }
    if (this.ball && t >= this.land) {
      g.floor.burst(g, this.ball, 103, 12, "DISCO!", "#79faff");
      this.ball = undefined;
      g.sound("smash");
    }
    if (!g.toppled) return;
    if (t >= d.ready && near(g.p, d, 40) && g.moving) {
      const angle = Math.atan2(d.y - g.p.y, d.x - g.p.x);
      d.vx = Math.cos(angle) * 430;
      d.vy = Math.sin(angle) * 430;
      d.until = t + 1.25;
      d.ready = t + 4;
      this.struck.clear();
      g.sound("bass");
    }
    if (t < d.until) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < 32 || d.x > W - 32) d.vx *= -1;
      if (d.y < 30 || d.y > H - 30) d.vy *= -1;
      d.x = clamp(d.x, 32, W - 32);
      d.y = clamp(d.y, 30, H - 30);
      for (const a of g.guests)
        if (a.hp > 0 && !this.struck.has(a) && near(a, d, 30 + a.r)) {
          this.struck.add(a);
          g.damage(a, 12 * g.power, 20);
        }
    } else this.struck.clear();
  }
}

export function drawHouse(
  c: CanvasRenderingContext2D,
  g: Shift,
  reduce: boolean,
) {
  const h = g.night.house,
    t = g.time;
  if (!h.enabled(g)) return;
  c.save();
  const box = (
    x: number,
    y: number,
    w: number,
    height: number,
    col: string,
  ) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, height);
  };
  const ink = "#271334",
    gold = "#ffcc47",
    foam = "#fffadd";
  if (t >= h.tapReady || t < h.pourUntil) {
    c.save();
    c.translate(tap.x, tap.y);
    if (t < h.pourUntil) {
      box(10, -23, W, 46, "#ffbd2870");
      for (let i = 0; i < 64; i++) {
        const x = 12 + ((i * 59 + (reduce ? 0 : t * 660)) % (W - tap.x));
        box(x, ((i * 17) % 57) - 28, 6 + (i % 12), 3, i % 2 ? foam : gold);
      }
    }
    box(-14, -18, 28, 34, ink);
    box(-11, -14, 22, 27, gold);
    box(-7, -10, 4, 20, foam);
    box(12, -10, 9, 18, ink);
    box(12, -7, 6, 12, gold);
    box(12, -4, 3, 6, ink);
    box(-12, -16, 25, 8, foam);
    box(-6, -20, 13, 6, foam);
    box(3, -10, 5, 8, foam);
    c.restore();
  }
  if (h.ball) {
    const x = h.ball.x,
      y = h.ball.y,
      k = clamp((h.land - t) / 2, 0, 1);
    c.beginPath();
    c.arc(x, y, 103, 0, 7);
    c.fillStyle = "#52eeff30";
    c.fill();
    c.strokeStyle = "#42e6ff";
    c.lineWidth = 2;
    c.stroke();
    c.beginPath();
    c.arc(x, y, 103 * k, 0, 7);
    c.stroke();
    const cy = y - (reduce ? 20 : 70 * k);
    box(x - 1, cy - 66, 2, 53, ink);
    for (let i = -3; i <= 3; i++)
      for (let j = -3; j <= 3; j++)
        if (i * i + j * j <= 11) {
          box(x + i * 5 - 2, cy + j * 5 - 2, 5, 5, ink);
          box(
            x + i * 5 - 2,
            cy + j * 5 - 2,
            4,
            4,
            [foam, "#75eaff", "#e893ff", "#555ac8"][
              (i + j + 8 + (reduce ? 0 : Math.floor(t * 10))) % 4
            ],
          );
        }
  }
  if (g.toppled) {
    const d = h.drum;
    c.translate(Math.round(d.x), Math.round(d.y));
    box(-23, 12, 46, 6, "#33152e73");
    box(-22, -14, 43, 28, ink);
    box(-19, -12, 38, 24, "#cac3cf");
    box(-19, -10, 38, 8, "#fffce5");
    for (const i of [-16, -6, 6, 16]) {
      box(i, -14, 3, 28, ink);
      box(i, -12, 2, 22, foam);
    }
    box(-20, -5, 4, 6, t >= d.ready ? gold : ink);
    if (t < d.until && !reduce)
      box(-18, -10 + (Math.floor(t * 90) % 20), 35, 2, foam);
  }
  c.restore();
}

export function checkout(
  c: CanvasRenderingContext2D,
  w: number,
  y: number,
  phase: number,
  reduce: boolean,
) {
  const width = Math.min(340, w - 10);
  c.save();
  c.translate(w / 2, y);
  c.fillStyle = "#280b36ed";
  c.fillRect(-width / 2, -32, width, 62);
  for (let i = 0; i < 2; i++) {
    c.fillStyle = i ? "#ff4971" : "#ffe172";
    c.fillRect(-width / 2, i ? 27 : -32, width, 3);
  }
  if (!reduce)
    for (let i = 0; i < 32; i++) {
      const x =
        (i % 2 ? -1 : 1) * (width * 0.33 + ((i * 31) % 75) + phase * 20);
      const dy = ((i * 89 + phase * 130) % 135) - 72;
      c.fillStyle = i % 3 ? "#ffcb47" : "#fff4d0";
      c.fillRect(x, dy, 8, i % 3 ? 8 : 16);
      c.fillStyle = i % 3 ? "#fff982" : "#70475c";
      c.fillRect(x + 1, dy + 2, 5, 2);
    }
  c.restore();
}

export function checkoutPreview(shift: Shift) {
  shift.cool = shift.spawn = Infinity;
  shift.night.house.nextBall = Infinity;
  shift.time = 315;
  shift.random = () => 0.42;
  shift.night.house.target = 100;
  shift.night.house.deadline = 335;
  shift.night.house.bottle = { x: 430, y: 275 };
  shift.p = { x: 430, y: 488 };
  for (let i = 0; i < 100; i++) {
    shift.add(0);
    const a = shift.guests.at(-1)!;
    const r = 60 + Math.floor(i / 25) * 31;
    a.x = 430 + Math.cos((i * 2 * Math.PI) / 25) * r;
    a.y = 275 + Math.sin((i * 2 * Math.PI) / 25) * r;
    a.dazed = 3;
  }
}

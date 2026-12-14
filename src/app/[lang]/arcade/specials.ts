import { shot, diva, spice } from "./drinks";
import type { Guest, Point, Shift } from "./game";
export const lemon = 9,
  fizz = 10,
  wine = 11;
type Line = {
  a: Point;
  b: Point;
  age: number;
  width: number;
  charged?: boolean;
};
type Pool = Point & {
  age: number;
  angle: number;
  life: number;
  r: number;
  hot: boolean;
};
const point = ({ x, y }: Point) => ({ x, y });
function nearest(p: Point, list: Guest[], limit: number, skip?: Set<Guest>) {
  let result: Guest | undefined;
  for (const g of list) {
    if (g.hp <= 0 || skip?.has(g)) continue;
    const d = Math.hypot(g.x - p.x, g.y - p.y);
    if (d < limit) {
      result = g;
      limit = d;
    }
  }
  return result;
}
export class Specials {
  arcs: Line[] = [];
  jets: Line[] = [];
  pools: Pool[] = [];
  timers = [0, 0, 0];
  pulse = 0;
  pop(s: Shift, b: Point, r: number) {
    const pool = this.pools.find(
      (q) => Math.hypot(q.x - b.x, q.y - b.y) < q.r + r,
    );
    if (!pool) return;
    this.pools.splice(this.pools.indexOf(pool), 1);
    s.floor.burst(s, pool, r + 72, 2, "SPRITZ!", "#ff80ab", wine);
    for (let i = 0; i < 8; i++)
      s.fx(
        {
          x: pool.x + Math.cos(i * 0.785) * 58,
          y: pool.y + Math.sin(i * 0.785) * 48,
        },
        21,
        "#ffdfb0",
        "",
        0.32 + i * 0.025,
      );
    s.sound("pop");
  }
  reset(i: number) {
    if (i >= lemon && i <= wine) this.timers[i - lemon] = 0;
  }
  tick(s: Shift, dt: number) {
    const { p, guests, upgrades: u } = s;
    for (let i = 0; i < 3; i++) this.timers[i] -= dt;
    if (this.arcs.length)
      this.arcs = this.arcs.filter((a) => (a.age += dt) < 0.48);
    if (this.jets.length)
      this.jets = this.jets.filter((a) => (a.age += dt) < 0.42);
    if (u[lemon] && this.timers[0] <= 0) {
      const seen = new Set<Guest>();
      let a = point(p);
      for (
        let i = 0;
        i < 2 + u[lemon] + (u[3] ? 3 : 0) + (u[shot] ? 2 : 0);
        i++
      ) {
        const g = nearest(a, guests, i ? 160 : 270, seen);
        if (!g) break;
        seen.add(g);
        const b = point(g);
        this.arcs.push({
          a,
          b,
          age: -0.068 * i,
          width: 17,
          charged: !!u[shot],
        });
        if (u[shot]) g.dazed = Math.max(g.dazed, 0.65);
        s.damage(g, s.power * 0.95, lemon);
        a = b;
      }
      if (seen.size) {
        this.timers[0] = 2.7 - 0.23 * u[lemon];
        s.sound("zing");
      }
    }
    let poured = false;
    if (u[fizz] && this.timers[1] <= 0) {
      const target = nearest(p, guests, 330);
      if (target) {
        const angle = Math.atan2(target.y - p.y, target.x - p.x);
        const hit = new Set<Guest>();
        const angles = u[diva] ? [0, -0.55, 0.55] : [0];
        if (u[3]) angles.push(Math.PI);
        for (const offset of angles) {
          const dx = Math.cos(angle + offset),
            dy = Math.sin(angle + offset),
            width = 10 + u[fizz] * 4;
          this.jets.push({
            a: point(p),
            b: { x: p.x + dx * 490, y: p.y + dy * 490 },
            age: 0,
            width,
          });
          for (const g of guests) {
            const x = g.x - p.x,
              y = g.y - p.y,
              along = x * dx + y * dy;
            if (
              !hit.has(g) &&
              g.hp > 0 &&
              along >= 0 &&
              along <= 490 &&
              Math.abs(x * dy - y * dx) < width + g.r
            ) {
              hit.add(g);
              if (u[lemon] && hit.size === 1)
                s.floor.burst(s, g, 92, 0.9, "LEMON FIZZ", "#ffed52", lemon);
              s.damage(g, s.power * (1.5 + 0.35 * u[fizz]), fizz);
            }
          }
        }
        poured = true;
        this.timers[1] = 4.4 - 0.45 * u[fizz];
        s.sound("pop");
      }
    }
    if (u[wine]) {
      this.pools = this.pools.filter((q) => {
        q.age += dt;
        return (q.life -= dt) > 0;
      });
      const last = this.pools[this.pools.length - 1];
      if (
        this.timers[2] <= 0 &&
        (!last || Math.hypot(last.x - p.x, last.y - p.y) > 19)
      ) {
        this.pools.push({
          ...p,
          age: 0,
          angle:
            (last ? Math.atan2(p.y - last.y, p.x - last.x) : 0) +
            0.35 * Math.sin(s.time * 17),
          r: 20 + 4 * u[wine] + (u[spice] ? 12 : 0),
          hot: !!u[spice],
          life: 2.2 + 0.35 * u[wine],
        });
        this.timers[2] = 0.18;
      }
      if (poured) s.infusions.uncork(s);
      this.pulse -= dt;
      if (this.pulse <= 0) {
        this.pulse = 0.4;
        for (const g of guests)
          if (
            this.pools.some(
              (q) => (q.x - g.x) ** 2 + (q.y - g.y) ** 2 < (q.r + g.r) ** 2,
            )
          ) {
            if (u[spice])
              g.dazed = Math.max(g.dazed, g.kind === 4 ? 0.08 : 0.27);
            s.damage(g, s.power * (0.35 + 0.12 * u[wine]), wine);
          }
      }
    }
  }
}
export function drawWine(
  c: CanvasRenderingContext2D,
  m: Specials,
  reduce = false,
) {
  if (!m.pools.length) return;
  c.save();
  // A single fill keeps overlapping spills translucent, even on a tight turn.
  for (const inner of [false, true]) {
    c.beginPath();
    for (const q of m.pools) {
      const r =
        q.r *
        Math.min(1, q.life * 2, reduce ? 1 : 0.58 + q.age * 2.7) *
        (inner ? 0.72 : 1);
      c.save();
      c.translate(q.x, q.y);
      c.scale(1, 0.82);
      c.rotate(q.angle);
      const ripple = Math.sin(q.x * 0.231 + q.y * 0.273);
      c.scale(1.08, 0.91 + 0.28 * ripple);
      c.moveTo(r, 0);
      c.bezierCurveTo(r, -0.48 * r, 0.45 * r, -0.74 * r, 0.1 * r, -0.69 * r);
      c.bezierCurveTo(-0.4 * r, -0.62 * r, -0.52 * r, -r, -0.77 * r, -0.52 * r);
      c.bezierCurveTo(
        -1.35 * r,
        0.12 * r,
        -0.9 * r,
        0.55 * r,
        -0.48 * r,
        0.6 * r,
      );
      c.bezierCurveTo(-0.12 * r, 0.67 * r, 0.26 * r, r, 0.51 * r, 0.58 * r);
      c.bezierCurveTo(0.68 * r, 0.37 * r, r, 0.48 * r, r, 0);
      c.closePath();
      c.restore();
    }
    c.fillStyle = inner ? "#690c2788" : "#a90d32a6";
    c.fill();
  }
  for (const q of m.pools) {
    const t = reduce ? 1 : Math.min(1, q.age * 3.6);
    c.save();
    c.globalAlpha = Math.min(1, q.life * 2);
    c.translate(q.x, q.y);
    const radius = q.r * (0.58 + 0.42 * Math.min(1, t * 1.8));
    c.beginPath();
    const phase = q.x * 0.159 + q.y * 0.207;
    const start = 4.3 + 0.7 * Math.sin(phase);
    c.ellipse(
      0,
      0,
      radius * 0.68,
      radius * 0.46,
      0,
      start,
      start + 0.31 + 0.23 * Math.cos(phase),
    );
    c.strokeStyle = q.hot ? "#ffb054" : "#f3918f";
    c.lineWidth = 1.6;
    c.stroke();
    for (let i = 0; i < 5; i++) {
      const a = q.angle + phase + i * 2.4,
        reach = radius * (0.89 + 0.11 * (i % 4)) * t;
      const x = Math.cos(a) * reach,
        y = Math.sin(a) * reach * 0.8 - 52 * t * (1 - t);
      c.fillStyle = "#850f2e";
      c.beginPath();
      c.ellipse(x, y, 1.6 + (i % 2), t < 1 ? 3.5 : 1.3, a, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#ffd3a7";
      c.fillRect(x - 1, y - 1, 1, 1);
    }
    if (q.hot)
      for (let i = 0; i < 3; i++) {
        c.fillStyle = "#ffbd5f";
        c.fillRect(i * 9 - 9, -((q.age * 26 + i * 13) % 32), 2, 3);
      }
    c.restore();
  }
  c.restore();
}
export function drawSpecials(c: CanvasRenderingContext2D, m: Specials) {
  c.save();
  for (const { a, b, age, width } of m.jets) {
    c.save();
    c.translate(a.x, a.y);
    c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    c.globalAlpha = Math.min(1, (0.42 - age) * 5);
    const len = Math.min(490, age * 4500),
      r = width * (1 + age * 0.5);
    for (const [k, color] of [
      [1, "#e17411"],
      [0.88, "#ffcc3c"],
      [0.53, "#fffbd9"],
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, -4);
      c.lineTo(len, -k * r);
      c.lineTo(len, k * r);
      c.lineTo(0, 4);
      c.fill();
    }
    // A cork leads the stream and a collar of foam breaks at its tip.
    c.fillStyle = "#663629";
    c.fillRect(len - 4, -6, 14, 12);
    c.fillStyle = "#db9950";
    c.fillRect(len - 2, -4, 10, 8);
    for (let j = 0; j < 9; j++) {
      c.fillStyle = j % 2 ? "#fffadc" : "#ffc649";
      c.fillRect(
        len - 12 - (j % 3) * 6,
        Math.sin(j * 4 + age * 14) * r * 1.25,
        6,
        6,
      );
    }
    for (let i = 0; i < 55; i++) {
      c.beginPath();
      c.arc(
        (i * 37 + age * 650) % Math.max(1, len),
        Math.sin(i * 11) * r * (0.8 + age * 2),
        2 + (i % 4),
        0,
        Math.PI * 2,
      );
      c.fillStyle = i % 3 ? "#fff" : "#ffd46b";
      c.fill();
    }
    c.restore();
  }
  for (const { a, b, age, width: r, charged } of m.arcs) {
    if (age < 0) continue;
    c.globalAlpha = Math.min(1, (0.48 - age) * 5);
    const t = Math.min(1, age * 8),
      x = a.x + (b.x - a.x) * t,
      y = a.y + (b.y - a.y) * t;
    c.beginPath();
    c.moveTo(a.x, a.y);
    if (charged)
      for (let j = 1; j < 7; j++)
        c.lineTo(
          a.x + ((x - a.x) * j) / 7 + Math.sin(j * 4) * 7,
          a.y + ((y - a.y) * j) / 7 + Math.cos(j * 4) * 7,
        );
    c.lineTo(x, y);
    c.lineWidth = 5;
    c.strokeStyle = charged ? "#6545ee" : "#579927";
    c.stroke();
    c.lineWidth = 2;
    c.strokeStyle = charged ? "#83ffff" : "#f8ff57";
    c.stroke();
    c.save();
    c.translate(x, y);
    c.rotate(-0.46 + age * 2);
    c.fillStyle = "#573017";
    c.beginPath();
    c.ellipse(0, 0, r + 3, r + 1, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#ff9d08";
    c.beginPath();
    c.arc(0, 1, r + 1, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#265921";
    c.fillRect(4, -r - 5, 15, 7);
    c.fillRect(10, -r - 9, 12, 8);
    c.fillStyle = "#92e634";
    c.fillRect(10, -r - 6, 9, 4);
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fillStyle = "#ffdc16";
    c.fill();
    c.strokeStyle = "#ffbb00";
    c.stroke();
    c.strokeStyle = "#fffed6";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, r - 3, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      c.fillStyle = "white";
      c.fillRect(0, -1, r - 3, 2);
      c.fillStyle = i % 2 ? "#fff692" : "#ffae04";
      c.fillRect(7, 3, 4, 2);
      c.fillStyle = "#ffea33";
      c.fillRect(r + age * 36, 0, 3, 3);
    }
    c.restore();
  }
  c.restore();
}

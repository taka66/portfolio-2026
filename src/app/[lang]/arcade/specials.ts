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
type Pool = Point & { life: number; r: number; hot: boolean };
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
  reset(i: number) {
    if (i >= lemon && i <= wine) this.timers[i - lemon] = 0;
  }
  tick(s: Shift, dt: number) {
    const { p, guests, upgrades: u } = s;
    for (let i = 0; i < 3; i++) this.timers[i] -= dt;
    if (this.arcs.length)
      this.arcs = this.arcs.filter((a) => (a.age += dt) < 0.34);
    if (this.jets.length)
      this.jets = this.jets.filter((a) => (a.age += dt) < 0.42);
    if (u[lemon] && this.timers[0] <= 0) {
      const seen = new Set<Guest>();
      let a = point(p);
      for (let i = 0; i < 2 + u[lemon] + (u[shot] ? 2 : 0); i++) {
        const g = nearest(a, guests, i ? 160 : 270, seen);
        if (!g) break;
        seen.add(g);
        const b = point(g);
        this.arcs.push({ a, b, age: -0.043 * i, width: 9, charged: !!u[shot] });
        if (u[shot]) g.dazed = Math.max(g.dazed, 0.65);
        s.damage(g, s.power * 0.95);
        a = b;
      }
      if (seen.size) {
        this.timers[0] = 2.7 - 0.23 * u[lemon];
        s.sound("zing");
      }
    }
    if (u[fizz] && this.timers[1] <= 0) {
      const target = nearest(p, guests, 330);
      if (target) {
        const angle = Math.atan2(target.y - p.y, target.x - p.x);
        const hit = new Set<Guest>();
        for (const offset of u[diva] ? [0, -0.55, 0.55] : [0]) {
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
              s.damage(g, s.power * (1.5 + 0.35 * u[fizz]));
            }
          }
        }
        this.timers[1] = 4.4 - 0.45 * u[fizz];
        s.sound("pop");
      }
    }
    if (u[wine]) {
      this.pools = this.pools.filter((q) => (q.life -= dt) > 0);
      const last = this.pools[this.pools.length - 1];
      if (
        this.timers[2] <= 0 &&
        (!last || Math.hypot(last.x - p.x, last.y - p.y) > 19)
      ) {
        this.pools.push({
          ...p,
          r: 20 + 4 * u[wine] + (u[spice] ? 12 : 0),
          hot: !!u[spice],
          life: 2.2 + 0.35 * u[wine],
        });
        this.timers[2] = 0.18;
      }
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
            s.damage(g, s.power * (0.35 + 0.12 * u[wine]));
          }
      }
    }
  }
}
export function drawWine(c: CanvasRenderingContext2D, m: Specials) {
  c.save();
  for (const q of m.pools) {
    c.globalAlpha = Math.min(0.76, q.life);
    c.beginPath();
    c.ellipse(q.x, q.y, q.r, q.r * 0.88, q.x, 0, Math.PI * 2);
    c.fillStyle = "#a10450";
    c.fill();
    c.strokeStyle = q.hot ? "#ffad37" : "#5e113f";
    c.lineWidth = 1.5;
    c.stroke();
    if (q.hot) {
      c.fillStyle = "#ffdc82";
      for (let i = 0; i < 3; i++)
        c.fillRect(
          q.x - 13 + i * 12,
          q.y - ((q.life * 32 + i * 13) % 40),
          3,
          5,
        );
    }
    c.fillStyle = "#ff9cc0";
    c.fillRect(q.x - 7, q.y - 10, 9, 2);
    c.fillRect(q.x - 11, q.y - 8, 4, 3);
    c.fillStyle = "#801342";
    c.fillRect(q.x + q.r, q.y + 7, 5, 5);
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
    c.globalAlpha = Math.min(1, (0.34 - age) * 4);
    const t = Math.min(1, age * 18),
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
    c.rotate(age * 15);
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fillStyle = "#ffdc16";
    c.fill();
    c.strokeStyle = "#698814";
    c.stroke();
    c.strokeStyle = "#fffed6";
    c.lineWidth = 1;
    c.beginPath();
    c.arc(0, 0, r - 2, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      c.fillStyle = "white";
      c.fillRect(0, 0, r - 2, 1);
    }
    c.restore();
  }
  c.restore();
}

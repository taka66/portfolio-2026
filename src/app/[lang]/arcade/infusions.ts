import type { Shift, Point, Guest } from "./game";
import { mule, tea, spice } from "./drinks";
import { wine, fizz, lemon } from "./specials";

export const infusions = [
  {
    base: wine,
    partner: fizz,
    level: 2,
    name: ["赤のスパークリング", "Sparkling red"],
    effect: [
      "シャンパン噴射で足元からワインが最大6か所で連続破裂",
      "Champagne sets off up to six wine spills",
    ],
  },
  {
    base: mule,
    partner: lemon,
    level: 2,
    name: ["鬼レモンミュール", "Lemon mule"],
    effect: [
      "吹き飛ばすと同時に、貫通するレモンを8方向へ飛ばす",
      "Each kick launches eight piercing lemon slices",
    ],
  },
  {
    base: tea,
    partner: spice,
    level: 2,
    name: ["カルダモン茶割り", "Cardamom tea"],
    effect: [
      "10秒ごとに茶葉の渦で周囲を攻撃し、宝石を引き寄せる",
      "Every 10s, tea leaves hit nearby guests and pull in gems",
    ],
  },
] as const;
function active(s: Shift, r: (typeof infusions)[number]) {
  return s.upgrades[r.base] >= r.level && s.upgrades[r.partner] >= r.level;
}
export const bubbleRadius = 85;
export const teaRadius = 155;
export class Infusions {
  bubbles: (Point & { age: number })[] = [];
  private soaked = new Set<Guest>();
  slices: (Point & { dx: number; dy: number; age: number })[] = [];
  private pierced = new Set<Guest>();
  leavesUntil = 0;
  private nextLeaves = 0;
  private nextPulse = 0;

  uncork(s: Shift) {
    if (!active(s, infusions[0])) return;
    this.soaked.clear();
    // Leave the spills in place for the existing wine and soda interactions.
    const pools = s.specials.pools;
    for (let i = 0; i < Math.min(6, pools.length); i++) {
      const q = pools[pools.length - 1 - i];
      this.bubbles.push({ x: q.x, y: q.y, age: -0.085 * i });
    }
  }
  kick(s: Shift) {
    if (!active(s, infusions[1])) return;
    this.pierced.clear();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      this.slices.push({ ...s.p, dx: Math.cos(a), dy: Math.sin(a), age: 0 });
    }
  }
  tick(s: Shift, dt: number) {
    if (this.bubbles.length) {
      this.bubbles = this.bubbles.filter((b) => {
        const before = b.age;
        b.age += dt;
        if (before <= 0 && b.age > 0) {
          for (const g of s.guests) {
            if (
              g.hp <= 0 ||
              this.soaked.has(g) ||
              Math.hypot(g.x - b.x, g.y - b.y) > bubbleRadius + g.r
            )
              continue;
            this.soaked.add(g);
            s.damage(g, s.power * 2.2, wine);
          }
          s.sound("pop");
        }
        return b.age < 0.38;
      });
      if (!this.bubbles.length) this.soaked.clear();
    }
    if (this.slices.length) {
      this.slices = this.slices.filter((a) => {
        a.age += dt;
        a.x += a.dx * dt * 400;
        a.y += a.dy * dt * 400;
        for (const g of s.guests) {
          if (
            g.hp <= 0 ||
            this.pierced.has(g) ||
            Math.hypot(g.x - a.x, g.y - a.y) > g.r + 12
          )
            continue;
          this.pierced.add(g);
          s.damage(g, s.power * 1.65, mule);
        }
        return a.age < 0.8;
      });
      if (!this.slices.length) this.pierced.clear();
    }
    if (!active(s, infusions[2])) return;
    if (s.time >= this.nextLeaves) {
      this.nextLeaves = s.time + 10;
      this.leavesUntil = s.time + 2;
      this.nextPulse = s.time;
      s.sound("zing");
    }
    if (s.time < this.leavesUntil && s.time >= this.nextPulse) {
      this.nextPulse += 0.5;
      for (const g of s.guests)
        if (g.hp > 0 && Math.hypot(g.x - s.p.x, g.y - s.p.y) <= teaRadius + g.r)
          s.damage(g, s.power * 0.65, tea);
    }
  }
}
export function drawInfusions(
  c: CanvasRenderingContext2D,
  s: Shift,
  reduce: boolean,
) {
  const m = s.infusions;
  if (!m.bubbles.length && !m.slices.length && s.time >= m.leavesUntil) return;
  c.save();
  for (const b of m.bubbles) {
    if (b.age < 0) continue;
    const t = b.age / 0.38;
    c.globalAlpha = 1 - t;
    c.beginPath();
    c.arc(b.x, b.y, bubbleRadius * (reduce ? 1 : Math.sqrt(t)), 0, Math.PI * 2);
    c.fillStyle = "#c90e6355";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#ff91af";
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4,
        r = bubbleRadius * (0.4 + 0.2 * (i % 3)) * (reduce ? 1 : Math.sqrt(t));
      const x = Math.round(b.x + Math.cos(a) * r),
        y = Math.round(b.y + Math.sin(a) * r - (reduce ? 0 : t * 36));
      c.fillStyle = "#ff477e";
      c.fillRect(x - 4, y - 4, 8, 8);
      c.fillStyle = "#ffebac";
      c.fillRect(x - 2, y - 3, 4, 3);
    }
  }
  c.globalAlpha = 1;
  for (const a of m.slices) {
    c.save();
    c.translate(a.x, a.y);
    c.rotate(Math.atan2(a.dy, a.dx));
    c.fillStyle = "#f4a60a88";
    c.fillRect(-28, -4, 24, 8);
    if (!reduce) c.rotate(a.age * 10);
    for (const [r, color] of [
      [13, "#643619"],
      [11, "#ffab10"],
      [9, "#ffffdd"],
      [8, "#ffdc24"],
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = "#fffbd7";
    for (let i = 0; i < 4; i++) {
      c.fillRect(-9, -1, 18, 2);
      c.rotate(Math.PI / 4);
    }
    c.restore();
  }
  if (s.time < m.leavesUntil) {
    const phase = reduce ? 0 : (m.leavesUntil - s.time) * 3;
    c.translate(s.p.x, s.p.y);
    c.strokeStyle = "#8cffe4aa";
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, teaRadius, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 18; i++) {
      const a = phase + i * 2.4,
        r = teaRadius * (1 - (i % 6) * 0.125);
      c.save();
      c.translate(Math.cos(a) * r, Math.sin(a) * r);
      c.rotate(a + 1.1);
      c.fillStyle = "#12433b";
      c.fillRect(-8, -4, 16, 8);
      c.fillStyle = i % 2 ? "#73ef95" : "#cbff67";
      c.fillRect(-6, -3, 12, 6);
      c.fillRect(-9, -1, 18, 2);
      c.fillStyle = "#278555";
      c.fillRect(-8, 0, 12, 1);
      c.restore();
    }
  }
  c.restore();
}

import { unlockedGoal } from "./mastery";
import type { Guest, Point, Shift } from "./game";
import { projectile } from "./projectiles";
import { secretSource } from "./secrets";

export const sway = 20,
  bass = 21,
  slips = 22;
// Damage slots 20–23 already belong to assists, cheers and secret skills.
export const djSource = secretSource + 1;
export const djMenu = [
  [
    "横揺れEDM",
    "Sidechain",
    "左、右の順に音波で薙ぎ払う。強化で幅が広がる",
    "Sweep left then right. Upgrades widen both waves.",
  ],
  [
    "爆音ミス",
    "Bass overload",
    "客3人かボスが近づくと爆音。一般客は一瞬足止め",
    "Blast nearby crowds or bosses. Upgrades increase radius.",
  ],
  [
    "ハズレ馬券",
    "Losing tickets",
    "貫通する馬券を扇状に投げる。強化ごとに＋2枚",
    "Fan piercing tickets at the nearest guest.",
  ],
] as const;

type Wave = Point & {
  side: number;
  age: number;
  range: number;
  half: number;
  power: number;
  hit: Set<Guest>;
};
type Ticket = Point & {
  vx: number;
  vy: number;
  age: number;
  hit: Set<Guest>;
  volley: Map<Guest, number>;
  power: number;
};
const beat = 60 / 144;
export class DjSkills {
  waves: Wave[] = [];
  tickets: Ticket[] = [];
  pulse?: Point & { age: number; r: number };
  nextSway = 0;
  nextBass = 0;
  nextTickets = 0;
  rightAt = Infinity;
  danceUntil = 0;
  tossUntil = 0;
  pose(time: number, reduce: boolean) {
    if (this.pulse && this.pulse.age < 0.32)
      return this.pulse.age < 0.13 ? 10 : 11;
    if (time < this.tossUntil) return 14;
    if (time < this.danceUntil)
      return reduce
        ? 16
        : 16 + (Math.round((2 - (this.danceUntil - time) / beat) * 4 + 6) % 8);
  }
  tick(s: Shift, dt: number) {
    const { p, time, upgrades: u, guests } = s;
    if (this.pulse && (this.pulse.age += dt) > 0.46) this.pulse = undefined;
    const wave = (side: number) => {
      const level = u[sway];
      this.waves.push({
        ...p,
        side,
        age: 0,
        range: 132 + level * 28 + s.traits.groove * 12,
        half: 31 + level * 10,
        power: s.power * (0.65 + 0.65 * level),
        hit: new Set(),
      });
      s.sound("pop");
    };
    if (
      u[sway] &&
      time >= this.nextSway &&
      guests.some(
        (g) =>
          g.hp > 0 &&
          Math.abs(g.y - p.y) <= 31 + 10 * u[sway] + g.r &&
          Math.abs(g.x - p.x) <=
            132 + 28 * u[sway] + s.traits.groove * 12 + g.r,
      )
    ) {
      wave(-1);
      this.rightAt = time + beat;
      this.danceUntil = time + 2 * beat;
      s.cast(djSource + 0);
      this.nextSway = time + beat * (8 - u[sway]);
    }
    if (time >= this.rightAt) {
      wave(1);
      this.rightAt = Infinity;
    }
    for (const w of this.waves) {
      w.age += dt;
      const front = w.range * Math.min(1, w.age / 0.32);
      for (const g of guests) {
        const x = (g.x - w.x) * w.side;
        if (
          g.hp <= 0 ||
          w.hit.has(g) ||
          x < 0 ||
          x > front + g.r ||
          x < front - g.r - 16 ||
          Math.abs(g.y - w.y) > w.half + g.r
        )
          continue;
        w.hit.add(g);
        s.damage(g, w.power, djSource);
      }
    }
    if (this.waves.length) this.waves = this.waves.filter((w) => w.age < 0.32);
    if (u[bass] && time >= this.nextBass) {
      const level = u[bass],
        r =
          (92 + level * 20 + s.traits.groove * 8) *
          (unlockedGoal(s.mastery, "bass") ? 1.15 : 1);
      const near = guests.filter(
        (g) => g.hp > 0 && Math.hypot(g.x - p.x, g.y - p.y) <= r + g.r,
      );
      if (near.length >= 3 || near.some((g) => g.kind === 4)) {
        s.earned.bass++;
        if (level >= 2 && u[slips] >= 2) {
          const volley = new Map<Guest, number>();
          for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8;
            this.tickets.push({
              ...p,
              vx: 390 * Math.cos(a),
              vy: 390 * Math.sin(a),
              age: 0,
              volley,
              power: s.power * 1.4,
              hit: new Set(),
            });
          }
        }
        this.pulse = { ...p, r, age: 0 };
        s.cast(djSource + 1);
        this.nextBass = time + 6.5 - level * 0.55;
        s.sound("bass");
        for (const g of near) {
          if (g.kind !== 4) g.dazed = Math.max(g.dazed, 0.25 + 0.08 * level);
          s.damage(g, s.power * (1 + 1.1 * level), djSource + 1);
        }
      }
    }
    if (u[slips] && time >= this.nextTickets) {
      let target: Guest | undefined,
        dist = 345;
      for (const g of guests) {
        const d = Math.hypot(g.x - p.x, g.y - p.y);
        if (g.hp > 0 && d < dist) {
          dist = d;
          target = g;
        }
      }
      if (target) {
        const level = u[slips],
          angle = Math.atan2(target.y - p.y, target.x - p.x);
        const volley = new Map<Guest, number>();
        for (let i = -level; i <= level; i++) {
          const a = angle + i * 0.23;
          this.tickets.push({
            ...p,
            vx: 390 * Math.cos(a),
            vy: 390 * Math.sin(a),
            age: 0,
            volley,
            power: s.power * (0.5 + 0.35 * level),
            hit: new Set(),
          });
        }
        s.cast(djSource + 2);
        this.nextTickets = time + 3.4 - 0.32 * level;
        this.tossUntil = time + 0.24;
        s.sound("throw");
      }
    }
    for (const t of this.tickets) {
      t.age += dt;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      for (const g of guests) {
        if (
          g.hp <= 0 ||
          t.hit.has(g) ||
          Math.hypot(g.x - t.x, g.y - t.y) > g.r + 7
        )
          continue;
        t.hit.add(g);
        const hits = t.volley.get(g) ?? 0;
        if (hits >= 2) continue;
        t.volley.set(g, hits + 1);
        s.damage(g, t.power, djSource + 2);
      }
    }
    if (this.tickets.length)
      this.tickets = this.tickets.filter((t) => t.age < 0.94);
  }
}

export function drawDjSkills(
  c: CanvasRenderingContext2D,
  d: DjSkills,
  props: HTMLImageElement,
  reduce: boolean,
) {
  c.save();
  for (const w of d.waves) {
    const x = Math.round(w.x + (w.side * w.range * w.age) / 0.32);
    for (let i = -w.half; i <= w.half; i += 6) {
      const width = reduce
        ? 9
        : 8 + Math.round(8 * Math.abs(Math.sin(i * 0.19 + w.age * 17)));
      c.fillStyle = w.side < 0 ? "#1cdeed" : "#ff55c9";
      c.fillRect(x, i + w.y, -w.side * width, 4);
      c.fillStyle = "#fffacf";
      c.fillRect(x, i + w.y, -w.side * 3, 4);
    }
  }
  if (d.pulse) {
    const { x, y, r, age } = d.pulse;
    for (let ring = 0; ring < 3; ring++) {
      const t = age / 0.46 - ring * 0.14;
      if (t < 0) continue;
      c.globalAlpha = 1 - t;
      c.strokeStyle = ["#8f63ff", "#fff9b4", "#ff6cdf"][ring];
      c.lineWidth = 6 - ring;
      c.beginPath();
      c.arc(
        x,
        y,
        r * (reduce ? 1 - ring * 0.14 : Math.min(1, 0.2 + t * 2.5)),
        0,
        2 * Math.PI,
      );
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  for (const t of d.tickets) {
    c.save();
    c.translate(t.x, t.y);
    c.rotate(
      Math.atan2(t.vy, t.vx) + (reduce ? 0 : Math.sin(t.age * 14) * 0.5),
    );
    c.fillStyle = "#4bffbd99";
    c.fillRect(-24, -2, 16, 4);
    projectile(c, props, "ticket", 29);
    c.restore();
  }
  c.restore();
}

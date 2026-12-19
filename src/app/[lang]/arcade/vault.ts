import { personalLimit, sharedLimit } from "./slots";
import { cashBox, royalBox, crown } from "./itemArt";
import type { Point, Shift } from "./game";
export const royalBeats = [980, 1200, 1400, 1580, 1740, 1880, 2470];
export const rewardAt = (count: number, i: number) =>
  count > 7
    ? 980 + Math.round((i * 1490) / (count - 1))
    : count === 7
      ? royalBeats[i]
      : 420 + 180 * i;
export type Prize = { id: number; level: number };
type Chest = Point & { born: number; count: number };
export class Vault {
  drops: Chest[] = [];
  prizes: Prize[] = [];
  bonus = 0;
  magnet = 0;
  drop(p: Point, time: number, roll = Math.random()) {
    this.drops.push({
      x: p.x,
      y: p.y,
      born: time,
      count:
        roll < 0.5
          ? 3
          : roll < 0.85
            ? 4
            : roll < 0.96
              ? 5
              : roll < 0.98
                ? 7
                : roll < 0.998
                  ? 10
                  : 12,
    });
  }
  collect(s: Shift, dt: number) {
    this.magnet = Math.max(0, this.magnet - dt);
    const box = this.drops[0];
    if (!box) return false;
    const age = s.time - box.born;
    if (age < 0.45) return false;
    const dx = s.p.x - box.x,
      dy = s.p.y - box.y,
      d = Math.hypot(dx, dy);
    if (d > 32 && age < 1.6) {
      const f = Math.min(1, ((340 + age * 540) * dt) / d);
      box.x += dx * f;
      box.y += dy * f;
      return false;
    }
    this.drops.shift();
    this.prizes = [];
    // Keep outfit changes and the stagger trade-off in the player's hands.
    const jackpot = box.count === 12;
    const owned = s
      .available([])
      .filter(
        (id) =>
          s.upgrades[id] > 0 &&
          (id < 14 || id === 16 || id === 17 || id >= 20) &&
          id !== 8,
      );
    const size = jackpot ? Math.max(box.count, owned.length) : box.count;
    for (let i = 0; i < size; i++) {
      const pool = s
        .available([])
        .filter(
          (id) =>
            (id !== 8 && id < 14) ||
            id === 16 ||
            id === 17 ||
            (id >= 20 && (s.upgrades[id] || box.count >= 10)),
        );
      // Reserve the last free slot in either category for the player's choice.
      const slots = s.slots;
      const eligible = pool.filter(id => s.upgrades[id] ||
        (id >= 20 ? slots.personal < personalLimit - 1 : slots.shared < sharedLimit - 1));
      const unique = eligible.filter((id) => !this.prizes.some((p) => p.id === id));
      const options = unique.length ? unique : eligible;
      const known = options.filter((id) => s.upgrades[id]);
      const choices = known.length ? known : options;
      const guaranteed = jackpot ? owned[i] : undefined;
      if (!choices.length && guaranteed === undefined) {
        this.bonus++;
        this.prizes.push({ id: -1, level: this.bonus });
        continue;
      }
      const id =
        guaranteed ??
        choices[Math.floor(s.random() * choices.length)];
      s.upgrade(id);
      this.prizes.push({ id, level: s.upgrades[id] });
    }
    s.mode = "loot";
    return true;
  }
  resume(s: Shift) {
    if (s.mode !== "loot") return;
    s.mode = "play";
    s.hurt = Math.max(1, s.hurt);
    this.magnet = 1.2;
    s.cool = 0;
    const n = this.prizes.length * 6;
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n;
      s.shots.push({
        ...s.p,
        vx: 400 * Math.cos(a),
        vy: 400 * Math.sin(a),
        life: 0.78,
      });
    }
    s.sound("pop");
    s.fx(s.p, 180, "#ffd458", "CHEERS!", 0.65);
  }
}
export function drawChest(
  c: CanvasRenderingContext2D,
  b: Chest,
  time: number,
  reduce: boolean,
) {
  const age = time - b.born;
  c.save();
  c.translate(b.x, b.y);
  c.fillStyle = "#34132866";
  c.beginPath();
  c.ellipse(0, 4, 23, 6, 0, 0, Math.PI * 2);
  c.fill();
  if (!reduce)
    c.translate(
      0,
      -Math.max(0, 1 - age / 0.42) *
        Math.sin(Math.min(1, age / 0.42) * Math.PI) *
        44,
    );
  c.scale(1.5, 1.5);
  const block = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  const royal = b.count >= 7 && (b.count === 7 || age > 0.7);
  if (royal) {
    for (let i = 0; i < 5; i++) {
      const h = reduce ? 30 : 22 + Math.floor(16 * Math.sin(age * 14 + i));
      block(-10 + i * 5, -15 - h, 3, h, i % 2 ? "#7affff77" : "#ffe55d88");
    }
  }
  c.save();
  c.scale(2 / 3, 2 / 3);
  if (royal) crown(c, 0, -25);
  (royal ? royalBox : cashBox)(c, 0, -9);
  c.restore();
  for (let i = 0; i < 6; i++) {
    const x = ((i * 17) % 29) - 14,
      y = reduce ? -16 : 1 - ((age * 22 + i * 11) % 24);
    block(x - 1, y, 3, 1, "#ffea85");
    block(x, y - 1, 1, 3, "#fff3a2");
  }
  c.restore();
}

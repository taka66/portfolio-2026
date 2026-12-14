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
            (box.count >= 10 && id >= 20),
        );
      const unique = pool.filter((id) => !this.prizes.some((p) => p.id === id));
      const options = unique.length ? unique : pool;
      const known = options.filter((id) => s.upgrades[id] || id < 4);
      const choices = known.length && i < 2 ? known : options;
      if (!choices.length) {
        this.bonus++;
        this.prizes.push({ id: -1, level: this.bonus });
        continue;
      }
      const id =
        (jackpot ? owned[i] : undefined) ??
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
    for (const x of [-8, 0, 8]) block(x - 1, -19, 3, 5, "#ffe375");
    block(-9, -16, 19, 2, "#fff7ca");
  }
  const gold = royal ? "#89fff2" : "#ffc348",
    edge = "#27102a";
  block(-11, -12, 22, 14, edge);
  block(-9, -14, 18, 3, edge);
  block(-10, -11, 20, 12, royal ? "#5d2eac" : "#922435");
  block(-9, -13, 18, 3, gold);
  block(-9, -10, 18, 2, royal ? "#db79ff" : "#ee5c35");
  block(-10, -6, 20, 2, edge);
  for (const x of [-9, 7]) block(x, -11, 2, 12, gold);
  block(-10, 0, 20, 1, gold);
  block(-3, -8, 6, 6, gold);
  block(-1, -6, 2, 3, edge);
  for (let i = 0; i < 6; i++) {
    const x = ((i * 17) % 29) - 14,
      y = reduce ? -16 : 1 - ((age * 22 + i * 11) % 24);
    block(x - 1, y, 3, 1, "#ffea85");
    block(x, y - 1, 1, 3, "#fff3a2");
  }
  c.restore();
}

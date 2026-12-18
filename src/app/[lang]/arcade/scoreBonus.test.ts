import { expect, it } from "vitest";
import { Shift } from "./game";
import { sales, valid } from "@/lib/sales";
import { luckyTier, speedTier, amount } from "@/lib/arcadeBonus";
import { Regular } from "./regulars";

it("banks every no-hit tier, resets only the streak, and submits the same score", () => {
  const s = new Shift();
  s.time = 120;
  const ko = () => {
    s.add(0);
    s.damage(s.guests[0], 9999);
    s.guests.length = 0;
  };
  for (let i = 0; i < 1001; i++) ko();
  expect(s.bonuses.clean).toEqual([75, 150, 200, 500, 2]);
  expect(amount(s.bonuses, "clean")).toBe(221000);
  s.takeHit(1, 0.5, 0);
  for (let i = 0; i < 75; i++) ko();
  expect(amount(s.bonuses, "clean")).toBe(221100);
  expect(valid(s.result, "bar")).toBe(true);
  expect(s.revenue).toBe(1076 * 600 + 221100);
});

it("caps graze streaks at tier five and resets them after six seconds or a hit", () => {
  const s = new Shift();
  for (let i = 0; i < 6; i++) {
    s.time++;
    s.floor.dodge(s);
  }
  expect(s.revenue).toBe(165000);
  s.time += 6;
  s.floor.dodge(s);
  expect(s.floor.lastAward).toBe(5000);
  s.takeHit(1, 0.5, 0);
  s.time++;
  s.floor.dodge(s);
  expect(s.floor.lastAward).toBe(5000);
});

it.each(["striker", "leopard", "mohawk", "daisuke"] as const)(
  "rewards a passing %s shot only once and never on impact",
  (type) => {
    for (const miss of [true, false]) {
      const s = new Shift();
      s.time = 10;
      s.moving = true;
      s.add(2);
      const g = s.guests[0];
      const r = new Regular(type);
      const y = s.p.y + (miss ? 23 : 0);
      Object.assign(g, { x: s.p.x - 50, y, dazed: 2 });
      r.shots.push({
        frame: type === "mohawk" ? 12 : 15,
        x: g.x,
        y,
        age: 0,
        hit: false,
        angle: 0,
      });
      for (let i = 0; i < 60; i++) {
        s.time += 1 / 60;
        r.tick(s, g, 1 / 60);
        s.floor.resolveShot(s);
      }
      expect(s.revenue).toBe(miss ? 1000 : 0);
    }
  },
);

it("uses the regular and boss deadlines inclusively without double counting", () => {
  expect([3, 5, 10, 10.1].map((t) => speedTier(false, t))).toEqual([
    0, 1, 2, 3,
  ]);
  expect([5, 10, 20, 30, 31].map((t) => speedTier(true, t))).toEqual([
    0, 1, 2, 3, -1,
  ]);
  const s = new Shift();
  s.time = 210;
  s.add(4);
  const boss = s.guests[0];
  boss.role = 12;
  s.time += 5;
  s.damage(boss, 99999);
  s.damage(boss, 99999);
  expect(s.revenue).toBe(100600);
  expect(valid(s.result, "bar")).toBe(true);
});

it("uses separate golden guest odds, pays once or leaves without a KO", () => {
  expect([0, 0.0002, 0.0012, 0.0062].map(luckyTier)).toEqual([
    2,
    1,
    0,
    undefined,
  ]);
  for (const kill of [true, false]) {
    const s = new Shift();
    s.time = 2;
    s.cool = Infinity;
    s.random = () => 0.0001;
    s.tick(1 / 60, 0, 0);
    const guest = s.guests[0];
    expect(guest.lucky?.tier).toBe(2);
    if (kill) {
      s.damage(guest, 999);
      s.damage(guest, 999);
    }
    s.spawn = Infinity;
    s.time += 8;
    s.tick(1 / 60, 0, 0);
    expect(s.guests).not.toContain(guest);
    expect(s.kills).toBe(kill ? 1 : 0);
    expect(s.revenue).toBe(kill ? 100600 : 0);
    expect(sales(s.result)).toBe(s.revenue);
  }
});

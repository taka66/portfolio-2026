import { it, expect } from "vitest";
import { Shift } from "./game";
import { addPatrons } from "./izakaya";

it("sends ten men then a pair who toast and get stronger once", () => {
  const s = new Shift();
  s.street = true;
  for (let i = 0; i < 11; i++) addPatrons(s, 0, i);
  expect(s.guests.map((g) => g.patron)).toEqual([
    0, 1, 0, 2, 3, 0, 1, 2, 0, 3, 4, 5,
  ]);
  const [a, b] = s.guests.slice(-2);
  expect(a.toastAt).toBe(b.toastAt);
  expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(42, 10);
  const speed = a.speed;
  s.cool = s.spawn = Infinity;
  s.time = 3.2;
  for (const g of [a, b]) g.hp = g.max / 2;
  s.tick(1 / 60, 0, 0);
  s.tick(1 / 60, 0, 0);
  for (const g of [a, b]) {
    expect(g.speed).toBeCloseTo(speed * 1.15);
    expect(g.hp).toBeGreaterThan(g.max / 2);
    expect(g.toastAt).toBeUndefined();
  }
});
it("keeps the heavyweight at the counter and out of the enemy roster", () => {
  const s = new Shift();
  s.street = true;
  s.time = 35;
  s.tick(1 / 60, 0, 0);
  expect(s.guests.find((g) => g.special)?.special?.type).toBe("mohawk");
});

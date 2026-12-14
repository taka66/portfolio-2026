import { expect, it } from "vitest";
import { Shift } from "./game";
import { tables, radius } from "./tables";
import { restore, unlockAfter } from "./ledger";

it("starts legacy saves in the bar and only unlocks the next venue once", () => {
  let n = restore({ best: 500, badges: 31 }).unlocked;
  expect(n).toBe(0);
  expect(unlockAfter(n, "club")).toBe(0);
  for (const [index, v] of ["bar", "street", "club", "tour"].entries()) {
    n = unlockAfter(n, v);
    expect(n).toBe(Math.min(index + 1, 3));
    expect(unlockAfter(n, v)).toBe(n);
    expect(restore({ unlocked: n }).unlocked).toBe(n);
  }
});
it("stops the player at the rim in the bar only", () => {
  const t = tables[0];
  for (const place of ["bar", "street", "club"]) {
    const g = new Shift();
    g.time = 1;
    g.spawn = 100;
    g.street = place === "street";
    g.floor.club = place === "club";
    g.p = { x: t.x - 60, y: t.y };
    for (let i = 0; i < 33; i++) g.tick(1 / 60, 1, 0);
    if (place === "bar") expect(g.p.x).toBeCloseTo(t.x - radius - 13);
    else expect(g.p.x).toBeGreaterThan(t.x);
  }
});
it("routes a crowd around a drum even when approaching head-on", () => {
  const t = tables[0],
    g = new Shift();
  g.time = 1;
  g.spawn = 100;
  g.cool = 100;
  g.p = { x: t.x + 90, y: t.y };
  for (let i = 0; i < 5; i++) {
    g.add(0);
    Object.assign(g.guests[i], { x: t.x - 90, y: t.y, skin: 4, speed: 80 });
  }
  let min = Infinity;
  for (let i = 0; i < 160; i++) {
    g.tick(1 / 60, 0, 0);
    for (const a of g.guests)
      min = Math.min(min, Math.hypot(a.x - t.x, a.y - t.y) - a.r);
  }
  expect(min).toBeGreaterThanOrEqual(radius - 1e-6);
  expect(g.guests.some((a) => a.x > t.x + 50)).toBe(true);
});

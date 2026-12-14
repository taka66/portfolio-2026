import { it, expect } from "vitest";
import { Shift } from "./game";
import { riff, stir, muneSource } from "./mune";

function setup() {
  const s = new Shift();
  s.random = () => 0.6;
  s.street = true;
  s.add(0);
  const target = Object.assign(s.guests[0], {
    x: s.p.x + 80,
    y: s.p.y,
    hp: 2000,
    max: 2000,
    speed: 0,
  });
  return { s, target };
}
function advance(s: Shift, n: number) {
  for (let i = 0; i < n; i++) {
    s.time += 1 / 60;
    s.mune.tick(s, 1 / 60);
  }
}
it("features Mune's skills at levels three and five and keeps them exclusive", () => {
  for (const [id, level] of [
    [riff, 3],
    [stir, 5],
  ]) {
    const s = new Shift();
    s.level = level;
    s.offer();
    expect(s.choices).toContain(id);
    for (const hero of ["dj", "staff"] as const)
      expect(new Shift(0, hero).available([])).not.toContain(id);
    for (let j = 0; j < 3; j++) s.upgrade(id);
    expect(s.available([])).not.toContain(id);
  }
});
it("hits once per beat with a double finish and leaves distant guests alone", () => {
  const { s, target } = setup();
  s.upgrade(riff);
  const far = { ...target, x: s.p.x + 220 };
  s.guests.push(far);
  advance(s, 15);
  const first = 2000 - target.hp;
  expect(first).toBeGreaterThan(0);
  advance(s, 15);
  expect(2000 - target.hp).toBe(first * 2);
  advance(s, 30);
  expect(s.totals[muneSource]).toBe(2 * first + Math.round(s.power * 1.08));
  expect(far.hp).toBe(2000);
});
it("pulls regular guests and deals five ticks without displacing or stunning the boss", () => {
  const { s, target } = setup();
  s.upgrade(stir);
  const boss = { ...target, kind: 4, x: target.x + 24 },
    other = { ...target, x: target.x + 44 };
  s.guests.push(boss, other);
  advance(s, 10);
  expect(other.x).toBeLessThan(target.x + 44);
  expect(other.dazed).toBeGreaterThan(0);
  advance(s, 100);
  expect(boss.x).toBe(target.x + 24);
  expect(boss.dazed).toBe(0);
  expect(2000 - boss.hp).toBe(Math.round(0.37 * s.power) * 5);
  expect(s.mune.wind).toBeUndefined();
  expect(s.totals[muneSource + 1]).toBeGreaterThan(0);
});
it("stagger casts so each has its own animation window", () => {
  const { s } = setup();
  s.upgrade(riff);
  s.upgrade(stir);
  advance(s, 6);
  expect(s.mune.pose(s.time, false)).toBeLessThan(4);
  advance(s, 53);
  expect(s.mune.pose(s.time, false)).toBeGreaterThanOrEqual(4);
});

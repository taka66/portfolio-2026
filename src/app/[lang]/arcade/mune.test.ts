import { it, expect } from "vitest";
import { Shift } from "./game";
import { riff, stir, vintage, muneSource } from "./mune";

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
    [vintage, 7],
  ]) {
    const s = new Shift();
    s.level = level;
    s.offer();
    expect(s.choices).toContain(id);
    for (const hero of ["dj", "staff", "asa", "kawa"] as const)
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

it("drives on input, more slowly than a bike, and leaves damaging exhaust behind", () => {
  const { s, target } = setup();
  s.upgrade(vintage);
  s.time = 1;
  s.cool = s.spawn = 20;
  const x = s.p.x;
  s.tick(1 / 60, 0, 0);
  expect(s.mune.car.riding).toBe(false);
  for (let i = 0; i < 18; i++) s.tick(1 / 60, 1, 0);
  expect(s.p.x - x).toBeCloseTo(0.3 * s.hero.speed * 1.35);
  expect(s.mune.car.riding).toBe(true);
  expect(target.hp).toBeLessThan(2000);
  const puff = s.mune.car.fumes[0];
  expect(puff.x).toBeLessThan(s.p.x);
  const follower = { ...target, x: puff.x - 24, y: puff.y, hp: 2000 };
  s.guests.push(follower);
  s.tick(1 / 60, 1, 0);
  expect(follower.hp).toBeLessThan(2000);
  const hp = follower.hp;
  s.tick(1 / 60, 1, 0);
  expect(follower.hp).toBe(hp);
  expect(s.totals[muneSource + 2]).toBeGreaterThan(0);
  for (let frame = 0; frame < 240; frame++) s.tick(1 / 60, 1, 0);
  s.tick(1 / 60, 1, 0);
  expect(s.mune.car.fumes).toHaveLength(0);
  expect(s.mune.car.riding).toBe(false);
  expect(s.hp).toBe(s.maxHp);
});
it("rolls once per ride, warns, then damages the driver and nearby guests only once", () => {
  const { s, target } = setup();
  s.upgrade(vintage);
  s.time = 1;
  s.spawn = s.cool = 20;
  s.random = () => 0.05;
  s.tick(1 / 60, 1, 0);
  const far = { ...target, x: s.p.x + 220 };
  s.guests.push(far);
  s.time = s.mune.car.trouble - 0.3;
  s.tick(1 / 60, 0, 0);
  expect(s.mune.car.riding).toBe(true);
  expect(s.hp).toBe(s.maxHp);
  s.cleanChain = 6;
  s.time = s.mune.car.trouble;
  s.tick(1 / 60, 0, 0);
  expect(s.mune.car.riding).toBe(false);
  expect(s.hp).toBe(s.maxHp - 10);
  expect(s.cleanChain).toBe(0);
  expect(target.hp).toBeLessThan(2000);
  expect(far.hp).toBe(2000);
  s.tick(1 / 60, 1, 0);
  expect(s.hp).toBe(s.maxHp - 10);
});

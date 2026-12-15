import { it, expect } from "vitest";
import { Shift, asaSource } from "./game";
import { vinyl, serve, smash, electric, curry, biryani } from "./asa";
import { spotlightSource } from "./spotlight";

function setup() {
  const g = new Shift(0, "asa");
  g.time = 1;
  const guests = [
    [50, 0],
    [180, 0],
    [0, 110],
  ].map(([x, y]) => {
    g.add(0);
    return Object.assign(g.guests.at(-1)!, {
      x: g.p.x + x,
      y: g.p.y + y,
      hp: 5000,
      max: 5000,
    });
  });
  function tick(...times: number[]) {
    for (const t of times) {
      g.time = t;
      g.asa.tick(g, asaSource);
    }
  }
  return { g, guests, tick };
}
it("reserves Asa's moves for Asa", () => {
  const { g } = setup();
  for (const id of [vinyl, serve, smash, electric, curry, biryani]) {
    expect(g.available([])).toContain(id);
    for (const other of ["manager", "staff", "dj", "kawa"] as const)
      expect(new Shift(0, other).available([])).not.toContain(id);
  }
});
it("slows nearby guests until the record stops, with boss resistance", () => {
  const { g, tick } = setup();
  g.upgrades[vinyl] = 1;
  tick(1);
  expect(g.asa.slow(g, 120, false)).toBe(0.42);
  expect(g.asa.slow(g, 120, true)).toBe(0.78);
  expect(g.asa.slow(g, 130, false)).toBe(1);
  tick(4.7);
  expect(g.asa.slow(g, 50, false)).toBe(1);
});
it("bounces a serve between two different guests", () => {
  const { g, tick, guests } = setup();
  g.upgrades[serve] = 1;
  tick(1, 1.25, 1.41, 1.6);
  expect(guests.filter((a) => a.hp < 5000)).toHaveLength(2);
});
it("smashes through a line with a bonus inside the grooves", () => {
  const {
    g,
    tick,
    guests: [a, b, c],
  } = setup();
  g.random = () => 0.5; // Compare the groove bonus without random critical hits.
  g.upgrades[smash] = 1;
  g.asa.spinEnd = 4;
  tick(1, 1.37);
  expect(a.hp).toBeLessThan(b.hp);
  expect(b.hp).toBeLessThan(5000);
  expect(c.hp).toBe(5000);
});
it("plays eight electric notes", () => {
  const { g, tick } = setup();
  g.upgrades[electric] = 1;
  for (let i = 0; i < 11; i++) tick(1 + i * 0.105);
  expect(g.asa.beat).toBe(8);
  expect(g.totals[asaSource + 3]).toBeGreaterThan(0);
});
it("fogs up, plays ten duet beats with Kawa and clears the lenses", () => {
  const { g } = setup();
  g.upgrades[vinyl] = g.upgrades[electric] = 2;
  g.spotlight.tick(g);
  expect(g.asa.pose(g, false)).toBe(6);
  for (let i = 0; i < 10; i++) {
    g.time = 2 + i * 0.5;
    g.spotlight.tick(g);
    expect(g.asa.duetEnd).toBeGreaterThan(g.time);
    expect(g.spotlight.superMove.beat).toBe(i);
  }
  expect(g.totals[spotlightSource]).toBeGreaterThan(0);
  g.time = 7.2;
  g.spotlight.tick(g);
  expect(g.spotlight.active).toBe(false);
});

it("offers curry and biryani on consecutive levels", () => {
  const { g } = setup();
  for (const [level, id] of [
    [6, curry],
    [7, biryani],
  ]) {
    g.level = level;
    g.offer();
    expect(g.choices).toContain(id);
    g.pick(id);
    expect(g.upgrades[id]).toBe(1);
  }
});
it("lights nearby guests without hurting Asa, then lets the fire die out", () => {
  const { g, guests } = setup();
  g.upgrades[curry] = 1;
  g.cool = g.spawn = 20;
  for (const a of guests) a.speed = 0;
  const step = () => g.tick(1 / 60, 0, 0);
  step();
  expect(guests[0].burn).toBeDefined();
  expect(guests[1].burn).toBeUndefined();
  expect(g.hp).toBe(g.maxHp);
  const initial = g.totals[asaSource + 4];
  expect(initial).toBeGreaterThan(0);
  guests[0].x += 150;
  guests[1].x -= 120;
  for (let i = 0; i < 40; i++) step();
  expect(guests[1].burn).toBeDefined();
  expect(g.totals[asaSource + 4]).toBeGreaterThan(initial);
  for (let i = 0; i < 290; i++) step();
  expect(guests.every((a) => !a.burn)).toBe(true);
  expect(g.hp).toBe(g.maxHp);
});
it("serves only ordinary guests and credits friendly attacks to biryani without free KOs", () => {
  const { g, guests, tick } = setup();
  g.upgrades[biryani] = 3;
  guests[0].vip = true;
  guests[1].role = 1;
  guests[2].kind = 4;
  tick(1);
  expect(g.traits.buddies).toHaveLength(0);
  for (let i = 0; i < 4; i++) {
    g.add(0);
    Object.assign(g.guests.at(-1)!, { x: g.p.x + 40 + i, y: g.p.y, hp: 500 });
  }
  tick(1.1);
  expect(g.traits.buddies).toHaveLength(3);
  expect(g.guests.filter((a) => a.hp > 0)).toHaveLength(4);
  expect(g.kills).toBe(0);
  expect(g.xp).toBe(0);
  g.time = 1.6;
  g.traits.tick(g, 1 / 60);
  expect(g.totals[asaSource + 5]).toBeGreaterThan(0);
  g.time = 8.2;
  g.traits.tick(g, 1 / 60);
  expect(g.traits.buddies).toHaveLength(0);
});

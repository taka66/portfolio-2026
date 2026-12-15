import { expect, it } from "vitest";
import { Shift, caps, isPersonal, startingSkill } from "./game";
import { heroes, type Hero } from "@/lib/sales";

function setup(hero: Hero) {
  const g = new Shift(0, hero);
  g.time = 2;
  g.random = () => 0.6;
  g.spawn = Infinity;
  g.street = true;
  return g;
}
function guest(g: Shift, dx: number, dy = 0) {
  g.add(0);
  return Object.assign(g.guests.at(-1)!, {
    x: g.p.x + dx,
    y: g.p.y + dy,
    speed: 0,
    hp: 1000,
    max: 1000,
    r: 10,
  });
}
function run(g: Shift, n: number, x = 0) {
  for (let i = 0; i < n; i++) g.tick(1 / 60, x, 0);
}
it.each(heroes)(
  "starts %s with one skill and keeps a personal card through redraws",
  (hero) => {
    const g = setup(hero);
    g.equipStarter();
    expect(g.upgrades.filter(Boolean)).toEqual([1]);
    expect(g.upgrades[startingSkill[hero]]).toBe(1);
    for (let level = 2; level <= 24; level++) {
      g.level = level;
      g.offer();
      const first = g.choices;
      expect(first.some(isPersonal)).toBe(true);
      expect(new Set(first).size).toBe(3);
      g.redraws = 1;
      g.redraw();
      expect(g.choices.some(isPersonal)).toBe(true);
      expect(g.choices.some((id) => first.includes(id))).toBe(false);
      g.pick(g.choices[0]);
      g.upgrades.fill(0);
    }
    for (const id of g.available([]).filter(isPersonal))
      g.upgrades[id] = caps[id];
    g.offer();
    expect(g.choices).toHaveLength(3);
    expect(g.choices.some(isPersonal)).toBe(false);
  },
);
it.each(heroes)(
  "allows a double upgrade for %s without exceeding its cap",
  (hero) => {
    const g = setup(hero);
    g.equipStarter();
    g.level = 11;
    g.random = () => 0;
    g.offer();
    const id = g.rareChoice!;
    expect(isPersonal(id)).toBe(true);
    const level = g.upgrades[id];
    g.pick(id);
    expect(g.upgrades[id]).toBe(level + 2);
    while (g.upgrades[id] + 2 <= caps[id]) {
      g.offer();
      expect(g.rareChoice).toBe(id);
      const before = g.upgrades[id];
      g.pick(id);
      expect(g.upgrades[id]).toBe(before + 2);
    }
    g.offer();
    expect(g.rareChoice).not.toBe(id);
  },
);
it("counts moving volleys for Mune, not individual projectiles", () => {
  const g = setup("manager");
  guest(g, 160);
  g.upgrades[0] = 2;
  for (let i = 1; i <= 9; i++) {
    g.cool = 0;
    g.shots = [];
    run(g, 1, 1);
    expect(g.shots).toHaveLength(3);
    expect(g.shots.every((b) => b.basic === (i % 3 ? "bottle" : "smash"))).toBe(
      true,
    );
  }
  expect(g.traits.until).toBeGreaterThan(g.time);
});
it("focuses Megu's mugs on the weakest toast guest", () => {
  const g = setup("staff");
  const near = guest(g, 60);
  const weak = guest(g, 0, 90);
  weak.hp = 100;
  run(g, 17);
  expect(weak.hp).toBe(100 - Math.round(g.power * 1.5));
  expect(near.hp).toBe(1000);
});
it("sends a stationary note through two guests only", () => {
  const g = setup("kawa");
  const a = guest(g, 55),
    b = guest(g, 110),
    c = guest(g, 160);
  run(g, 29);
  expect(a.hp).toBe(1000 - g.power);
  expect(b.hp).toBe(1000 - Math.round(g.power * 0.65));
  expect(c.hp).toBe(1000);
  g.cool = 0;
  run(g, 1, 1);
  expect(g.shots[0].basic).toBe("corn");
});
it("bounces Suzu only inside Asa's slow field and doubles fog", () => {
  for (const slowed of [false, true]) {
    const g = setup("asa");
    if (slowed) g.equipStarter();
    guest(g, 65);
    const next = guest(g, 65, 75);
    run(g, 13);
    expect(g.spotlight.charge).toBe(slowed ? 6 : 3);
    expect(next.hp < 1000).toBe(slowed);
  }
});
it("widens Tai's record hit with groove", () => {
  for (const groove of [0, 4]) {
    const g = setup("dj");
    g.traits.groove = groove;
    guest(g, 65);
    const next = guest(g, 65, 52);
    run(g, 13);
    expect(next.hp < 1000).toBe(groove === 4);
  }
});

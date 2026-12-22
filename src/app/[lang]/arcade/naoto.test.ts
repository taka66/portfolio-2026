import { it, expect } from "vitest";
import { available } from "./onboarding";
import { balance, recruit, restore, mergePurchases } from "./ledger";
import { bottleCode, unpackBottle } from "./bottle";
import { Shift, canEquip, menu, naotoSource } from "./game";
import {
  naotoMenu,
  rushNaoto,
  slamNaoto,
  chug,
  beer,
  cheersMura,
  shoutName,
  fightMura,
} from "./naoto";
import { superRecipe } from "./ultimate";

it.each([false, true])(
  "charges 5000 once and keeps previous entitlements (legacy=%s)",
  (legacy) => {
    const cleared = restore({
      unlocked: 1,
      tips: 4999,
      recruited: legacy ? undefined : [],
    });
    expect(available("naoto", cleared)).toBe(false);
    expect(recruit(cleared, "naoto")).toBe(cleared);
    const full = { ...cleared, tips: 5000 };
    const bought = recruit(full, "naoto");
    const saved = unpackBottle(bottleCode(bought));
    expect(available("naoto", saved)).toBe(true);
    expect(available("chi", saved)).toBe(legacy);
    expect(balance(saved)).toBe(0);
    expect(recruit(saved, "naoto")).toBe(saved);
    expect({ ...full, ...mergePurchases(saved, full) }).toEqual(saved);
  },
);
function setup(id: number, roll = 0.8) {
  const s = new Shift(0, "naoto");
  s.time = 1;
  s.random = () => roll;
  s.add(0, 0);
  s.hp = 50;
  const target = Object.assign(s.guests[0], {
    x: s.p.x + 32,
    y: s.p.y,
    hp: 10000,
    max: 10000,
    speed: 0,
  });
  s.upgrades.fill(0);
  s.upgrades[id] = 1;
  return { s, target };
}
it.each(naotoMenu.map((row, i) => [row[0], i + rushNaoto] as const))(
  "runs %s with its own source",
  (_, id) => {
    const { s, target } = setup(id);
    expect(menu[id][0]).toBe(_);
    expect(canEquip("naoto", id)).toBe(true);
    expect(canEquip("chi", id)).toBe(false);
    const x = s.p.x;
    for (let j = 0; j < 120; j++) {
      s.naoto.tick(s, naotoSource);
      const v = s.naoto.step(s, 1 / 60);
      s.p.x += v?.x ?? 0;
      s.time += 1 / 60;
    }
    if (id === beer || id === cheersMura) expect(s.hp).toBeGreaterThan(50);
    if (id === cheersMura) expect(s.spotlight.charge).toBeGreaterThan(0);
    else {
      expect(target.hp).toBeLessThan(10000);
      expect(s.totals[naotoSource + id - rushNaoto]).toBeGreaterThan(0);
    }
    if (id === rushNaoto || id === fightMura) expect(s.p.x).toBeGreaterThan(x);
    if (id === shoutName) expect(s.naoto.boostUntil).toBeGreaterThan(s.time);
    expect(s.naoto.action).toBeUndefined();
  },
);
it("sleeps after some beers and recovers", () => {
  const { s } = setup(chug, 0.1);
  s.naoto.tick(s, naotoSource);
  s.time += 0.7;
  s.naoto.tick(s, naotoSource);
  expect(s.naoto.sleeping).toBe(true);
  expect(s.hp).toBeGreaterThan(50);
  expect(s.hurt).toBeGreaterThan(1);
});
it("uses the Naoto recipe and damages enemies during SUPER", () => {
  const { s, target } = setup(rushNaoto);
  expect(superRecipe(s).partner).toBe(slamNaoto);
  s.upgrades[rushNaoto] = s.upgrades[slamNaoto] = 2;
  s.spotlight.tick(s);
  expect(s.spotlight.active).toBe(true);
  for (let i = 0; i < 300; i++) {
    s.time += 1 / 60;
    s.spotlight.tick(s);
  }
  expect(target.hp).toBeLessThan(10000);
});

it("selects a build in play and restores the new recipe bit", () => {
  const { s } = setup(rushNaoto);
  s.equipStarter();
  s.level = 4;
  s.xp = s.need;
  s.tick(1 / 60, 0, 0);
  expect(s.choices).toEqual([slamNaoto, beer, rushNaoto + 4]);
  s.pick(beer);
  expect(s.naoto.path?.key).toBe("pint");
  s.upgrades[rushNaoto] = s.upgrades[slamNaoto] = 2;
  expect(s.discoveries).toBe(2 ** 30);
  expect(restore({ book: s.discoveries }).book).toBe(s.discoveries);
});

it("charges through a guest in the main game loop", () => {
  const { s, target } = setup(rushNaoto);
  const start = s.p.x;
  s.spawn = Infinity;
  for (let i = 0; i < 45; i++) s.tick(1 / 60, 0, 0);
  expect(s.p.x).toBeGreaterThan(start + 40);
  expect(target.hp).toBeLessThan(10000);
  expect(s.totals[naotoSource]).toBeGreaterThan(0);
});

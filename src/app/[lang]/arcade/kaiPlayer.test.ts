import { driver, putter, golfMenu, golfDelay } from "./kaiGolf";
import { armor, homer, toastMura } from "./kaiPlays";
import { expect, it } from "vitest";
import { Shift, kaiSource, menu, caps } from "./game";
import { restore, kaiUnlocked, unlockAfter } from "./ledger";
import {
  kaiPaths,
  squidThrow,
  squidSweep,
  dollCase,
  strongPour,
} from "./kaiPlayer";
import { heroes } from "@/lib/sales";
import { superRecipe } from "./ultimate";

function make() {
  const s = new Shift(0, "kai");
  s.spawn = Infinity;
  s.time = 1;
  s.equipStarter();
  s.random = () => 0.8;
  return s;
}
function guest(s: Shift, x: number, kind = 0) {
  s.add(kind, 0);
  return Object.assign(s.guests.at(-1)!, {
    x: s.p.x + x,
    y: s.p.y,
    speed: 0,
    hp: 5000,
    max: 5000,
    r: 10,
  });
}
it("unlocks Kai on the izakaya clear and restores past wins", () => {
  const street = unlockAfter(0, "bar");
  expect(kaiUnlocked(restore({ unlocked: street, clears: 4 }))).toBe(false);
  expect(kaiUnlocked(restore({ unlocked: unlockAfter(street, "river") }))).toBe(
    false,
  );
  expect(
    kaiUnlocked(restore({ unlocked: unlockAfter(street, "street") })),
  ).toBe(true);
  expect(kaiUnlocked(restore({ unlocked: 3 }))).toBe(true);
});
it("keeps player skills separate from bosses and other heroes", () => {
  const s = make();
  expect(s.recipeBook).toContain(superRecipe(s));
  for (const id of heroes.filter((h) => h !== "kai"))
    expect(new Shift(0, id).available([]).every((n) => n < squidThrow || n > dollCase)).toBe(
      true,
    );
  s.street = true;
  s.time = 559.99;
  s.boss = 4;
  s.tick(1 / 60, 0, 0);
  expect(s.kai).toBeDefined();
  expect(s.kaiPlayer).not.toBe(s.kai);
  expect(s.isKai).toBe(true);
});
it("pierces two distinct guests once each at level one", () => {
  const s = make(),
    a = guest(s, 50),
    b = guest(s, 100),
    c = guest(s, 150);
  for (let i = 0; i < 26; i++) s.tick(1 / 60, 0, 0);
  expect([a.hp, b.hp, c.hp]).toEqual([4984, 4984, 5000]);
});
it("sweeps regulars and only damages bosses without locking them", () => {
  const s = make(),
    a = guest(s, 62),
    b = guest(s, 50, 4);
  s.upgrade(squidSweep);
  s.kaiPlayer.tick(s, kaiSource);
  expect(a.dazed).toBeGreaterThan(0);
  expect(b.dazed).toBeLessThanOrEqual(0);
  expect(b.hp).toBeLessThan(5000);
});
it("heals the host for landing a drink on a group", () => {
  const s = make();
  s.hp = 50;
  s.kaiPlayer.path = kaiPaths[1];
  s.upgrade(strongPour);
  const guests = [90, 100, 110].map((x) => guest(s, x));
  s.kaiPlayer.tick(s, kaiSource);
  s.time += 0.4;
  s.kaiPlayer.tick(s, kaiSource);
  expect(s.hp).toBe(54);
  expect(guests.every((a) => a.dazed > 0)).toBe(true);
});
it("unlocks the ten-doll super and cycles all five twice", () => {
  const s = make();
  guest(s, 110);
  s.upgrade(squidThrow);
  s.upgrade(dollCase);
  s.upgrade(dollCase);
  const move = s.spotlight.superMove;
  expect(move.ready(s)).toBe(true);
  move.begin(s);
  for (let i = 0; i < 10; i++) {
    s.time = 2 + i * 0.5;
    move.tick(s, 22);
  }
  expect(s.kaiPlayer.leaps.map((a) => a.frame)).toEqual([
    14, 15, 16, 17, 18, 14, 15, 16, 17, 18,
  ]);
});

it.each([armor, homer, toastMura])("offers Kai's new skill %i only to Kai", id => {
  for (const hero of heroes)
    expect(new Shift(0, hero).available([]).includes(id)).toBe(hero === "kai");
  const s = make();
  s.level = 7 + id - armor;
  s.kaiPlayer.path = kaiPaths[0];
  s.offer();
  expect(s.choices).toContain(id);
});

it("protects Kai through the transformation and hits once on the punch", () => {
  const s = make(), front = guest(s, 80), back = guest(s, -65, 4), far = guest(s, 210);
  s.upgrades[armor] = 1;
  s.kaiPlayer.tick(s, kaiSource);
  expect(s.hurt).toBeGreaterThan(0.55);
  expect(front.hp).toBe(5000);
  for (const t of [1.56, 1.75, 2]) {
    s.time = t;
    s.kaiPlayer.tick(s, kaiSource);
  }
  expect(front.dazed).toBeGreaterThan(0);
  expect(back.hp).toBeLessThan(5000);
  expect(back.dazed).toBe(0);
  expect(far.hp).toBe(5000);
  expect(s.report.bySkill.get(s.playSource)).toMatchObject({uses: 1, hits: 2});
  expect(s.kaiPlays.action).toBeUndefined();
});

it("sweeps the bat and the ball through each guest once even on long frames", () => {
  const s = make(), close = guest(s, -28), near = guest(s, -105), far = guest(s, -240);
  const off = guest(s, -180);
  off.y += 75;
  s.upgrades[homer] = 2;
  for (const t of [1, 1.41, 1.42, 1.86, 2.3]) {
    s.time = t;
    s.kaiPlayer.tick(s, kaiSource);
  }
  expect([close, near, far].every(g => g.hp < 5000)).toBe(true);
  expect(off.hp).toBe(5000);
  expect(s.report.bySkill.get(s.playSource + 1)).toMatchObject({uses: 1, hits: 3});
  expect(s.kaiPlays.drive).toBeUndefined();
});

it("heals once on clinking glasses and expires the boost after six seconds", () => {
  const s = make(), power = s.power;
  guest(s, 100);
  s.upgrades[toastMura] = 1;
  s.hp = 50;
  s.kaiPlayer.tick(s, kaiSource);
  expect(s.hp).toBe(50);
  for (const t of [1.47, 2, 3]) {
    s.time = t;
    s.kaiPlayer.tick(s, kaiSource);
  }
  expect(s.hp).toBe(58);
  expect(s.power).toBeCloseTo(power * 1.25);
  s.time = 7.48;
  expect(s.power).toBe(power);
});

it.each([driver, putter])("offers golf skill %i only to Kai and shortens its cooldown", id => {
  for (const hero of heroes)
    expect(new Shift(0, hero).available([]).includes(id)).toBe(hero === "kai");
  const s = make();
  s.level = 10 + id - driver;
  s.kaiPlayer.path = kaiPaths[0];
  s.offer();
  expect(s.choices).toContain(id);
  expect(menu[id]).toEqual(golfMenu[id - driver]);
  expect(caps[id]).toBe(5);
  expect(golfDelay(id, 5)).toBeLessThan(golfDelay(id, 1));
});

it("lofts the driver over the front guest and hits only at the landing spot", () => {
  const s = make(), near = guest(s, 42), far = guest(s, 280), side = guest(s, 250);
  side.y += 65;
  s.upgrades[driver] = 1;
  for (const t of [1, 1.5, 2.1]) {
    s.time = t;
    s.kaiPlayer.tick(s, kaiSource);
    expect(far.hp).toBe(5000);
  }
  expect(s.golf.ball?.to.x).toBe(far.x);
  for (const t of [2.17, 2.4, 3]) {
    s.time = t;
    s.kaiPlayer.tick(s, kaiSource);
  }
  expect(near.hp).toBe(5000);
  expect(far.hp).toBeLessThan(5000);
  expect(side.hp).toBeLessThan(5000);
  expect(s.golf.ball).toBeUndefined();
  expect(s.report.bySkill.get(s.golfSource)).toMatchObject({uses: 1, hits: 2});
});

it("sweeps a putt through several guests once, sparing bosses from stun", () => {
  const s = make(), near = guest(s, -35), boss = guest(s, -120, 4), far = guest(s, -225);
  const off = guest(s, -100);
  off.y += 60;
  s.upgrades[putter] = 2;
  for (const t of [1, 1.4, 1.41, 2.5]) {
    s.time = t;
    s.kaiPlayer.tick(s, kaiSource);
  }
  expect(near.dazed).toBeGreaterThan(1);
  expect(far.dazed).toBeGreaterThan(1);
  expect(boss.hp).toBeLessThan(5000);
  expect(boss.dazed).toBe(0);
  expect(off.hp).toBe(5000);
  expect(s.report.bySkill.get(s.golfSource + 1)).toMatchObject({uses: 1, hits: 3});
  expect(s.golf.ball).toBeUndefined();
});

it("waits for Kai's other poses and the previous shot before switching clubs", () => {
  const s = make();
  guest(s, 90);
  s.upgrades[homer] = s.upgrades[driver] = s.upgrades[putter] = 1;
  for (const t of [1, 1.45, 1.9, 2, 2.5, 3.3, 3.4, 3.9]) {
    s.time = t;
    s.kaiPlayer.tick(s, kaiSource);
    expect(s.kaiPlays.action && s.golf.swing).toBeFalsy();
  }
  expect(s.report.bySkill.get(s.golfSource)?.uses).toBe(1);
  expect(s.report.bySkill.get(s.golfSource + 1)?.uses).toBe(1);
});

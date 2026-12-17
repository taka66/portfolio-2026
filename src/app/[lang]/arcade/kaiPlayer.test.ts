import { expect, it } from "vitest";
import { Shift, kaiSource } from "./game";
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

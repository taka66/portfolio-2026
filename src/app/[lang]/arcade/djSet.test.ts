import { djUnlocked, restore, unlockAfter } from "./ledger";
import { expect, it } from "vitest";
import { Shift } from "./game";
import { danceFrame } from "./djSet";

it("cycles the playable DJ dance poses", () => {
  expect(Array.from({ length: 9 }, (_, i) => danceFrame(i / 2, false))).toEqual(
    [16, 17, 18, 19, 20, 21, 22, 23, 16],
  );
});
it("unlocks DJ with tour and recognises existing club clears", () => {
  expect(djUnlocked(restore(null))).toBe(false);
  expect(djUnlocked(restore({ unlocked: 2 }))).toBe(false);
  expect(djUnlocked(restore({ unlocked: unlockAfter(2, "club") }))).toBe(true);
  expect(djUnlocked(restore({ unlocked: 3 }))).toBe(true);
});
it("only DJ sends a piercing cap every fourth volley and catches it after moving", () => {
  for (const id of ["manager", "dj"] as const) {
    const s = new Shift(0, id);
    s.time = 2;
    s.spawn = Infinity;
    s.random = () => 0.6;
    s.street = true;
    s.add(0);
    s.add(0);
    for (const [i, g] of s.guests.entries())
      Object.assign(g, {
        x: s.p.x + 90 + 60 * i,
        y: s.p.y,
        hp: 10000,
        max: 10000,
        speed: 0,
      });
    s.volleys = 2;
    s.tick(1 / 60, 0, 0);
    expect(s.cap).toBeUndefined();
    s.cool = 0;
    s.tick(1 / 60, 0, 0);
    if (id === "manager") {
      expect(s.cap).toBeUndefined();
      continue;
    }
    expect(s.cap).toBeDefined();
    s.cool = 10;
    for (let i = 0; i < 22; i++) s.tick(1 / 60, -1, 0, true);
    expect(s.cap?.struck.size).toBe(2);
    for (let i = 0; i < 23; i++) s.tick(1 / 60, 0, 0, true);
    expect(s.cap?.struck.size).toBe(2);
    expect(s.cap!.x).toBeLessThan(s.cap!.start.x);
    for (let i = 0; i < 6; i++) s.tick(1 / 60, 0, 0, true);
    expect(s.cap).toBeUndefined();
  }
});

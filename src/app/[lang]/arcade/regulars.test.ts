import { it, expect } from "vitest";
import { Shift } from "./game";
import { Regular } from "./regulars";
import { restore } from "./ledger";

function encounter(type: "hoodie" | "mohawk", alternate = false) {
  const s = new Shift();
  s.street = true;
  s.time = 2;
  s.spawn = s.cool = Infinity;
  s.add(2, 0);
  const g = s.guests[0];
  const r = new Regular(type, alternate);
  Object.assign(g, {
    special: r,
    x: s.p.x - 180,
    y: s.p.y,
    skin: type === "hoodie" ? 18 : 19,
    speed: 0,
    hp: 10000,
    max: 10000,
  });
  const run = (n: number) => {
    for (let i = 0; i < n; i++) s.tick(1 / 60, 0, 0, true);
  };
  return { s, g, r, run };
}
it("locks the charge direction during the warning and skids after it", () => {
  const { s, g, r, run } = encounter("hoodie");
  run(46);
  expect(r.action).toBe("brace");
  s.p.y += 100;
  run(77);
  expect(r.action).toBe("brake");
  expect(g.x).toBeGreaterThan(s.p.x);
  expect(s.hp).toBe(s.maxHp);
});
it("drinks and sleeps cross-legged without contact damage", () => {
  const { s, g, r, run } = encounter("hoodie", true);
  s.random = () => 0.1;
  run(112);
  expect(r.action).toBe("sleep");
  Object.assign(g, s.p);
  run(60);
  expect(r.frame(0, false)).toBe(11);
  expect(s.hp).toBe(s.maxHp);
  run(180);
  expect(r.action).toBe("walk");
});
it.each([0, 110])(
  "hits only the marked landing zone, sidestep %i",
  (offset) => {
    const { s, r, run } = encounter("hoodie", true);
    s.random = () => 0.8;
    run(112);
    expect(r.action).toBe("rage");
    s.p.y += offset;
    run(76);
    expect(r.action).toBe("land");
    expect(s.hp).toBe(s.maxHp - (offset ? 0 : 18));
  },
);
it("throws a single returning crest and restores the walk sprite on catch", () => {
  const { s, r, run } = encounter("mohawk");
  run(90);
  expect(r.frame(0, false)).toBe(6);
  expect(r.shots).toHaveLength(1);
  run(70);
  expect(r.frame(0, false)).toBe(7);
  run(24);
  expect(r.shots).toHaveLength(0);
  expect(r.action).toBe("walk");
  expect(s.hp).toBe(s.maxHp - 13);
});
it("fires three diverging notes once after the strum", () => {
  const { s, r, run } = encounter("mohawk", true);
  run(94);
  expect(r.shots.map((b) => b.frame)).toEqual([13, 14, 15]);
  expect(r.shots[0].y).toBeLessThan(r.shots[2].y);
  run(65);
  expect(s.hp).toBe(s.maxHp - 9);
});
it("retains both new guest book slots and limits concurrent special guests", () => {
  const s = new Shift();
  s.time = 35;
  s.spawn = 0;
  s.tick(1 / 60, 0, 0);
  const first = s.guests.find((g) => g.special)!;
  expect(first.special?.type).toBe("hoodie");
  s.random = () => 0.5;
  s.time = 60;
  s.tick(1 / 60, 0, 0);
  expect(s.night.waveRemaining).toBeGreaterThan(0);
  s.time = 62;
  s.spawn = 0;
  s.tick(1 / 60, 0, 0);
  expect(s.guests.some((g) => g.special?.type === "mohawk")).toBe(false);
  s.time = 64;
  s.spawn = 0;
  s.tick(1 / 60, 0, 0);
  expect(s.guests.filter((g) => g.special)).toHaveLength(1);
  s.damage(first, 1e6);
  s.spawn = 0;
  s.tick(1 / 60, 0, 0);
  const second = s.guests.find((g) => g.special)!;
  expect(second.special?.type).toBe("mohawk");
  s.damage(second, 1e6);
  const record = restore({ seen: s.spotlight.seen, guestKOs: s.guestKOs });
  expect(record.seen).toBe(3 << 12);
  expect(record.guestKOs.slice(-2)).toEqual([1, 1]);
});

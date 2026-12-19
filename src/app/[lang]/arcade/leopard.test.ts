import { expect, it } from "vitest";
import { Shift } from "./game";
import { extraSkins, profiles } from "./guests";

function visit(hero: "manager" | "staff") {
  const s = new Shift(0, hero);
  s.time = 60;
  s.night.nextWave = Infinity;
  s.cool = s.encore.nextSpecial = Infinity;
  Object.assign(s, {
    regularIndex: [...extraSkins.values()].indexOf("leopard"),
    spawn: 0,
  });
  const run = (frames: number) => {
    for (let i = 0; i < frames; i++) s.tick(1 / 60, 0, 0, true);
  };
  run(1);
  s.spawn = Infinity;
  return { s, run };
}

it.each([
  ["manager", "Megu"],
  ["staff", "Mune"],
] as const)("visits the other bartender when playing as %s", (hero, host) => {
  const { s, run } = visit(hero);
  const v = s.visit!;
  expect(v.frame(true)).toBe(0);
  run(120);
  expect(v.host).toBe(host);
  expect(v.frame(true)).toBe(4);
  for (let i = 1; i <= 3; i++) {
    run(i === 1 ? (hero === "staff" ? 79 : 51) : 63);
    expect(v.line(false)).toBe(i + "杯目");
    expect(s.guests).not.toContain(v.guest);
  }
  run(66);
  expect(s.visit).toBeUndefined();
  expect(s.guests).toContain(v.guest);
  expect(profiles[v.guest.role!].skin).toBe(23);
  s.time += 1.6;
  s.damage(v.guest, 9999);
  expect(s.bonuses.regular).toEqual([1, 0, 0, 0]);
});

it("throws a dodgeable straight crutch and resumes walking while it flies", () => {
  const { s, run } = visit("manager");
  const g = s.visit!.guest;
  run(370);
  const r = g.special!;
  Object.assign(g, { x: 300, y: 240 });
  Object.assign(s.p, { x: 490, y: 240 });
  r.age = 3.5;
  run(1);
  expect(r.action).toBe("windup");
  s.p.y += 90;
  run(63);
  expect(r.action).toBe("walk");
  expect(r.shots[0]).toMatchObject({ frame: 15, angle: 0 });
  run(132);
  expect(r.shots).toHaveLength(0);
  expect(s.hp).toBe(s.maxHp);
});

it("ends an unfinished visit on leaving the bar", () => {
  const { s, run } = visit("staff");
  s.street = true;
  run(1);
  expect(s.visit).toBeUndefined();
});

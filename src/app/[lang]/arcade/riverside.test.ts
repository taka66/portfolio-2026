import { expect, it } from "vitest";
import { Shift, fireSource } from "./game";
import { Riverside } from "./riverside";

function outdoors() {
  const s = new Shift();
  s.river = new Riverside();
  expect(s.hasTables).toBe(false);
  return s;
}
it("warns before ignition and burns enemies and player on the same interval", () => {
  const s = outdoors();
  s.add(0);
  const g = Object.assign(s.guests[0], { x: 226, y: 214, hp: 100 });
  Object.assign(s.p, { x: 226, y: 214 });
  const tick = (t: number) => {
    s.time = t;
    s.river!.tick(s, 0.01, fireSource);
  };
  tick(296);
  expect(s.night.banner[1]).toContain("Campfires");
  expect(g.hp).toBe(100);
  tick(300);
  tick(300.1);
  expect(s.hp).toBe(s.maxHp - 6);
  expect(g.hp).toBe(76);
  expect(s.totals[fireSource]).toBe(24);
  s.p.x += 55;
  s.hurt = 0;
  tick(301);
  expect(s.hp).toBe(s.maxHp - 6);
  expect(g.hp).toBe(52);
});
it("uses the river current and limits visits to the bath and barbecue", () => {
  const s = outdoors();
  const base = s.power;
  Object.assign(s.p, { x: 500, y: 510 });
  s.tick(0.02, 0, 0);
  expect(s.p.x).toBeGreaterThan(500);
  Object.assign(s.p, { x: 799, y: 31 });
  s.hp -= 40;
  s.tick(0.02, 0, 0);
  s.tick(0.02, 0, 0);
  expect(s.hp).toBe(s.maxHp - 15);
  s.p.x = 568;
  s.tick(0.02, 0, 0);
  expect(s.power).toBeCloseTo(base * 1.2);
  s.time = 11;
  s.tick(0.02, 0, 0);
  expect(s.power).toBe(base);
});

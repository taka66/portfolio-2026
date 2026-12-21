import { expect, it } from "vitest";
import { Shift, canEquip, caps, comedySource, menu } from "./game";
import { bandComedy, coupleComedy, soloComedy, comedyMenu } from "./comedy";

it.each([
  ["asa", 10, bandComedy], ["kawa", 10, bandComedy],
  ["asa", 11, coupleComedy], ["manager", 9, soloComedy],
] as const)("offers %s the scheduled act at level %i", (hero, level, skill) => {
  const s = new Shift(0, hero);
  s.level = level;
  s.offer();
  expect(s.choices).toContain(skill);
  expect(menu[skill]).toEqual(comedyMenu[skill - bandComedy]);
  expect(caps[skill]).toBe(5);
  s.upgrades[skill] = 1;
  s.add(0, 0);
  Object.assign(s.guests[0], s.p);
  s.comedy.tick(s, comedySource);
  expect(s.comedy.act?.index).toBe(skill - bandComedy);
});

it("keeps the acts personal", () => {
  expect(canEquip("ping", coupleComedy)).toBe(false);
  expect(canEquip("kawa", coupleComedy)).toBe(false);
  expect(canEquip("asa", soloComedy)).toBe(false);
  expect(canEquip("chi", bandComedy)).toBe(false);
});

it.each([0.2, 0.5, 0.9])("resolves once at the verdict for roll %f", roll => {
  const s = new Shift(0, "asa");
  s.hp = s.maxHp - 12;
  s.upgrades[bandComedy] = s.upgrades[coupleComedy] = 1;
  const tick = (t: number) => {
    s.time = t;
    s.comedy.tick(s, comedySource);
  };
  tick(0);
  expect(s.comedy.act).toBeUndefined();
  for (const x of [40, 210, 55]) {
    s.add(0, 0);
    Object.assign(s.guests.at(-1)!, { x: s.p.x + x, y: s.p.y, hp: 5000, max: 5000, r: 10 });
  }
  const [near, far, boss] = s.guests;
  boss.kind = 4;
  s.random = () => roll;
  tick(1);
  tick(3);
  expect(near.hp).toBe(5000);
  tick(3.2);
  const hp = near.hp;
  expect(hp < 5000).toBe(roll < 0.85);
  expect(far.hp < 5000).toBe(roll < 0.3);
  expect(s.hp).toBe(s.maxHp - (roll < 0.3 ? 6 : 12));
  expect(near.dazed).toBe(roll < 0.3 ? 1 : roll < 0.85 ? 0.45 : 2.6);
  expect(boss.dazed).toBe(0);
  tick(3.8);
  expect(near.hp).toBe(hp);
  tick(4.2);
  tick(4.3);
  expect(s.comedy.act?.index).toBe(1);
});

it("uses a single shared stand per duo and selects each solo outfit", () => {
  const s = new Shift(0, "asa");
  const cells: number[] = [];
  const c = {
    save() {}, restore() {}, translate() {}, scale() {},
    drawImage(_: unknown, x: number, y: number) { cells.push((x + y * 4) / 224); },
  } as unknown as CanvasRenderingContext2D;
  for (const index of [0, 1, 2]) {
    s.comedy.act = { index, start: 0 };
    for (const time of [0, 0.6, 1.2, 2.2, 2.4, 2.6]) {
      s.time = time;
      if (time > 2) s.comedy.act.result = Math.round(time * 5) - 11;
      s.comedy.draw(c, s, {} as HTMLImageElement, false, false);
    }
  }
  s.comedy.draw(c, s, {} as HTMLImageElement, false, true);
  expect(cells).toEqual([0,1,2,3,4,5,6,7,8,9,10,11,12,12,13,14,14,15,19]);
});

it.each([[0.2, 2, 6, 2], [0.5, 1.5, 5, 0], [0.9, 1, 0, 1]])(
  "changes Asa’s fire rate and guard with Ping on roll %f", (roll, rate, duration, guard) => {
    const s = new Shift(0, "asa");
    s.upgrades[coupleComedy] = 1;
    s.random = () => roll;
    s.add(0, 0);
    const g = Object.assign(s.guests[0], { x: s.p.x + 50, y: s.p.y, hp: 500 });
    s.comedy.tick(s, comedySource);
    s.time = 2.2;
    s.comedy.tick(s, comedySource);
    expect(g.hp).toBe(500);
    expect(g.dazed).toBe(0);
    expect(s.vault.magnet).toBe(0);
    expect(s.comedy.fireRate(s.time)).toBe(rate);
    expect(s.comedy.fireRate(s.time + duration)).toBe(1);
    expect(s.hurt).toBe(guard);
    s.cool = 1;
    s.tick(1 / 60, 0, 0);
    expect(s.cool).toBeCloseTo(1 - rate / 60, 6);
    s.time = 5;
    s.comedy.tick(s, comedySource);
    expect(s.comedy.act).toBeUndefined();
    expect(s.comedy.fireRate(s.time)).toBe(rate);
  },
);

import { expect, it } from "vitest";
import { Shift } from "./game";
import { staffUnlocked, restore, unlockAfter } from "./ledger";
import {
  looks,
  readLook,
  toast,
  bike,
  shaker,
  mine,
  staffSource,
} from "./staff";
import { sway } from "./djSkills";

function setup() {
  const s = new Shift(0, "staff");
  s.time = 2;
  s.random = () => 0.6;
  s.cool = Infinity;
  s.spawn = Infinity;
  s.street = true;
  return s;
}
function target(s: Shift, x: number, y = 0) {
  s.add(0);
  return Object.assign(s.guests.at(-1)!, {
    x: s.p.x + x,
    y: s.p.y + y,
    hp: 900,
    max: 900,
    speed: 0,
  });
}
function run(s: Shift, n: number, x = 0) {
  for (let i = 0; i < n; i++) s.tick(1 / 60, x, 0, true);
}
it("offers staff on the first bar win including existing saves", () => {
  expect(staffUnlocked(restore(null))).toBe(false);
  expect(staffUnlocked(restore({ unlocked: unlockAfter(0, "bar") }))).toBe(
    true,
  );
  expect(staffUnlocked(restore({ clears: 1 }))).toBe(true);
});
it("keeps each crew member's menu separate", () => {
  const s = setup();
  expect(s.available([])).not.toContain(sway);
  for (const [i, id] of [toast, bike, shaker, mine].entries()) {
    for (const hero of ["manager", "dj"] as const)
      expect(new Shift(0, hero).available([])).not.toContain(id);
    s.level = i + 2;
    s.offer();
    expect(s.choices).toContain(id);
    s.pick(id);
    s.upgrade(id);
    s.upgrade(id);
    expect(s.available([])).not.toContain(id);
  }
});
it("holds guests until the toast, spares bosses from stun, heals once and caps HP", () => {
  const s = setup();
  s.upgrade(mine);
  s.hp--;
  const a = target(s, 80),
    b = target(s, -80),
    boss = target(s, 0, 90),
    far = target(s, 240);
  boss.kind = 4;
  run(s, 15);
  expect(a.dazed).toBeGreaterThan(0);
  expect(boss.dazed).toBeLessThanOrEqual(0);
  expect(a.hp).toBe(900);
  run(s, 36);
  expect(a.hp).toBeLessThan(900);
  expect(b.hp).toBe(a.hp);
  expect(boss.hp).toBe(a.hp);
  expect(far.hp).toBe(900);
  expect(s.hp).toBe(s.maxHp);
  expect(s.totals[staffSource]).toBe(3 * (900 - a.hp));
  const hp = a.hp;
  run(s, 50);
  expect(a.hp).toBe(hp);
});
it("counts only live guests for healing", () => {
  const s = setup();
  s.upgrade(mine);
  s.hp = 50;
  target(s, 70);
  target(s, -70);
  const g = target(s, 0, 80);
  run(s, 2);
  g.hp = 0;
  run(s, 50);
  expect(s.hp).toBe(50);
});
it("steers the bike, hits each guest once and ends contact protection", () => {
  const s = setup();
  s.staff.nextRound = Infinity;
  s.upgrade(bike);
  const g = target(s, 65);
  run(s, 2);
  expect(s.staff.riding).toBe(false);
  const start = s.p.x;
  run(s, 20, 1);
  expect(s.p.x - start).toBeGreaterThan(88);
  expect(s.hp).toBe(s.maxHp);
  expect(g.hp).toBeLessThan(900);
  const hp = g.hp;
  run(s, 20, -1);
  expect(g.hp).toBe(hp);
  run(s, 60);
  expect(s.staff.riding).toBe(false);
  Object.assign(g, s.p);
  run(s, 1, 1);
  expect(s.hp).toBeLessThan(s.maxHp);
});
it("bounces to four distinct guests at shaker level one", () => {
  const s = setup();
  s.staff.nextRound = Infinity;
  s.upgrade(shaker);
  const guests = [45, 85, 125, 165, 205].map((x) => target(s, x));
  run(s, 55);
  expect(guests.filter((g) => g.hp < 900)).toHaveLength(4);
  expect(s.totals[staffSource + 2]).toBe(4 * (900 - guests[0].hp));
  expect(s.staff.toss).toBeUndefined();
});

it("restores only a known staff outfit", () => {
  for (const [id] of looks) expect(readLook(id)).toBe(id);
  expect(readLook(null)).toBe("staff-floor");
  expect(readLook("old-look")).toBe("staff-floor");
});

it.each(["ramen", "nap"] as const)(
  "recovers once with %s and freezes the shift during the animation",
  (recovery) => {
    const s = setup();
    s.staff.recovery = recovery;
    s.hp = 10;
    s.staff.nextRound = Infinity;
    const g = target(s, 0);
    run(s, 1);
    expect(s.staff.spent).toBe(true);
    expect(s.mode).toBe("play");
    const time = s.time,
      x = s.p.x;
    run(s, 60, 1);
    expect(s.time).toBe(time);
    expect(s.p.x).toBe(x);
    s.mode = "pause";
    const remaining = s.staff.remaining;
    run(s, 30);
    expect(s.staff.remaining).toBe(remaining);
    s.mode = "play";
    run(s, recovery === "ramen" ? 35 : 77);
    expect(s.hp).toBe(Math.ceil(s.maxHp * (recovery === "ramen" ? 0.5 : 0.8)));
    expect(s.hurt).toBeCloseTo(recovery === "ramen" ? 3 : 1.2, 0);
    s.hp = 1;
    run(s, 5);
    expect(s.hp).toBe(1);
    s.hurt = 0;
    Object.assign(g, s.p);
    run(s, 1);
    expect(s.mode).toBe("lost");
  },
);
it("reserves the second chance for lethal hits on staff", () => {
  const s = setup();
  s.takeHit(12, 0.9, 0.13);
  expect(s.staff.spent).toBe(false);
  for (const hero of ["manager", "dj"] as const) {
    const other = new Shift(0, hero);
    other.takeHit(500, 0.9, 0.13);
    expect(other.mode).toBe("lost");
  }
});

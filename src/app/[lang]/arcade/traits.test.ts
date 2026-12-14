import { toast } from "./staff";
import { expect, it } from "vitest";
import { Shift } from "./game";
import { traitSource } from "./traits";
import { round } from "./drinks";

function start(hero: "manager" | "staff" | "dj") {
  const s = new Shift(0, hero);
  s.time = 2;
  s.random = () => 0.7;
  s.cool = s.spawn = Infinity;
  return s;
}
function guest(s: Shift, dx = 20, hp = 500) {
  s.add(0);
  return Object.assign(s.guests.at(-1)!, {
    x: s.p.x + dx,
    y: s.p.y,
    hp,
    max: hp,
    speed: 0,
  });
}
function run(s: Shift, n: number, x = 0) {
  for (let i = 0; i < n; i++) s.tick(1 / 60, x, 0);
}
it("charges Mune from both upgrades and FEVER and counters contact only while moving", () => {
  const s = start("manager");
  s.upgrade(round);
  expect(s.traits.cups).toBe(1);
  s.hype = 99;
  s.damage(guest(s), 9999);
  expect(s.traits.cups).toBe(2);
  s.upgrade(round);
  expect(s.traits.until).toBe(8);
  const a = guest(s, 5);
  run(s, 1, 1);
  expect(s.hp).toBe(s.maxHp);
  expect(s.totals[traitSource]).toBeGreaterThan(0);
  expect(a.hp).toBeLessThan(500);
  expect(s.traits.counter(s)).toBe(false);
  s.hurt = 0;
  s.time += 2;
  run(s, 1);
  expect(s.hp).toBeLessThan(s.maxHp);
  s.time = 8;
  expect(s.traits.counter(s)).toBe(false);
});
it("recruits only ordinary toast KOs with one payout and expires after seven seconds", () => {
  const s = start("staff");
  const vip = guest(s, 35, 1);
  vip.vip = true;
  const boss = guest(s, 45, 1);
  boss.kind = 4;
  for (let i = 0; i < 3; i++) guest(s, 50 + i, 1);
  const extra = guest(s, 55, 1);
  s.staff.tick(s, 1 / 60);
  s.time += 0.76;
  s.staff.tick(s, 1 / 60);
  expect(s.traits.buddies).toHaveLength(3);
  expect(s.kills).toBe(5);
  s.damage(extra, 100);
  expect(s.traits.buddies).toHaveLength(3);
  const target = guest(s, 65);
  s.time += 0.5;
  s.traits.tick(s, 1 / 60);
  expect(target.hp).toBeLessThan(500);
  expect(s.totals[traitSource]).toBeGreaterThan(0);
  s.time += 7;
  s.traits.tick(s, 1 / 60);
  expect(s.traits.buddies).toHaveLength(0);
  expect(s.kills).toBe(6);
});
it("grows Tai's silent four-beat pulse with crowds and decays in an empty room", () => {
  const s = start("dj");
  for (const dx of [42, 55, 68]) guest(s, dx);
  const outer = guest(s, 119);
  run(s, 98);
  expect(s.traits.groove).toBe(0);
  run(s, 4);
  expect(s.traits.groove).toBe(1);
  expect(outer.hp).toBe(500);
  run(s, 100);
  expect(s.traits.groove).toBe(2);
  expect(outer.hp).toBeLessThan(500);
  s.guests = [];
  run(s, 100);
  expect(s.traits.groove).toBe(1);
});
it("uses live downbeats without catching up after a pause", () => {
  const s = start("dj");
  const a = guest(s, 60);
  a.kind = 4;
  let beat = 0;
  s.traits.musicPhase = () => beat;
  for (let i = 0; i < 4; i++) {
    beat = 0.9;
    run(s, 22);
    beat = 0.01;
    run(s, 1);
  }
  expect(s.traits.groove).toBe(1);
  s.mode = "pick";
  const hp = a.hp;
  run(s, 600);
  s.mode = "play";
  run(s, 1);
  expect(a.hp).toBe(hp);
});
it("recruits from the preview's first toast without relying on critical hits", () => {
  const s = start("staff");
  s.upgrade(toast);
  for (let i = 0; i < 5; i++) guest(s, 100 + i, 32);
  run(s, 52);
  expect(s.traits.buddies).toHaveLength(3);
  expect(s.kills).toBe(5);
});
it("keeps drinks and counterattacks exclusive to Mune", () => {
  for (const hero of ["dj", "staff"] as const) {
    const s = start(hero);
    for (let i = 0; i < 3; i++) s.traits.sip(s);
    s.moving = true;
    expect(s.traits.cups).toBe(0);
    expect(s.traits.counter(s)).toBe(false);
  }
});

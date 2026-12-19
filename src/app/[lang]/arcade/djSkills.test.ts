import { it, expect } from "vitest";
import { Shift, menu, caps } from "./game";
import { sway, slips, bass, djSource } from "./djSkills";
function dj() {
  const s = new Shift(0, "dj");
  s.random = () => 0.6;
  s.time = 5;
  s.spawn = Infinity;
  s.street = true;
  s.cool = Infinity;
  return s;
}
function target(s: Shift, x: number, y = 0) {
  s.add(0);
  return Object.assign(s.guests[s.guests.length - 1], {
    x: s.p.x + x,
    y: s.p.y + y,
    hp: 500,
    max: 500,
    speed: 0,
  });
}
function advance(s: Shift, frames: number) {
  for (let i = 0; i < frames; i++) s.tick(1 / 60, 0, 0, true);
}
it("features one DJ technique at each early level without changing the manager pool", () => {
  const s = dj(),
    m = new Shift();
  expect(menu.length).toBe(caps.length);
  for (const [level, id] of [
    [2, sway],
    [3, slips],
    [4, bass],
  ]) {
    expect(m.available([])).not.toContain(id);
    s.level = level;
    s.offer();
    expect(s.choices).toContain(id);
    s.pick(id);
    expect(s.upgrades[id]).toBe(1);
    for (let level = 2; level <= 5; level++) s.upgrade(id);
    expect(s.available([])).not.toContain(id);
  }
});
it("sweeps left before right without damaging guests above the lane", () => {
  const s = dj();
  s.upgrade(sway);
  const l = target(s, -80),
    r = target(s, 80),
    other = target(s, 0, -86);
  advance(s, 18);
  expect(l.hp).toBeLessThan(500);
  expect(r.hp).toBe(500);
  const hp = l.hp;
  advance(s, 30);
  expect(r.hp).toBe(hp);
  expect(l.hp).toBe(hp);
  expect(other.hp).toBe(500);
  expect(s.totals[djSource]).toBe(2 * (500 - hp));
  expect(s.totals[20]).toBe(0);
});
it("saves bass for crowds or bosses, never stun-locks a boss and respects cooldown", () => {
  const s = dj();
  s.upgrade(bass);
  const first = target(s, -90);
  target(s, 80);
  advance(s, 1);
  expect(first.hp).toBe(500);
  target(s, 0, 95);
  advance(s, 1);
  expect(first.dazed).toBeGreaterThan(0);
  const hp = first.hp;
  advance(s, 60);
  expect(first.hp).toBe(hp);
  const solo = dj();
  solo.upgrade(bass);
  const boss = target(solo, 80);
  boss.kind = 4;
  advance(solo, 1);
  expect(boss.hp).toBeLessThan(500);
  expect(boss.dazed).toBeLessThanOrEqual(0);
});
it("fans out 3/5/7 tickets, piercing but limited to two hits per guest", () => {
  for (const level of [1, 2, 3]) {
    const s = dj();
    s.upgrades[slips] = level;
    const a = target(s, 34),
      b = target(s, 180);
    advance(s, 1);
    expect(s.djSkills.tickets.length).toBe(2 * level + 1);
    advance(s, 60);
    const hit = Math.round(s.power * (0.5 + 0.35 * level));
    expect(a.hp).toBe(500 - hit * 2);
    expect(b.hp).toBe(500 - hit);
    expect(s.djSkills.tickets).toHaveLength(0);
    expect(s.totals[djSource + 2]).toBe(hit * 3);
  }
});

it("leans into the active wave and holds a neutral pose for reduced motion", () => {
  const s = dj();
  s.upgrade(sway);
  target(s, -100);
  advance(s, 1);
  expect(s.djSkills.pose(s.time, false)).toBe(22);
  expect(s.djSkills.pose(s.time, true)).toBe(16);
  advance(s, 26);
  expect(s.djSkills.pose(s.time, false)).toBe(18);
  advance(s, 27);
  expect(s.djSkills.pose(s.time, false)).toBeUndefined();
});

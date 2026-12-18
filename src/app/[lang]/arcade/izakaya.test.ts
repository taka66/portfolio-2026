import { it, expect, vi } from "vitest";
import { Shift } from "./game";
import { extraSkins } from "./guests";
import { addPatrons } from "./izakaya";

it("sends ten men then a pair who toast and get stronger once", () => {
  const s = new Shift();
  s.street = true;
  for (let i = 0; i < 11; i++) addPatrons(s, 0, i);
  expect(s.guests.map((g) => g.patron)).toEqual([
    0, 1, 0, 2, 3, 0, 1, 2, 0, 3, 4, 5,
  ]);
  const [a, b] = s.guests.slice(-2);
  expect(a.toastAt).toBe(b.toastAt);
  expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(42, 10);
  const speed = a.speed;
  s.cool = s.spawn = Infinity;
  s.time = 3.2;
  for (const g of [a, b]) g.hp = g.max / 2;
  s.tick(1 / 60, 0, 0);
  s.tick(1 / 60, 0, 0);
  for (const g of [a, b]) {
    expect(g.speed).toBeCloseTo(speed * 1.15);
    expect(g.hp).toBeGreaterThan(g.max / 2);
    expect(g.toastAt).toBeUndefined();
  }
});
it("keeps the guitarist as the first special guest", () => {
  const s = new Shift();
  s.street = true;
  s.time = 35;
  s.tick(1 / 60, 0, 0);
  expect(s.guests.find((g) => g.special)?.special?.type).toBe("mohawk");
});

function eventShift(id: number) {
  const s = new Shift();
  s.street = true;
  s.add(0);
  s.kills = 180;
  s.chain = 40;
  s.time = 50;
  s.spotlight.izakaya.remaining = [id];
  return s;
}

it("replaces only izakaya team assists and cycles through five different events", () => {
  const s = eventShift(1);
  const a = s.spotlight;
  a.izakaya.remaining = [];
  const seen = new Set<number>();
  s.chain = 39;
  a.tick(s);
  expect(a.team).toBe(0);
  for (let i = 0; i < 5; i++) {
    s.time += 30;
    s.kills = 180 * (i + 1);
    s.chain = 40;
    a.tick(s);
    expect(a.team).toBe(i + 1);
    expect(a.relay.live(s.time)).toBe(false);
    seen.add(a.izakaya.id);
  }
  expect(seen.size).toBe(5);
  for (const venue of ["bar", "tour"]) {
    const g = eventShift(1);
    g.street = g.floor.tour = venue === "tour";
    g.spotlight.tick(g);
    expect(g.spotlight.relay.live(g.time)).toBe(true);
    expect(g.spotlight.izakaya.id).toBe(-1);
  }
});

it("serves a light or strong highball without overflowing either gauge", () => {
  const g = eventShift(0);
  g.hp = 10;
  g.spotlight.tick(g);
  expect(g.hp).toBe(10 + Math.ceil(g.maxHp / 4));
  const full = eventShift(0);
  full.hp = full.maxHp - 1;
  full.spotlight.tick(full);
  expect(full.hp).toBe(full.maxHp);
  for (const start of [0, 80]) {
    const s = eventShift(1);
    s.spotlight.charge = start;
    s.spotlight.tick(s);
    expect(s.spotlight.charge).toBe(Math.min(100, start + 35));
  }
});

it("hits a distant enemy with twelve pitches and retires all balls", () => {
  const g = eventShift(2);
  const enemy = g.guests[0];
  enemy.hp = enemy.max = 100000;
  const hits = vi.spyOn(g.floor, "burst");
  for (let i = 0; i < 300; i++) {
    g.time = 50 + i / 60;
    g.spotlight.tick(g);
  }
  expect(hits).toHaveBeenCalledTimes(12);
  expect(enemy.hp).toBeLessThan(100000);
  expect(g.spotlight.izakaya.balls).toHaveLength(0);
});

it.each([1, 155])(
  "fills the bar with disappointed fans up to the guest limit from %i",
  (count) => {
    const g = eventShift(3);
    while (g.guests.length < count) g.add(0);
    for (let i = 0; i < 6; i++) {
      g.time = 50 + i;
      g.spotlight.tick(g);
    }
    expect(g.guests.length).toBe(Math.min(160, count + 18));
    expect(g.guests.slice(count).every((a) => a.rush)).toBe(true);
  },
);

it("the regular leaves his stool, fights as an ally and returns", () => {
  const g = eventShift(4);
  Object.assign(g.guests[0], { x: 220, y: 150, hp: 100000, max: 100000 });
  g.spotlight.tick(g);
  expect(g.spotlight.izakaya.helper).toEqual({ x: 50, y: -8 });
  for (let i = 1; i < 900; i++) {
    g.time = 50 + i / 60;
    g.spotlight.tick(g);
    if (i === 120) expect(g.guests[0].hp).toBeLessThan(100000);
  }
  expect(g.spotlight.izakaya.helper).toBeUndefined();
  expect(g.guests).toHaveLength(1);
});

it("waits for the heavyweight to return before spawning his enemy and defers his assist during combat", () => {
  const s = eventShift(4);
  s.spotlight.tick(s);
  Object.assign(s, {regularIndex: extraSkins.size - 1, spawn: 0, cool: Infinity});
  s.night.nextWave = Infinity;
  s.tick(1/60,0,0);
  expect(s.spotlight.izakaya.helper).toBeDefined();
  expect(s.heavyweightFighting).toBe(false);
  s.spotlight.izakaya.helper = undefined;
  s.spawn = 0;
  s.tick(1/60,0,0);
  expect(s.heavyweightFighting).toBe(true);
  s.time += 35;
  s.kills = 360;
  s.chain = 40;
  s.spotlight.izakaya.remaining = [4];
  s.spotlight.tick(s);
  expect(s.spotlight.izakaya.helper).toBeUndefined();
  s.damage(s.guests.find(g => g.special?.type === "hoodie")!,1e6);
  s.spotlight.tick(s);
  expect(s.spotlight.izakaya.helper).toBeDefined();
});

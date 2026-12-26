import { expect, it, vi } from "vitest";
import { Shift } from "./game";
function stage(id: number, roll = 0.2) {
  const s = new Shift();
  s.floor.club = true;
  s.add(0);
  s.time = 50;
  s.kills = 180;
  s.chain = 40;
  s.p = { x: 200, y: 255 };
  Object.assign(s.guests[0], { x: 211, y: 298, hp: 10000, max: 10000 });
  s.spotlight.karaoke.remaining = [id];
  vi.spyOn(s, "random").mockReturnValue(roll);
  s.spotlight.tick(s);
  return s;
}
function advance(s: Shift, t: number) {
  s.time = 50 + t;
  s.spotlight.tick(s);
}
it("rotates five karaoke events after entering the club without the bar relay", () => {
  const s = stage(0);
  expect(s.spotlight.relay.live(s.time)).toBe(false);
  expect(s.spotlight.izakaya.id).toBe(-1);
  const e = s.spotlight.karaoke;
  const seen = new Set();
  for (let i = 1; i <= 5; i++) {
    s.kills += 180;
    advance(s, i * 30);
    seen.add(e.id);
  }
  expect(seen.size).toBe(5);
});
it("draws three waves for the mic hog and respects capacity", () => {
  const s = stage(0);
  for (const n of [0.5, 1.2, 1.9, 3]) advance(s, n);
  expect(s.guests).toHaveLength(19);
  const full = stage(0);
  while (full.guests.length < 159) full.add(0);
  advance(full, 1);
  expect(full.guests).toHaveLength(160);
});
it("slows walking only during Tomo's song", () => {
  const s = stage(1);
  const g = s.guests[0];
  s.spawn = s.cool = Infinity;
  function distance(t: number) {
    s.time = t;
    Object.assign(g, { x: 200, y: 110, skin: 4 });
    s.tick(1 / 60, 0, 0);
    return g.y - 110;
  }
  expect(distance(55)).toBeCloseTo(distance(61) * 0.45, 5);
  expect(s.spotlight.karaoke.song(60)).toBeUndefined();
});
it("Mune delivers his bottle and fights for twelve seconds", () => {
  const s = stage(2);
  for (const n of [2, 2.5, 2.8]) advance(s, n);
  expect(s.guests[0].hp).toBeLessThan(10000);
  advance(s, 14);
  expect(s.spotlight.karaoke.mune).toBeUndefined();
});
it("Megu finishes her nap across another event and joins for 15 seconds", () => {
  const s = stage(3);
  advance(s, 5);
  const e = s.spotlight.karaoke;
  expect(e.megu?.x).toBe(103);
  s.kills = 360;
  e.remaining = [1];
  advance(s, 30);
  expect(e.id).toBe(1);
  advance(s, 34.99);
  expect(s.guests[0].hp).toBe(10000);
  for (const n of [35, 35.5, 35.8]) advance(s, n);
  expect(s.guests[0].hp).toBeLessThan(10000);
  advance(s, 50);
  expect(e.megu).toBeUndefined();
});
it.each([
  [0.79, "asa", 155],
  [0.8, "fuji", 58],
  [0.9, "kawa", 85],
] as const)("matches the track and attack at roll %s", (roll, song, radius) => {
  const s = stage(4, roll);
  const attack = vi.spyOn(s.floor, "burst");
  advance(s, 0.5);
  expect(s.spotlight.karaoke.song(s.time)).toBe(song);
  expect(attack.mock.calls[0][2]).toBe(radius);
  expect(s.guests[0].hp).toBeLessThan(10000);
  expect(s.spotlight.karaoke.song(60)).toBeUndefined();
});

it("keeps guest Megu out of every karaoke rotation when playing as Megu", () => {
  const s = new Shift(0, "staff");
  s.floor.club = true;
  const events = s.spotlight.karaoke;
  for (let cycle = 0; cycle < 3; cycle++) {
    const played = new Set<number>();
    for (let i = 0; i < 4; i++) {
      s.time += 30;
      events.begin(s);
      played.add(events.id);
      expect(events.megu).toBeUndefined();
    }
    expect(played).toEqual(new Set([0, 1, 2, 4]));
  }
});

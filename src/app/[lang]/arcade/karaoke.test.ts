import { djThief, profiles } from "./guests";
import { expect, it } from "vitest";
import { Shift } from "./game";
import { aroundSeats, clearSeats, seating } from "./karaoke";
import { booth } from "./night";
import { labels, venues } from "./ledger";

it("keeps the stage 3 save slot and leaves the spawn and aisles open", () => {
  expect(labels[venues.indexOf("club")][0]).toBe("カラオケバー");
  for (const pos of [
    new Shift().p,
    { x: 490, y: 40 },
    booth,
    { x: 520, y: 285 },
    { x: 450, y: 490 },
  ]) {
    const p = { ...pos };
    clearSeats(p, 13);
    expect(p).toEqual(pos);
  }
});
it("keeps players on the public side of the karaoke counter", () => {
  const s = new Shift();
  s.floor.club = true;
  s.p = { x: 144, y: 215 };
  s.spawn = Infinity;
  for (let i = 0; i < 45; i++) s.tick(1 / 60, -1, 0);
  expect(s.p.x).toBe(89);
});
it.each(seating)(
  "steers approaching guests around the seating at $x",
  (seat) => {
    const p = { x: seat.x - seat.rx - 55, y: seat.y };
    const goal = { x: seat.x + seat.rx + 15, y: seat.y };
    for (let i = 0; i < 520 && p.x < goal.x - 4; i++) {
      const a = aroundSeats(
        p,
        goal,
        11,
        Math.atan2(goal.y - p.y, goal.x - p.x),
      );
      p.x += Math.cos(a);
      p.y += Math.sin(a);
      clearSeats(p, 11);
      expect(
        Math.hypot(
          (p.x - seat.x) / (seat.rx + 11),
          (p.y - seat.y) / (seat.ry + 11),
        ),
      ).toBeGreaterThanOrEqual(0.999);
    }
    expect(p.x).toBeGreaterThan(seat.x + seat.rx);
  },
);

it.each([false, true])(
  "keeps the karaoke bar free of DJ attacks and gives both phases to Tomo (tour %s)",
  (tour) => {
    const s = new Shift();
    s.floor.club = true;
    s.floor.tour = tour;
    s.floor.leg = 2;
    s.spawn = s.floor.nextEvent = s.encore.nextSpecial = s.cool = Infinity;
    expect(s.headliner[0]).toContain("Tomo");
    s.night.nextWave = 5;
    s.boss = 4;
    s.time = 500;
    s.tick(1 / 60, 0, 0);
    s.time = s.finaleAt - 0.01;
    s.tick(1 / 60, 0, 0);
    expect(s.bossArt).toBe("tomo");
    expect(s.tomo).toBeDefined();
    s.intro = 0;
    s.damage(s.finale!, 999999);
    expect(s.tomo?.encore).toBe(true);
    expect(s.guests.filter((g) => g.kind === 4)).toHaveLength(1);
  },
);

it.each([false, true])(
  "omits the booth, staff assistance and DJ guests in karaoke (tour %s)",
  (tour) => {
    const s = new Shift();
    s.floor.tour = tour;
    s.floor.leg = 2;
    s.floor.club = true;
    s.time = 45;
    s.spawn = s.cool = s.floor.nextEvent = Infinity;
    expect(s.headliner[0]).toContain("Tomo");
    s.night.nextWave = 5;
    s.encore.specialIndex = djThief;
    s.hp -= 30;
    const hp = s.hp;
    s.p = { x: 380, y: 35 };
    s.tick(1 / 60, 0, 0);
    expect(s.hp).toBe(hp);
    expect(s.encore.shot).toBeUndefined();
    expect(s.guests.some((g) => g.role === djThief + 1)).toBe(true);
    expect(s.guests.some((g) => g.role === djThief)).toBe(false);
    s.p = { ...booth };
    s.tick(1 / 60, 0, 0);
    expect(s.hasDjBooth).toBe(false);
    expect(s.night.beats).toBe(0);
    s.random = () => 0.999;
    for (const kind of [0, 3]) s.add(kind);
    expect(s.guests.some((g) => g.skin === profiles[djThief].skin)).toBe(false);
  },
);
it("ends a previous DJ burst and clears booth guests on entering the last tour room", () => {
  const s = new Shift();
  s.floor.tour = true;
  s.floor.leg = 1;
  s.street = true;
  s.night.beats = 5;
  s.add(1);
  s.add(1);
  Object.assign(s.guests[0], { role: djThief, skin: profiles[djThief].skin });
  s.time = 400;
  s.floor.tick(s);
  expect(s.floor.club).toBe(true);
  expect(s.night.beats).toBe(0);
  expect(s.guests).toHaveLength(1);
});

it("clears dance tiles, bonus pulses and any remaining booth beats on entry", () => {
  const s = new Shift();
  s.floor.vibes = true;
  s.floor.light(s.p);
  s.floor.fullUntil = 5;
  s.night.beats = 4;
  s.floor.club = true;
  s.floor.light(s.p);
  s.night.tick(s, 1 / 60);
  expect(s.floor.vibes).toBe(false);
  expect(s.floor.percent).toBe(0);
  expect(s.floor.fullUntil).toBe(0);
  expect(s.night.beats).toBe(0);
});

it("blocks both upper seating groups and leaves room for Tomo between them", () => {
  for (const [x, y, reach] of [[354, 100, 57], [626, 106, 93]]) {
    const p = { x, y };
    clearSeats(p, 13);
    expect(Math.abs(p.x - x)).toBeGreaterThanOrEqual(reach);
  }
  const p = { x: 490, y: 90 };
  clearSeats(p, 29);
  expect(p).toEqual({ x: 490, y: 90 });
});

it("follows the sloping window wall and keeps the lower aisle open", () => {
  const p = { x: 845, y: 15 };
  clearSeats(p, 13);
  expect(p.x).toBeCloseTo(775.84);
  p.x = 845;
  p.y = 113;
  clearSeats(p, 13);
  expect(p.x).toBe(817);
  p.x = 845;
  p.y = 380;
  clearSeats(p, 13);
  expect(p.x).toBe(845);
});

it.each(["manager", "staff", "dj"] as const)(
  "starts Rio and Nana in combat without a greeting or Tai toast in karaoke for %s",
  hero => {
    for (const [regularIndex, type] of [[10, "rio"], [11, "nana"]] as const) {
      const s = new Shift(0, hero);
      s.floor.club = true;
      s.time = 35;
      s.cool = s.night.nextWave = s.encore.nextSpecial = Infinity;
      Object.assign(s, { regularIndex, spawn: 0 });
      s.tick(1 / 60, 0, 0, true);
      expect(s.arrival).toBeUndefined();
      expect(s.guests.find(g => g.special?.type === type)?.hostileAt).toBe(s.time);
    }
  },
);

it("lets Tomo take Tai's last-train line only as an NPC in karaoke", () => {
  for (const hero of ["staff", "dj"] as const) {
    const s = new Shift(0, hero);
    s.floor.club = true;
    s.time = 210;
    s.boss = 1;
    s.spawn = s.cool = s.night.nextWave = s.encore.nextSpecial = Infinity;
    s.tick(1 / 60, 0, 0, true);
    if (hero === "dj") s.banter.tick(2.7);
    expect(s.banter.line?.[0]).toBe(hero === "dj" ? "dj" : "tomo");
  }
});

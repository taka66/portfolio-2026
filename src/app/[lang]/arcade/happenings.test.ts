import { it, expect } from "vitest";
import { Shift } from "./game";
import { events } from "./happenings";
import { tables } from "./tables";
function begin(id: (typeof events)[number]) {
  const g = new Shift();
  g.night.events.remaining = [id];
  g.time = 60;
  g.night.tick(g, 1 / 60);
  return g;
}
it("draws each event once without changing the number of arriving guests", () => {
  const g = new Shift(),
    e = g.night.events;
  const seen = new Set();
  for (const t of [60, 170, 270, 420, 520]) {
    g.time = t;
    g.night.tick(g, 1 / 60);
    if (e.active) seen.add(e.active);
    g.time += 21;
    e.tick(g);
    expect(e.targets.length).toBe(0);
  }
  expect(seen).toEqual(new Set(events));
  expect(g.guests).toHaveLength(60);
  expect(e.attempts).toBe(3);
  expect(e.cleared).toBe(0);
});
it("only marks three hosts and rewards the last KO once", () => {
  const g = begin("party"),
    e = g.night.events;
  expect(new Set(e.hosts).size).toBe(3);
  for (const a of e.hosts) g.damage(a, 10000);
  e.tick(g);
  expect(e.cleared).toBe(1);
  g.time += 1;
  e.tick(g);
  expect(e.rewardUntil).toBe(63);
  expect(e.active).toBeUndefined();
});
it("pops increasingly large rings and never collects the same bottle twice", () => {
  const g = begin("champagne"),
    e = g.night.events;
  for (const n of [12, 36, 72]) {
    g.p = { ...e.spots[0] };
    e.tick(g);
    e.tick(g);
    expect(g.shots.filter((b) => b.bubble)).toHaveLength(n);
  }
  expect(e.cleared).toBe(1);
});
it("freezes the timer on pause, stuns regulars and restores the lights", () => {
  const g = begin("blackout"),
    e = g.night.events;
  g.p = { ...e.spots[0] };
  g.mode = "pause";
  g.tick(1 / 60, 0, 0);
  expect(e.spots).toHaveLength(2);
  g.mode = "play";
  g.tick(1 / 60, 0, 0);
  expect(e.spots).toHaveLength(1);
  expect(g.guests.some((a) => a.dazed > 0)).toBe(true);
  g.p = { ...e.spots[0] };
  g.tick(1 / 60, 0, 0);
  expect(e.active).toBeUndefined();
  expect(e.cleared).toBe(1);
});
it("keeps objectives away from tables and the player", () => {
  for (const roll of [0, 0.25, 0.5, 0.75, 0.999]) {
    const g = new Shift();
    g.random = () => roll;
    g.night.events.remaining = ["champagne"];
    g.night.events.start(g);
    for (const a of g.night.events.spots) {
      expect(Math.hypot(g.p.x - a.x, g.p.y - a.y)).toBeGreaterThan(95);
      for (const b of tables)
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(56);
    }
  }
});
it.each(["street", "club", "tour", "daily", "anniversary", "endless"])(
  "skips events during %s",
  (mode) => {
    const g = new Shift();
    if (mode === "club" || mode === "tour") g.floor[mode] = true;
    else Object.assign(g, { [mode]: true });
    g.time = 60;
    g.night.tick(g, 1 / 60);
    expect(g.night.events.attempts).toBe(0);
  },
);

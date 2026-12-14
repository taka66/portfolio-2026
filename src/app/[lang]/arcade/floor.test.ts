import { it, expect, vi } from "vitest";
import { Shift } from "./game";
import { Mixer } from "./audio";
it("fills the edges once, triggers a single round, and resets", () => {
  const g = new Shift();
  for (let n = 0; n < 160; n++) g.floor.light({ x: -1, y: 600 });
  expect(g.floor.percent).toBe(100);
  g.floor.tick(g);
  expect(g.night.beats).toBe(12);
  g.time = 4;
  g.floor.tick(g);
  expect(g.floor.fullUntil).toBe(5);
  g.time = 5;
  g.floor.tick(g);
  expect(g.floor.percent).toBe(0);
});
it("keeps ticket upgrades across three venues", () => {
  const g = new Shift();
  g.floor.tour = true;
  for (const i of [12, 17, 16]) g.upgrades[i] = 1;
  g.time = 200;
  g.floor.tick(g);
  expect(g.street).toBe(true);
  g.time = 400;
  g.floor.tick(g);
  expect(g.street).toBe(false);
  expect(g.floor.club).toBe(true);
  expect(g.floor.bonus.has(2)).toBe(true);
});
it("warns before sweeping each guest once", () => {
  const g = new Shift();
  g.add(0);
  const guest = g.guests[0];
  Object.assign(guest, { ...g.p, hp: 500 });
  g.time = 16;
  g.floor.tick(g);
  expect(guest.hp).toBe(500);
  g.time = 18.65;
  g.floor.tick(g);
  const hp = guest.hp;
  expect(hp).toBeLessThan(500);
  g.floor.tick(g);
  expect(guest.hp).toBe(hp);
});
it("consumes wine only on contact", () => {
  const g = new Shift();
  g.specials.pools.push({
    ...g.p,
    age: 0,
    r: 25,
    angle: 0,
    life: 1,
    hot: false,
  });
  g.specials.pop(g, { x: 0, y: 0 }, 42);
  expect(g.specials.pools).toHaveLength(1);
  g.specials.pop(g, g.p, 42);
  expect(g.specials.pools).toHaveLength(0);
});
it("stops fallback playback once the audio context recovers", () => {
  const pause = vi.fn(),
    resume = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal(
    "Audio",
    class {
      play = vi.fn().mockResolvedValue(undefined);
      pause = pause;
    },
  );
  vi.stubGlobal("document", { hidden: false });
  try {
    const m = new Mixer();
    m.enabled = true;
    const c = { state: "suspended", resume };
    m.ctx = c as unknown as AudioContext;
    m.opening();
    m.battle();
    expect(pause).not.toHaveBeenCalled();
    m.wake();
    expect(resume).toHaveBeenCalledOnce();
    c.state = "running";
    m.battle();
    m.battle();
    expect(pause).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});

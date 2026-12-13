import { it, expect } from "vitest";
import { avatars } from "@/lib/santa/avatars";
import { initial, step, over, snapshot } from "./fight";
it("all 16 fighters can play to a score or timeout on all fields", () => {
  for (const [i, id] of avatars.entries()) {
    const s = initial(i % 3, i % 2 === 0),
      cpu = createCpu();
    for (let n = 0; n < 2900 && !over(s); n++) {
      step(s, [16 | 2 | (n % 100 < 50 ? 4 : 8), cpu(s)], 1 / 60, [
        id,
        avatars[15 - i],
      ]);
      if (n % 60 === 0) expect(snapshot(s)).toBe(true);
    }
    expect(over(s)).toBe(true);
    expect(s.players.every((p) => walkable(s.map, p))).toBe(true);
    expect(snapshot(s)).toBe(true);
  }
});
it("handles spread, single hits, protection and invalid snapshots", () => {
  const s = initial();
  s.time = 0;
  s.players[0].x = 144;
  s.players[1].x = 176;
  step(s, [16, 0], 1 / 60, ["shrimp", "snow"]);
  expect(s.balls).toHaveLength(3);
  for (let n = 0; n < 17; n++) step(s, [0, 0], 1 / 60, ["shrimp", "snow"]);
  expect(s.players[0].score).toBe(1);
  expect(s.players[1].hit).toBeGreaterThan(1);
  expect(snapshot({ ...s, time: Infinity })).toBe(false);
});
import { createCpu } from "./snowCpu";
import { blocked, shelter, walkable, fields } from "./field";
it("crosses midfield and uses the full open lane", () => {
  const s = initial();
  s.time = 0;
  s.players[0].y = 74;
  for (let n = 0; n < 195; n++) step(s, [2, 0], 1 / 60, ["pigeon", "cat"]);
  expect(s.players[0].x).toBeGreaterThan(280);
});
it("blocks snowballs and movement and refills only by a blocking bank", () => {
  const s = initial(0, true);
  s.time = 0;
  const [a, b] = s.players;
  expect(blocked(0, a, b)).toBe(true);
  expect(shelter(0, a, b)).toBe(false);
  a.ammo = 0;
  for (let i = 0; i < 60; i++) step(s, [16, 0], 1 / 60, ["fox", "deer"]);
  expect(a.ammo).toBe(0);
  for (let i = 0; i < 120; i++) step(s, [2, 0], 1 / 60, ["fox", "deer"]);
  expect(a.x).toBeLessThan(75);
  expect(a.ammo).toBeGreaterThan(1);
  expect(s.balls).toHaveLength(0);
  s.balls.push({ x: 77, y: 147, dx: 200, dy: 0, age: 0, side: 0 });
  step(s, [0, 0], 1 / 60, ["fox", "deer"]);
  expect(s.balls).toHaveLength(0);
});
for (const map of fields.keys())
  for (const real of [false, true])
    it("CPU finds a route and refills on map " + map + " real=" + real, () => {
      const s = initial(map, real),
        cpu = createCpu();
      const p = s.players[1];
      p.ammo = 0;
      let loaded = false;
      for (let i = 0; i < 2700 && !over(s); i++) {
        step(s, [0, cpu(s)], 1 / 60, ["pigeon", "cat"]);
        if (p.ammo) loaded = true;
      }
      expect(loaded, JSON.stringify(p)).toBe(true);
      expect(p.score, JSON.stringify(p)).toBeGreaterThan(0);
    });
it("throws along the last movement behind cover and resumes auto aim in the open", () => {
  const s = initial(0, true);
  s.time = 0;
  const [a, b] = s.players;
  step(s, [4, 0], 1 / 60, ["pigeon", "cat"]);
  step(s, [16, 0], 1 / 60, ["pigeon", "cat"]);
  expect(s.balls[0].dx).toBeCloseTo(0);
  expect(s.balls[0].dy).toBeLessThan(0);
  a.cool = 0;
  step(s, [26, 0], 1 / 60, ["pigeon", "cat"]);
  expect(s.balls[1].dx).toBeCloseTo(s.balls[1].dy);
  a.y = b.y = 75;
  a.cool = 0;
  step(s, [16, 0], 1 / 60, ["pigeon", "cat"]);
  expect(s.balls[2].dy).toBeCloseTo(0);
});
it.each([1, 2, 3, 6])(
  "charges the shrimp's actual spread from %i balls",
  (ammo) => {
    const s = initial();
    s.time = 0;
    s.players[0].ammo = ammo;
    step(s, [16, 0], 1 / 60, ["shrimp", "cat"]);
    expect(s.balls).toHaveLength(Math.min(ammo, 3));
    expect(s.players[0].ammo).toBe(Math.max(ammo - 3, 0));
  },
);
it("refills from empty even when throw is held, then allows a fresh throw", () => {
  const s = initial(0, true);
  s.time = 0;
  const a = s.players[0];
  a.x = 68;
  a.ammo = 0;
  for (let i = 0; i < 210; i++) step(s, [16, 0], 1 / 60, ["shrimp", "deer"]);
  expect(a.ammo).toBe(6);
  step(s, [4, 0], 1 / 60, ["shrimp", "deer"]);
  step(s, [16, 0], 1 / 60, ["shrimp", "deer"]);
  expect(a.ammo).toBe(3);
});
it("uses auto-aim through visible cover in classic mode and facing in real mode", () => {
  for (const real of [false, true]) {
    const s = initial(0, real);
    s.time = 0;
    step(s, [20, 0], 1 / 60, ["pigeon", "snow"]);
    const ball = s.balls[0];
    if (real) {
      expect(ball.dx).toBeCloseTo(0);
      expect(ball.dy).toBeLessThan(0);
    } else {
      expect(ball.dx).toBeGreaterThan(180);
      expect(ball.dy).toBeGreaterThan(0);
    }
  }
});
it("both players can tap to override aim once, even at zero radians", () => {
  for (const real of [false, true]) {
    const s = initial(0, real);
    s.time = 0;
    const taps = [0, Math.PI / 2];
    step(s, [4, 0], 1 / 60, ["pigeon", "snow"], taps);
    expect(s.balls[0].dy).toBeCloseTo(0);
    expect(s.balls[1].dy).toBeGreaterThan(180);
    for (let n = 0; n < 60; n++)
      step(s, [0, 0], 1 / 60, ["pigeon", "snow"], taps);
    expect(s.players.map((p) => p.ammo)).toEqual([5, 5]);
  }
});

it("keeps a short fire press while moving even if released between frames", () => {
  const s = initial();
  s.time = 0;
  const taps: import("./fight").ThrowTap[] = ["auto", "auto"];
  s.players[1].cool = 0.08;
  for (let n = 0; n < 48; n++) step(s, [4, 8], 1 / 60, ["pigeon", "cat"], taps);
  expect(s.players.map((p) => p.ammo)).toEqual([5, 5]);
  expect(s.players[0].y).toBeLessThan(147);
  expect(s.players[1].y).toBeGreaterThan(147);
  expect(taps).toEqual([undefined, undefined]);
});
it("does not double fire when a tap and held button overlap", () => {
  const s = initial(0, true);
  s.time = 0;
  const taps: import("./fight").ThrowTap[] = ["auto"];
  step(s, [20, 0], 1 / 60, ["pigeon", "cat"], taps);
  expect(s.balls[0].dy).toBeLessThan(0);
  for (let n = 0; n < 50; n++) step(s, [4, 0], 1 / 60, ["pigeon", "cat"], taps);
  expect(s.players[0].ammo).toBe(5);
});

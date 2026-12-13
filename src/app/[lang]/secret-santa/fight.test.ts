import { it, expect } from "vitest";
import { avatars } from "@/lib/santa/avatars";
import { initial, step, over, snapshot } from "./fight";
it("all 16 fighters can play to a score or timeout on all fields", () => {
  for (const [i, id] of avatars.entries()) {
    const s = initial(i % maps.length, i % 2 === 0),
      cpu = createCpu();
    for (let n = 0; n < 4700 && !over(s); n++) {
      step(s, [16 | 2 | (n % 100 < 50 ? 4 : 8), cpu(s)], 1 / 60, [
        id,
        avatars[15 - i],
      ]);
      if (n % 60 === 0) expect(snapshot(s)).toBe(true);
    }
    expect(over(s)).toBe(true);
    expect(s.players.every((p) => walkable(s, p))).toBe(true);
    expect(snapshot(s)).toBe(true);
  }
});
it("freezes both sides during a pause", () => {
  const s = initial();
  s.time = 13;
  s.pausedBy = 1;
  const before = structuredClone(s);
  step(s, [17, 32], 1 / 60, ["cat", "snow"]);
  expect(s).toEqual(before);
  expect(snapshot(s)).toBe(true);
  expect(snapshot({ ...s, pausedBy: 2 })).toBe(false);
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
import { blocked, shelter, walkable, fields, maps } from "./field";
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
  for (let i = 0; i < 270; i++) step(s, [16, 0], 1 / 60, ["shrimp", "deer"]);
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

it("enters sudden death on a tie and ends on the next point", () => {
  const s = initial();
  s.time = 59.99;
  expect(over(s)).toBe(false);
  step(s, [0, 0], 1 / 60, ["snow", "cat"]);
  expect(s.sudden).toBe(true);
  expect(over(s)).toBe(false);
  s.players[1].score++;
  expect(over(s)).toBe(true);
  expect(snapshot(s)).toBe(true);
});
it("locks a dash to its initial direction and never crosses a bank", () => {
  const s = initial();
  s.time = 0;
  step(s, [34, 0], 1 / 60, ["pigeon", "snow"]);
  for (let i = 0; i < 9; i++) step(s, [4, 0], 1 / 60, ["pigeon", "snow"]);
  expect(s.players[0].y).toBe(147);
  expect(s.players[0].x).toBeGreaterThan(70);
  expect(s.players[0].x).toBeLessThan(75);
  step(s, [32, 0], 1 / 60, ["pigeon", "snow"]);
  expect(s.players[0].dash).toBe(0);
  for (let i = 0; i < 180; i++) step(s, [0, 0], 1 / 60, ["pigeon", "snow"]);
  step(s, [36, 0], 1 / 60, ["pigeon", "snow"]);
  expect(s.players[0].dash).toBeGreaterThan(0);
});
it("rotates boss spreads and singles without accepting boss snapshots from peers", () => {
  const s = initial(0, false, true);
  s.time = 0;
  for (const n of [5, 1, 1, 5]) {
    s.balls = [];
    s.players[1].cool = 0;
    step(s, [0, 16], 1 / 60, ["snow", "snow"]);
    expect(s.balls).toHaveLength(n);
  }
  expect(snapshot(s)).toBe(false);
});
it("large snowballs get the same lane clearance as normal ones", () => {
  for (const hero of ["bear", "capy", "snow"] as const) {
    const s = initial();
    s.time = 0;
    s.balls.push({ x: 80, y: 109, dx: 190, dy: 0, age: 0, side: 0 });
    for (let i = 0; i < 10; i++) step(s, [0, 0], 1 / 60, [hero, "cat"]);
    expect(s.balls).toHaveLength(1);
  }
});
it("every bank layout is distinct and leaves both spawns free", () => {
  expect(new Set(fields.map((f) => JSON.stringify(f))).size).toBe(
    fields.length,
  );
  for (const i of fields.keys()) {
    expect(initial(i).players.every((p) => walkable(i, p))).toBe(true);
  }
});

it("gives the shrimp a slower refill and the capybara a faster one", () => {
  const ammo = (hero: "shrimp" | "capy" | "cat") => {
    const s = initial();
    s.time = 0;
    Object.assign(s.players[0], { x: 68, ammo: 0 });
    for (let i = 0; i < 100; i++) step(s, [0, 0], 1 / 60, [hero, "cat"]);
    return s.players[0].ammo;
  };
  expect([ammo("shrimp"), ammo("cat"), ammo("capy")]).toEqual([2, 3, 4]);
});
it("can reach the player on every boss layout", () => {
  for (const map of fields.keys()) {
    const s = initial(map, false, true),
      cpu = createCpu();
    while (!over(s) && !s.players[1].score)
      step(s, [0, cpu(s)], 1 / 60, ["deer", "snow"]);
    expect(s.players[1].score).toBeGreaterThan(0);
  }
});

it("pauses the bartender at three hits, then enters last orders just once", () => {
  const s = initial(0, false, true);
  s.time = 1;
  const [player, boss] = s.players;
  player.score = 2;
  const tick = (key = 0) => step(s, [0, key], 1 / 60, ["cat", "snow"]);
  tick();
  expect(s.drink).toBe(0);
  player.score = 3;
  tick(17);
  expect(s.drink).toBeGreaterThan(1.5);
  s.balls.push({ side: 0, x: boss.x - 10, y: boss.y, age: 0, dx: 180, dy: 0 });
  tick(17);
  expect(player.score).toBe(3);
  expect(boss.x).toBe(364);
  expect(boss.volleys).toBe(0);
  const frozen = structuredClone(s);
  s.pausedBy = 0;
  tick(17);
  s.pausedBy = -1;
  expect(s).toEqual(frozen);
  while (s.drink) tick(17);
  expect(s.time).toBe(frozen.time);
  for (let n = 0; n < 24; n++) tick();
  expect(s.raging).toBe(true);
  expect(s.drink).toBe(0);
  tick(16);
  expect(s.balls).toHaveLength(5);
  player.score = 4;
  s.balls = [];
  boss.cool = 0;
  tick(16);
  expect(s.balls).toHaveLength(3);
  expect(s.drink).toBe(0);
});
it("keeps keyboard speed and scales stick movement on both sides", () => {
  const s = initial();
  s.time = 0;
  step(s, [2 | (10 << 6), 1], 1 / 60, ["cat", "cat"]);
  expect(s.players[0].x - 36).toBeCloseTo(((364 - s.players[1].x) * 10) / 31);
  expect(snapshot(s)).toBe(true);
});
it("signals a passing snowball once without counting a hit", () => {
  const s = initial();
  s.time = 0;
  s.players[0].rest = 2;
  s.balls.push({ side: 1, x: 45, y: 161, dx: -180, dy: 0, age: 0 });
  for (let n = 0; n < 8; n++) step(s, [0, 0], 1 / 60, ["cat", "cat"]);
  expect(s.players[0].rest).toBe(0);
  expect(s.players[0].near).toBeGreaterThan(0);
  expect(s.players[1].score).toBe(0);
  expect(s.balls[0].skimmed).toBe(true);
});
it("lobs land beyond cover at the original target and hang longer over the lake", () => {
  const toss = (map: number, move = false) => {
    const s = initial(map);
    s.time = 0;
    step(s, [0, 0], 1 / 60, ["cat", "cat"], ["lob"]);
    const flight = s.balls[0].flight!;
    if (move) s.players[1].y += 39;
    for (let n = 0; n < 280; n++) step(s, [0, 0], 1 / 60, ["cat", "cat"]);
    expect(s.players[0].score).toBe(move ? 0 : 1);
    return flight;
  };
  expect(toss(3)).toBeGreaterThan(toss(0));
  toss(0, true);
});
it("fast throws cost one ball and glide only carries momentum on ice", () => {
  for (const map of [0, 1]) {
    const s = initial(map);
    s.time = 0;
    const p = s.players[0];
    step(s, [2, 0], 1 / 60, ["cat", "cat"], ["fast"]);
    expect(s.balls[0].dx).toBeCloseTo(186 * 1.6);
    expect(p.ammo).toBe(5);
    const x = p.x;
    step(s, [0, 0], 1 / 60, ["cat", "cat"]);
    expect(p.x > x).toBe(map === 1);
  }
});
it("places reachable gifts across all layouts and consumes them once", () => {
  for (const map of fields.keys()) {
    const s = initial(map);
    s.time = 12;
    const tick = () => step(s, [0, 0], 1 / 60, ["cat", "cat"]);
    tick();
    expect(s.gift).toBeTruthy();
    const { x, y } = s.gift!;
    expect(walkable(map, { x, y })).toBe(true);
    const p = s.players[0];
    p.x = x;
    p.y = y;
    tick();
    expect(s.gift).toBeNull();
    expect(p.twin).toBe(7);
    step(s, [0, 0], 1 / 60, ["cat", "cat"], ["auto"]);
    expect(p.ammo).toBe(5);
    expect(s.balls).toHaveLength(2);
    s.time = 30;
    p.x = 36;
    p.y = 147;
    tick();
    expect(s.gift?.type).toBe("speed");
    s.time = 41;
    tick();
    expect(s.gift).toBeNull();
  }
});

import { unlocksBar, award, moves, type Fighter } from "./skills";
it.each(Object.keys(moves) as Fighter[])(
  "automatically spends a full meter once, even with empty hands: %s",
  (id) => {
    const s = initial();
    s.time = 1;
    const p = s.players[0];
    p.ammo = 0;
    const trigger = () => step(s, [0, 0], 1 / 60, [id, "cat"]);
    trigger();
    expect(p.used).toBe(0);
    p.meter = 100;
    trigger();
    expect(p.used).toBe(1);
    expect(p.meter).toBe(0);
    expect(!!(s.balls.length || p.guard || p.rapid || p.boost)).toBe(true);
    expect(snapshot(JSON.parse(JSON.stringify(s)))).toBe(true);
    trigger();
    expect(p.used).toBe(1);
  },
);
it("awards dodges and charges the meter on close calls and hits", () => {
  const s = initial();
  s.time = 1;
  const p = s.players[0];
  for (const y of [161, 161, 147]) {
    s.balls.push({ side: 1, x: 45, y, dx: -180, dy: 0, age: 0 });
    for (let n = 0; n < 35; n++) step(s, [0, 0], 1 / 60, ["cat", "cat"]);
  }
  expect(p.used).toBe(1);
  expect(p.meter).toBe(0);
  expect(p.closes).toBe(2);
  expect(award(s, 0, false)).toContain("神回避");
  expect(s.players[1].meter).toBe(40);
  p.meter = 110;
  expect(snapshot(s)).toBe(false);
});
it("blocks an incoming volley with snow armor and expires", () => {
  const s = initial();
  s.time = 0;
  s.players[1].meter = 100;
  s.balls.push({ x: 361, y: 147, side: 0, age: 0, dx: 120, dy: 0 });
  step(s, [0, 0], 1 / 60, ["bar", "snow"]);
  expect(s.players[0].score).toBe(0);
  expect(s.balls).toHaveLength(0);
  for (let i = 0; i < 160; i++) step(s, [0, 0], 1 / 60, ["bar", "snow"]);
  expect(s.players[1].guard).toBe(0);
});
it("only unlocks the playable bartender for a real solo clear", () => {
  const s = initial(0, false, true);
  s.time = 60;
  expect(unlocksBar(s, false)).toBe(false);
  s.players[0].score = 2;
  expect(award(s, 0, false)).not.toContain("名手");
  expect(unlocksBar(s, true)).toBe(false);
  expect(unlocksBar(s, false)).toBe(true);
  s.boss = false;
  expect(unlocksBar(s, false)).toBe(false);
});
it("breaks a bank for movement and visibility without changing the base layout", () => {
  const s = initial(0, true);
  s.time = 0;
  const p = { x: 90, y: 147 };
  expect(walkable(s, p)).toBe(false);
  for (let i = 0; i < 3; i++) {
    s.balls.push({
      side: 0,
      x: 79,
      y: 147,
      age: 0,
      dx: 186,
      dy: 0,
      fast: true,
    });
    step(s, [0, 0], 1 / 60, ["cat", "cat"]);
  }
  expect(s.hp[0]).toBe(0);
  expect(walkable(s, p)).toBe(true);
  expect(blocked(s, s.players[0], p)).toBe(false);
  expect(walkable(initial(), p)).toBe(false);
  expect(snapshot({ ...s, hp: [-1] })).toBe(false);
});
it("removes cover and refills both players in overtime with a hard stop", () => {
  const s = initial();
  s.time = 59.99;
  step(s, [0, 0], 1 / 60, ["cat", "cat"]);
  s.players[0].ammo = 0;
  for (let i = 0; i < 330; i++) step(s, [0, 0], 1 / 60, ["cat", "cat"]);
  expect(s.players[0].ammo).toBe(6);
  expect(s.hp.some(Boolean)).toBe(false);
  expect(over(s)).toBe(false);
  s.time = 75;
  expect(over(s)).toBe(true);
});
import { bracket } from "./Cup";
it("advances all 3–30 player brackets including byes without duplicate matches", () => {
  for (let n = 3; n <= 30; n++) {
    const players = Array.from({ length: n }, (_, i) => ({
      id: String(i),
      name: String(i),
    }));
    const results: string[] = [];
    const losers = new Set<string>();
    for (let j = 0; j < n - 1; j++) {
      const { a, b } = bracket(players, results).pairs[j];
      expect(losers.has(a.id) || losers.has(b.id)).toBe(false);
      results.push(a.id);
      losers.add(b.id);
    }
    expect(bracket(players, results).winner).toEqual(players[0]);
    expect(losers.size).toBe(n - 1);
  }
});

import { rewardForWin } from "./skills";
it("only rewards solo victories on new stages, including shuffled banks", () => {
  for (const map of [5, 6, 5 + maps.length, 6 + maps.length]) {
    const game = initial(map);
    expect(rewardForWin(game, true, false)).toBeNull();
    game.players[0].score = 5;
    expect(rewardForWin(game, true, false)).toBe("royal");
    expect(rewardForWin(game, false, false)).toBeNull();
    expect(rewardForWin(game, true, true)).toBeNull();
  }
});
it("applies the express lane only inside the tracks, and stacks royal and shrine recovery", () => {
  function frame(map: number, y: number, id: Fighter) {
    const state = initial(map),
      p = state.players[0];
    state.time = 0;
    p.rest = 3;
    p.y = y;
    step(state, [2, 0], 1 / 60, [id, "cat"]);
    return [p.x - 36, 3 - p.rest];
  }
  const [distance, rest] = frame(0, 147, "cat");
  expect(frame(5, 147, "cat")[0]).toBeCloseTo(distance * 1.4);
  expect(frame(5, 90, "cat")[0]).toBeCloseTo(distance);
  expect(frame(6, 147, "royal")[1]).toBeCloseTo(rest * 1.5 * 1.25, 5);
});
it("runs both demo players on separate controllers", () => {
  const s = initial(5),
    left = createCpu("normal", 0),
    right = createCpu("hard", 1);
  s.time = 0;
  for (let i = 0; i < 720 && !over(s); i++)
    step(s, [left(s), right(s)], 1 / 60, ["royal", "toast"]);
  for (const p of s.players) expect(p.shots).toBeGreaterThan(0);
  expect(snapshot(s)).toBe(true);
});
it("auto triggers both sides without spending snowballs, but never during pause or intro", () => {
  const s = initial();
  for (const p of s.players) p.meter = 100;
  const tick = () => step(s, [0, 0], 1 / 60, ["santa", "snow"]);
  tick();
  expect(s.players.map((p) => p.used)).toEqual([0, 0]);
  s.time = 0;
  s.pausedBy = 1;
  tick();
  expect(s.players.map((p) => p.used)).toEqual([0, 0]);
  s.pausedBy = -1;
  tick();
  tick();
  expect(s.players.map((p) => [p.used, p.ammo, p.meter])).toEqual([
    [1, 6, 0],
    [1, 6, 0],
  ]);
  expect(s.players[1].guard).toBeGreaterThan(0);
  expect(s.balls).toHaveLength(3);
  expect(snapshot(s)).toBe(true);
});
it("keeps boss attacks independent and permits automatic close range lobs on the wire", () => {
  const s = initial(0, false, true);
  s.time = 0;
  s.players[1].meter = 100;
  step(s, [0, 0], 1 / 60, ["cat", "snow"]);
  expect(s.players[1].used).toBe(0);
  const close = initial();
  close.time = 0;
  close.players[1].x = 62;
  close.players[0].meter = 100;
  step(close, [0, 0], 1 / 60, ["rabbit", "cat"]);
  expect(close.balls[0].special).toBe(true);
  expect(snapshot(close)).toBe(true);
});

import { canEnter } from "./events";
function idleFrames(s: ReturnType<typeof initial>, count = 1) {
  for (let i = 0; i < count; i++) step(s, [0, 0], 1 / 60, ["cat", "snow"]);
}
it("keeps the regulars out of the default boss match, including the final seconds", () => {
  const s = initial(0, false, true);
  s.time = 0;
  idleFrames(s, 59 * 60);
  expect(s.rounds).toBe(0);
  expect(s.guestBall).toBeNull();
  expect(s.players.map((p) => p.score)).toEqual([0, 0]);
});
it.each([0, 1])(
  "regular %i throws a distinct prop that can hit either side",
  (n) => {
    for (const swap of [false, true]) {
      const s = initial(0, false, true);
      s.guests = true;
      s.time = 3.99;
      s.rounds = n;
      idleFrames(s);
      expect(s.guestBall).toMatchObject({
        prop: n ? "basketball" : "mic",
        x: s.players[n].x,
        y: s.players[n].y,
      });
      s.pausedBy = 0;
      idleFrames(s, 80);
      expect(s.guestBall).toBeTruthy();
      s.pausedBy = -1;
      if (swap) s.players.reverse();
      idleFrames(s, 80);
      expect(s.guestBall).toBeNull();
      expect(s.players[swap ? n : 1 - n]).toMatchObject({ score: 1, hits: 0 });
      expect(s.players[swap ? 1 - n : n].score).toBe(0);
    }
  },
);
it.each(["guard", "dodge", "tie", "transition"])(
  "guest landing respects %s",
  (mode) => {
    const s = initial(0, false, true);
    s.guests = true;
    s.time = 3.99;
    idleFrames(s);
    if (mode === "guard") s.players[0].guard = 2;
    if (mode === "dodge") s.guestBall!.x = 200;
    if (mode === "tie") Object.assign(s.guestBall!, { x: 200, y: 147 });
    if (mode === "tie")
      s.players.forEach((p, i) =>
        Object.assign(p, { x: 185 + 30 * i, y: 147 }),
      );
    if (mode === "transition") s.players[0].score = 3;
    idleFrames(s, 80);
    expect(s.guestBall).toBeNull();
    expect(s.players.map((p) => p.score)).toEqual([
      mode === "transition" ? 3 : 0,
      0,
    ]);
  },
);
it("train and ice openings block entry", () => {
  const s = initial(5);
  s.time = 7.24;
  expect(canEnter(s, { x: 200, y: 124 }, { x: 200, y: 126 })).toBe(false);
  s.balls.push({ x: 200, y: 147, dx: 30, dy: 0, age: 0, side: 0 });
  idleFrames(s);
  expect(s.balls).toHaveLength(0);
  const ice = initial(1);
  ice.time = 6.5;
  expect(canEnter(ice, { x: 114, y: 147 }, { x: 116, y: 147 })).toBe(false);
});
it("gates latch, springs refill, shrine charms are consumed", () => {
  const s = initial(3);
  s.time = 1;
  Object.assign(s.players[0], { x: 36, y: 90 });
  idleFrames(s, 2);
  expect(s.players[0]).toMatchObject({ x: 364, y: 204 });
  const pool = initial(4);
  pool.time = 1;
  Object.assign(pool.players[0], { x: 12, y: 105, ammo: 0 });
  idleFrames(pool, 40);
  expect(pool.players[0].meter).toBeGreaterThanOrEqual(5);
  expect(pool.players[0].ammo).toBeGreaterThan(0);
  const shrine = initial(6);
  shrine.time = 5.99;
  idleFrames(shrine);
  expect(shrine.charm).toEqual({ x: 200, y: 76 });
  expect(snapshot(shrine)).toBe(true);
  Object.assign(shrine.players[0], shrine.charm);
  idleFrames(shrine);
  expect(shrine.charm).toBeNull();
});
it("fir snow is telegraphed and avoidable", () => {
  const s = initial(2);
  s.time = 4.49;
  idleFrames(s);
  expect(s.falls).toHaveLength(2);
  s.players[1].y += 50;
  idleFrames(s, 92);
  expect(s.players[0].stun).toBeGreaterThan(0);
  expect(s.players[1].stun).toBe(0);
});

it.each(["auto", "fast"] as const)(
  "registers a grazing %s throw between ticks",
  (tap) => {
    const s = initial();
    s.time = 1;
    s.hp.fill(0);
    const [a, b] = s.players;
    b.x = a.x + 101.68;
    step(s, [0, 0], 1 / 60, ["cat", "cat"], [tap]);
    b.y += 11.9;
    for (let i = 0; i < 45; i++) step(s, [0, 0], 1 / 60, ["cat", "cat"]);
    expect(a.score).toBe(1);
    expect(b.closes).toBe(0);
  },
);

it.each([11.9, 12, 16.95, 17])(
  "checks relative dash motion at offset %f",
  (offset) => {
    const s = initial();
    s.time = 1;
    const [a, b] = s.players;
    b.x = 200;
    const travel = 297.6 / 60;
    s.balls.push({
      x: b.x - (travel + 238 / 60) / 2,
      y: b.y + offset,
      side: 0,
      age: 0.1,
      dx: 297.6,
      dy: 0,
      fast: true,
    });
    step(s, [0, 33], 1 / 60, ["cat", "cat"]);
    expect(b.x).toBeLessThan(200);
    expect(a.score).toBe(offset < 12 ? 1 : 0);
    expect(b.closes).toBe(offset >= 12 && offset < 17 ? 1 : 0);
  },
);

it.each([88, 91])(
  "resolves the first contact at a bank corner with target x=%i",
  (x) => {
    const s = initial();
    s.time = 1;
    Object.assign(s.players[1], { x, y: 104 });
    expect(walkable(s, s.players[1])).toBe(true);
    // At y=110 the bank starts at x=80. The player's circle starts at x - sqrt(108).
    s.balls.push({
      x: 76,
      y: 110,
      side: 0,
      age: 0.1,
      dx: 297.6,
      dy: 0,
      fast: true,
    });
    step(s, [0, 0], 1 / 60, ["cat", "cat"]);
    expect(s.players[0].score).toBe(x === 88 ? 1 : 0);
    expect(s.hp[0]).toBe(x === 88 ? 5 : 3);
    expect(s.balls).toHaveLength(0);
  },
);

it("does not sweep the gap between warp gates", () => {
  const s = initial(3);
  s.time = 1;
  s.hp.fill(0);
  Object.assign(s.players[1], { x: 36, y: 90 });
  s.balls.push({
    x: 198,
    y: 147,
    side: 0,
    age: 0.1,
    dx: 297.6,
    dy: 0,
    fast: true,
  });
  step(s, [0, 0], 1 / 60, ["cat", "cat"]);
  expect(s.players[1].x).toBe(364);
  expect(s.players[0].score + s.players[1].closes).toBe(0);
});

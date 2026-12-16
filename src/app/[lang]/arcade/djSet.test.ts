import { djUnlocked, restore, unlockAfter } from "./ledger";
import { expect, it } from "vitest";
import { Shift } from "./game";
import { danceFrame, moves, floorPose, DjSet } from "./djSet";

function setup() {
  const s = new Shift();
  s.random = () => 0.6;
  s.floor.club = true;
  s.spawn = Infinity;
  s.floor.nextEvent = Infinity;
  s.night.nextWave = 5;
  s.encore.nextSpecial = Infinity;
  return s;
}
function boss() {
  const s = setup();
  s.floor.tour = true;
  s.floor.leg = 2;
  s.time = 559.99;
  s.boss = 4;
  s.tick(1 / 60, 0, 0);
  s.intro = 0;
  return s;
}
it("only brings the DJ to the club and increases the repertoire through the night", () => {
  const s = setup();
  s.floor.club = false;
  s.time = 13;
  s.tick(1 / 60, 0, 0);
  expect(s.djSet.active).toBe(false);
  s.floor.club = true;
  for (const [t, stage] of [
    [15, 0],
    [121, 1],
    [241, 2],
    [361, 3],
    [481, 4],
  ]) {
    s.time = t;
    s.djSet.tick(s, 1 / 60);
    expect(s.djSet.stage).toBe(stage);
  }
});
it("telegraphs each attack without hurting the player during the warning", () => {
  for (const move of moves) {
    const s = setup();
    s.djSet.start(s, move);
    s.djSet.tick(s, 1 / 60);
    expect(s.hp).toBe(s.maxHp);
    expect(s.djSet.hazards.some((h) => h.live)).toBe(false);
  }
});
it("drops the beat on alternate sides and leaves a central gap", () => {
  const s = setup();
  const set = s.djSet;
  set.start(s, "drop");
  for (let i = 0; i < 3; i++) {
    set.age = (3 + i * 2) * set.beat - 0.005;
    set.tick(s, 0.01);
    expect(set.hazards.filter((h) => h.live).map((h) => h.side)).toEqual(
      [[-1], [1], [-1, 1]][i],
    );
  }
});
it("keeps the cap on the original path, then returns it", () => {
  const s = setup();
  const set = s.djSet;
  set.start(s, "cap");
  s.p.x += 150;
  set.age = 2.24;
  set.tick(s, 0.01);
  expect(set.pose).toBe(4);
  expect(set.hazards[0].x).toBe(set.aim.x);
  set.age = 3.49;
  set.tick(s, 0.02);
  expect(set.hazards).toHaveLength(0);
});
it("lands the shot at the locked target, respects invulnerability and ends a run", () => {
  const s = setup();
  const set = s.djSet;
  set.start(s, "shot");
  set.age = 2.09;
  set.tick(s, 0.02);
  expect(s.hp).toBe(88);
  set.tick(s, 0.01);
  expect(s.hp).toBe(88);
  s.hurt = 0;
  s.hp = 5;
  set.tick(s, 0.01);
  expect(s.mode).toBe("lost");
});
it("cuts the music before a moving bass ring and freezes during a pause or movie cut", () => {
  const s = setup();
  const set = s.djSet;
  set.start(s, "bass");
  set.age = 0.7;
  expect(set.quiet).toBe(true);
  s.mode = "pause";
  s.tick(0.1, 0, 0);
  expect(set.age).toBe(0.7);
  s.encore.cut = 1;
  set.tick(s, 0.1);
  expect(set.age).toBe(0.7);
  s.encore.cut = 0;
  set.age = 2.24;
  s.p = { x: set.origin.x, y: set.origin.y + 140 };
  set.tick(s, 0.01);
  expect(set.quiet).toBe(false);
  expect(s.hp).toBe(88);
});
it("spares the crowd on winning tickets and mixes both attacks in the encore", () => {
  for (const move of ["tickets", "remix"] as const) {
    const s = setup();
    s.random = () => 0;
    const set = s.djSet;
    set.start(s, move);
    set.age = 2.08;
    set.tick(s, 0.02);
    expect(set.hazards.some((h) => h.kind === "tickets")).toBe(
      move === "remix",
    );
    expect(set.hazards.some((h) => h.kind === "drop")).toBe(move === "remix");
  }
});
it("pays out once after the encore and prevents same-frame damage from skipping it", () => {
  const s = boss(),
    g = s.finale!;
  expect(g.hp).toBe(40800);
  expect(s.headliner[0]).toBe("泥酔DJ");
  s.damage(g, 999999);
  s.damage(g, 999999);
  expect(g.hp).toBe(10200);
  expect(s.kills).toBe(0);
  expect(s.vault.drops).toHaveLength(0);
  expect(s.djSet.move).toBe("remix");
  expect(s.headliner[0]).toBe("もう一曲だけ！");
  s.intro = 0;
  s.damage(g, 999999);
  expect(s.kills).toBe(1);
  expect(s.encore.flights[0]?.dj).toBe(true);
  expect(s.vault.drops).toHaveLength(1);
  expect(s.djSet.active).toBe(false);
});
it("still requires players to finish the encore before closing", () => {
  const s = boss();
  s.damage(s.finale!, 999999);
  s.intro = 0;
  s.time = 599.99;
  s.tick(1 / 60, 0, 0);
  expect(s.mode).toBe("lost");
});
it("keeps the DJ entrance clear of the player", () => {
  const s = boss();
  const dj = s.finale!;
  expect(Math.hypot(dj.x - s.p.x, dj.y - s.p.y)).toBeGreaterThanOrEqual(185);
});
it("uses distance for strides and keeps the DJ hatless until the cap returns", () => {
  const set = new DjSet();
  expect([0, 1, 2, 3].map((step) => floorPose(set, step))).toEqual([
    0, 1, 2, 3,
  ]);
  expect(floorPose(set, 3, true)).toBe(1);
  set.move = "cap";
  expect(
    [0.9, 1, 3.49, 3.5].map((t) => {
      set.age = t;
      return floorPose(set, 2);
    }),
  ).toEqual([7, 8, 8, 2]);
  set.miss = true;
  expect(floorPose(set, 2)).toBe(9);
});

it("swings left and right on the two drop hits and respects reduced motion", () => {
  const set = new DjSet();
  set.age = 3 * set.beat;
  expect(floorPose(set, 0)).toBe(22);
  set.age = 5 * set.beat;
  expect(floorPose(set, 0)).toBe(18);
  expect(floorPose(set, 0, true)).toBe(16);
  set.age = 9 * set.beat;
  expect(floorPose(set, 0)).toBe(0);
  expect(Array.from({ length: 9 }, (_, i) => danceFrame(i / 2, false))).toEqual(
    [16, 17, 18, 19, 20, 21, 22, 23, 16],
  );
});
it("unlocks DJ with tour and recognises existing club clears", () => {
  expect(djUnlocked(restore(null))).toBe(false);
  expect(djUnlocked(restore({ unlocked: 2 }))).toBe(false);
  expect(djUnlocked(restore({ unlocked: unlockAfter(2, "club") }))).toBe(true);
  expect(djUnlocked(restore({ unlocked: 3 }))).toBe(true);
});
it("only DJ sends a piercing cap every fourth volley and catches it after moving", () => {
  for (const id of ["manager", "dj"] as const) {
    const s = new Shift(0, id);
    s.time = 2;
    s.spawn = Infinity;
    s.random = () => 0.6;
    s.street = true;
    s.add(0);
    s.add(0);
    for (const [i, g] of s.guests.entries())
      Object.assign(g, {
        x: s.p.x + 90 + 60 * i,
        y: s.p.y,
        hp: 10000,
        max: 10000,
        speed: 0,
      });
    s.volleys = 2;
    s.tick(1 / 60, 0, 0);
    expect(s.cap).toBeUndefined();
    s.cool = 0;
    s.tick(1 / 60, 0, 0);
    if (id === "manager") {
      expect(s.cap).toBeUndefined();
      continue;
    }
    expect(s.cap).toBeDefined();
    s.cool = 10;
    for (let i = 0; i < 22; i++) s.tick(1 / 60, -1, 0, true);
    expect(s.cap?.struck.size).toBe(2);
    for (let i = 0; i < 23; i++) s.tick(1 / 60, 0, 0, true);
    expect(s.cap?.struck.size).toBe(2);
    expect(s.cap!.x).toBeLessThan(s.cap!.start.x);
    for (let i = 0; i < 6; i++) s.tick(1 / 60, 0, 0, true);
    expect(s.cap).toBeUndefined();
  }
});

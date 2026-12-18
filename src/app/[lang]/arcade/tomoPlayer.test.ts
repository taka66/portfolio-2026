import { roomFrame } from "./tomoNightArt";
import { expect, it } from "vitest";
import { heroes, isHero } from "@/lib/sales";
import { Shift, tomoSource } from "./game";
import { restore, tomoUnlocked, unlockAfter, mergeBestKOs } from "./ledger";
import {
  host,
  wheel,
  climb,
  retort,
  room,
  bikeRush,
  rethink,
  guitar,
  quickSake,
  sakeTalk,
  striker,
  tomoPaths,
} from "./tomoPlayer";
import { superRecipe } from "./ultimate";

function setup() {
  const s = new Shift(0, "tomo");
  s.equipStarter();
  s.random = () => 0.8;
  s.spawn = Infinity;
  s.time = 1;
  return s;
}
function guest(s: Shift, dx: number, kind = 0) {
  s.add(kind, 0);
  return Object.assign(s.guests.at(-1)!, {
    x: s.p.x + dx,
    y: s.p.y,
    hp: 5000,
    max: 5000,
    speed: 0,
    r: 10,
  });
}

it("uses stage three progress including old saves, never a count of bar wins", () => {
  const club = unlockAfter(unlockAfter(0, "bar"), "street");
  expect(tomoUnlocked(restore({ unlocked: club, clears: 30 }))).toBe(false);
  expect(tomoUnlocked(restore({ unlocked: unlockAfter(club, "street") }))).toBe(
    false,
  );
  expect(tomoUnlocked(restore({ unlocked: unlockAfter(club, "club") }))).toBe(
    true,
  );
  expect(tomoUnlocked(restore({ unlocked: 3 }))).toBe(true);
  expect(isHero("tomo")).toBe(true);
  expect(mergeBestKOs({ club: { tomo: 10 } }, { bar: { tomo: 4 } })).toEqual({
    club: { tomo: 10 },
    bar: { tomo: 4 },
  });
});

it("starts with quick sake, keeps skills exclusive and offers three paths", () => {
  const s = setup();
  expect(s.upgrades[quickSake]).toBe(1);
  expect(s.recipeBook).toContain(superRecipe(s));
  for (const id of heroes.filter((h) => h !== "tomo"))
    expect(new Shift(0, id).available([]).every((n) => n < quickSake || n > room)).toBe(
      true,
    );
  guest(s, 80);
  s.tick(1 / 60, 0, 0);
  expect(s.shots.some((b) => b.basic === "sake")).toBe(true);
  s.level = 4;
  s.xp = s.need;
  s.tick(1 / 60, 0, 0);
  expect(s.choices).toEqual(tomoPaths.map((p) => p.id));
  s.pick(guitar);
  expect(s.tomoPlayer.path?.key).toBe("live");
  s.upgrade(quickSake);
  s.upgrade(guitar);
  expect(s.spotlight.superMove.ready(s)).toBe(true);
});

it("strums near Tomo, shoots at distance and stuns regulars with sake trivia", () => {
  const s = setup(),
    close = guest(s, 50),
    far = guest(s, 250);
  for (const id of [guitar, striker, sakeTalk]) s.upgrade(id);
  const tick = () => s.tomoPlayer.tick(s, tomoSource);
  tick();
  expect(close.hp).toBeLessThan(5000);
  expect(far.hp).toBe(5000);
  s.time += 1;
  tick();
  s.time += 0.51;
  tick();
  expect(far.hp).toBeLessThan(5000);
  expect(close.dazed).toBeGreaterThan(0.55);
});

it("duels Megu on schedule and applies only the winning boost for ten seconds", () => {
  const s = setup(),
    base = s.power;
  s.random = () => 0.1;
  s.time = 12;
  s.tick(1 / 60, 0, 0);
  expect(s.tomoDuel?.tomo.view(s.time)?.done).toBe(false);
  expect(s.power).toBe(base);
  s.time += 1.25;
  s.tick(1 / 60, 0, 0);
  expect(s.power).toBeCloseTo(base * 1.3);
  s.time += 10;
  expect(s.power).toBe(base);
});

it("offers both Tomo skills after the path choice and caps each at three", () => {
  for (const [level, id] of [
    [7, bikeRush],
    [8, rethink],
  ]) {
    const s = setup();
    s.tomoPlayer.path = tomoPaths[0];
    s.level = level;
    s.offer();
    expect(s.choices).toContain(id);
    for (let i = 0; i < 3; i++) s.upgrade(id);
    expect(s.available([])).not.toContain(id);
  }
});

it("only rushes in motion near guests, hits once per pass and crashes once", () => {
  const s = setup(),
    player = s.tomoPlayer;
  s.upgrade(bikeRush);
  player.ride(s, true);
  expect(s.hurt).toBe(0);
  const a = guest(s, 20);
  player.ride(s, false);
  expect(s.hurt).toBe(0);
  player.ride(s, true);
  expect(s.hurt).toBeGreaterThan(0);
  s.time += 0.3;
  expect(player.ride(s, true)).toBeGreaterThan(1);
  expect(player.ride(s, false)).toBe(1);
  player.tick(s, tomoSource);
  const pass = a.hp;
  expect(pass).toBeLessThan(5000);
  player.tick(s, tomoSource);
  expect(a.hp).toBe(pass);
  s.time += 1;
  player.tick(s, tomoSource);
  const crash = a.hp;
  expect(crash).toBeLessThan(pass);
  player.tick(s, tomoSource);
  expect(a.hp).toBe(crash);
  expect(s.totals[tomoSource + 4]).toBeGreaterThan(0);
});

it("blocks the triggering hit, protects briefly, then recharges", () => {
  const s = setup(),
    hp = s.hp;
  s.upgrade(rethink);
  s.takeHit(1000, 0.5, 0);
  expect(s.hp).toBe(hp);
  expect(s.hurt).toBeCloseTo(1.6);
  s.time += 1;
  s.takeHit(10, 0.5, 0);
  expect(s.hp).toBe(hp);
  s.time += 1;
  s.takeHit(10, 0.5, 0);
  expect(s.hp).toBe(hp - 10);
  s.time += 16;
  s.upgrade(rethink);
  s.takeHit(10, 0.5, 0);
  expect(s.hp).toBe(hp - 10);
  expect(s.hurt).toBeCloseTo(2);
});

it("offers the night skills in order and removes the room after one pick", () => {
  [host, wheel, climb, retort, room].forEach((id, i) => {
    const s = setup();
    s.tomoPlayer.path = tomoPaths[0];
    s.level = i + 9;
    s.offer();
    expect(s.choices).toContain(id);
    s.upgrade(id);
    expect(s.available([]).includes(id)).toBe(id !== room);
  });
});
it("pops one tower and hits multiple nearby guests", () => {
  const s = setup(),
    tick = () => s.tomoPlayer.tick(s, tomoSource);
  s.upgrade(host);
  const a = guest(s, 60),
    b = guest(s, -56);
  tick();
  expect(a.hp).toBe(5000);
  s.time += 0.9;
  tick();
  expect(a.hp).toBeLessThan(5000);
  expect(b.hp).toBe(a.hp);
  const hp = a.hp;
  tick();
  expect(a.hp).toBe(hp);
});
it("serves one drink and one volley, then loses keys and wallet at full spirit", () => {
  const s = setup(),
    tick = () => s.tomoPlayer.tick(s, tomoSource);
  s.upgrade(wheel);
  guest(s, 90);
  s.spotlight.charge = 80;
  tick();
  s.time += 0.61;
  tick();
  tick();
  expect(s.shots.filter((b) => b.tequila)).toHaveLength(8);
  expect(s.spotlight.charge).toBe(100);
  s.spotlight.tick(s);
  expect(s.spotlight.active).toBe(true);
  expect(s.tomoPlayer.lostAt).toBe(s.time);
});
it("slaps the nearest guest once without launching a projectile", () => {
  const s = setup();
  s.upgrade(retort);
  const a = guest(s, -25),
    b = guest(s, 40);
  s.tomoPlayer.tick(s, tomoSource);
  expect(a.dazed).toBeGreaterThan(0);
  expect(a.hp).toBeLessThan(5000);
  expect(b.hp).toBe(5000);
  expect(s.shots).toHaveLength(0);
});
it("dives only from a wall and lands at the marked guest", () => {
  const s = setup();
  s.upgrade(climb);
  const a = guest(s, 90);
  s.tomoPlayer.tick(s, tomoSource);
  expect(s.tomoPlayer.jump).toBeUndefined();
  s.p.x = 38;
  a.x = 125;
  s.tomoPlayer.tick(s, tomoSource);
  expect(s.tomoPlayer.jump).toBeDefined();
  for (let i = 0; i < 20; i++) s.tick(0.02, 0, 0);
  expect(s.p.x).toBeCloseTo(15);
  for (let i = 0; i < 38; i++) s.tick(0.02, 0, 0);
  expect(s.tomoPlayer.jump).toBeUndefined();
  expect(a.hp).toBeLessThan(5000);
  expect(s.p.x).toBeCloseTo(125);
});
it("freezes combat during the visit and grants a single timed boost per run", () => {
  const s = setup();
  guest(s, 150);
  s.upgrade(room);
  const base = s.power;
  for (let i = 0; i < 80; i++) s.tick(0.05, 1, 0);
  expect(s.time).toBe(1);
  s.tick(0.05, 0, 0);
  expect(s.power).toBeCloseTo(base * 1.8);
  s.time += 21;
  s.tick(0.01, 1, 0);
  expect(s.power).toBeCloseTo(base);
  expect(s.time).toBeGreaterThan(22);
  expect(setup().tomoPlayer.roomAge).toBe(-1);
});

it("opens the door and plays two complete rallies and drinks before collapsing", () => {
  const changes: number[] = [];
  for (let i = 0; i < 240; i++) {
    const pose = roomFrame(i / 60);
    if (pose !== changes.at(-1)) changes.push(pose);
  }
  const rally = [0, 1, 2, 3, 4, 5, 4, 6];
  expect(changes).toEqual([
    8,
    9,
    10,
    11,
    12,
    13,
    14,
    15,
    ...rally,
    ...rally,
    7,
  ]);
});

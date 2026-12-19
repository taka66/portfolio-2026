import { it, expect } from "vitest";
import { Shift } from "./game";
import {
  munePaths,
  ingredients,
  riff,
  stir,
  vintage,
  mv,
  chai,
  levitate,
  muneSource,
} from "./mune";

function setup() {
  const s = new Shift();
  s.random = () => 0.6;
  s.street = true;
  s.add(0);
  const target = Object.assign(s.guests[0], {
    x: s.p.x + 80,
    y: s.p.y,
    hp: 2000,
    max: 2000,
    speed: 0,
  });
  return { s, target };
}
function advance(s: Shift, n: number) {
  for (let i = 0; i < n; i++) {
    s.time += 1 / 60;
    s.mune.tick(s, 1 / 60);
  }
}
it("features Mune's skills at their featured levels and keeps them exclusive", () => {
  for (const [id, level] of [
    [riff, 3],
    [chai, 4],
    [stir, 5],
    [vintage, 7],
    [mv, 8],
    [levitate, 10],
  ]) {
    const s = new Shift();
    s.level = level;
    s.offer();
    expect(s.choices).toContain(id);
    for (const hero of ["dj", "staff", "asa", "kawa"] as const)
      expect(new Shift(0, hero).available([])).not.toContain(id);
    for (let j = 0; j < 5; j++) s.upgrade(id);
    expect(s.available([])).not.toContain(id);
  }
});
it("hits once per beat with a double finish and leaves distant guests alone", () => {
  const { s, target } = setup();
  s.upgrade(riff);
  const far = { ...target, x: s.p.x + 220 };
  s.guests.push(far);
  advance(s, 15);
  const first = 2000 - target.hp;
  expect(first).toBeGreaterThan(0);
  advance(s, 15);
  expect(2000 - target.hp).toBe(first * 2);
  advance(s, 30);
  expect(s.totals[muneSource]).toBe(2 * first + Math.round(s.power * 1.08));
  expect(far.hp).toBe(2000);
});
it("pulls regular guests and deals five ticks without displacing or stunning the boss", () => {
  const { s, target } = setup();
  s.upgrade(stir);
  const boss = { ...target, kind: 4, x: target.x + 24 },
    other = { ...target, x: target.x + 44 };
  s.guests.push(boss, other);
  advance(s, 10);
  expect(other.x).toBeLessThan(target.x + 44);
  expect(other.dazed).toBeGreaterThan(0);
  advance(s, 100);
  expect(boss.x).toBe(target.x + 24);
  expect(boss.dazed).toBe(0);
  expect(2000 - boss.hp).toBe(Math.round(0.37 * s.power) * 5);
  expect(s.mune.wind).toBeUndefined();
  expect(s.totals[muneSource + 1]).toBeGreaterThan(0);
});
it("stagger casts so each has its own animation window", () => {
  const { s } = setup();
  s.upgrade(riff);
  s.upgrade(stir);
  advance(s, 6);
  expect(s.mune.pose(s.time, false)).toBeLessThan(4);
  advance(s, 53);
  expect(s.mune.pose(s.time, false)).toBeGreaterThanOrEqual(4);
});

it("drives on input, more slowly than a bike, and leaves damaging exhaust behind", () => {
  const { s, target } = setup();
  s.upgrade(vintage);
  s.time = 1;
  s.cool = s.spawn = 20;
  const x = s.p.x;
  s.tick(1 / 60, 0, 0);
  expect(s.mune.car.riding).toBe(false);
  for (let i = 0; i < 18; i++) s.tick(1 / 60, 1, 0);
  expect(s.p.x - x).toBeCloseTo(0.3 * s.hero.speed * 1.35);
  expect(s.mune.car.riding).toBe(true);
  expect(target.hp).toBeLessThan(2000);
  const puff = s.mune.car.fumes[0];
  expect(puff.x).toBeLessThan(s.p.x);
  const follower = { ...target, x: puff.x - 24, y: puff.y, hp: 2000 };
  s.guests.push(follower);
  s.tick(1 / 60, 1, 0);
  expect(follower.hp).toBeLessThan(2000);
  const hp = follower.hp;
  s.tick(1 / 60, 1, 0);
  expect(follower.hp).toBe(hp);
  expect(s.totals[muneSource + 2]).toBeGreaterThan(0);
  for (let frame = 0; frame < 240; frame++) s.tick(1 / 60, 1, 0);
  s.tick(1 / 60, 1, 0);
  expect(s.mune.car.fumes).toHaveLength(0);
  expect(s.mune.car.riding).toBe(false);
  expect(s.hp).toBe(s.maxHp);
});
it("rolls once per ride, warns, then damages the driver and nearby guests only once", () => {
  const { s, target } = setup();
  s.upgrade(vintage);
  s.time = 1;
  s.spawn = s.cool = 20;
  s.random = () => 0.05;
  s.tick(1 / 60, 1, 0);
  const far = { ...target, x: s.p.x + 220 };
  s.guests.push(far);
  s.time = s.mune.car.trouble - 0.3;
  s.tick(1 / 60, 0, 0);
  expect(s.mune.car.riding).toBe(true);
  expect(s.hp).toBe(s.maxHp);
  s.cleanChain = 6;
  s.time = s.mune.car.trouble;
  s.tick(1 / 60, 0, 0);
  expect(s.mune.car.riding).toBe(false);
  expect(s.hp).toBe(s.maxHp - 10);
  expect(s.cleanChain).toBe(0);
  expect(target.hp).toBeLessThan(2000);
  expect(far.hp).toBe(2000);
  s.tick(1 / 60, 1, 0);
  expect(s.hp).toBe(s.maxHp - 10);
});

it("cycles through both strides and passing poses, then settles to idle", () => {
  const { s } = setup();
  const frame = () => s.mune.body(s, false).frame;
  expect(frame()).toBe(4);
  s.moving = true;
  for (let i = 0; i < 8; i++) {
    s.stride = ((i + 0.1) * Math.PI) / 2;
    expect(frame()).toBe(i % 4);
    expect(s.mune.body(s, true).frame).toBe(4);
  }
  s.hurt = 0.78;
  expect(frame()).toBe(7);
  s.hurt = 0;
  s.moving = false;
  expect(frame()).toBe(4);
});

it("keeps a backwards throw facing the target until release without reversing travel", () => {
  const { s, target } = setup();
  s.time = 1;
  s.spawn = 20;
  s.cool = 0.04;
  target.x = s.p.x - 85;
  expect(s.mune.body(s, false)).toEqual({ frame: 5, face: -1 });
  for (let i = 0; i < 10; i++) {
    s.tick(1 / 60, 1, 0);
    expect(s.face).toBe(1);
    if (i >= 2) expect(s.mune.body(s, false)).toEqual({ frame: 6, face: -1 });
  }
  for (let i = 0; i < 5; i++) s.tick(1 / 60, 1, 0);
  expect(s.mune.body(s, false).face).toBe(1);
  expect(s.mune.body(s, false).frame).toBeLessThan(4);
});

it("does not turn the car around to auto-fire at a following guest", () => {
  const { s, target } = setup();
  target.x = s.p.x - 100;
  s.time = 1;
  s.upgrade(vintage);
  s.tick(1 / 60, 1, 0);
  expect(s.mune.car.riding).toBe(true);
  expect(s.mune.throwFace).toBe(-1);
  expect(s.face).toBe(1);
});

it("releases the throw pose even between fast late-game volleys", () => {
  const { s } = setup();
  s.time = 540;
  s.fever = 1;
  s.upgrades[1] = 5;
  s.tick(1 / 60, 0, 0);
  expect(s.throwing).toBeGreaterThan(0);
  expect(s.throwing).toBeLessThan(s.cool);
  const frames = new Set<number>();
  for (let i = 0; i < 24; i++) {
    frames.add(s.mune.body(s, false).frame);
    s.tick(1 / 60, 0, 0);
  }
  expect(frames.has(5)).toBe(true);
  expect(frames.has(6)).toBe(true);
});

it("films a stationary duet with alternating beats and a two-wave finale", () => {
  const { s, target } = setup();
  const sounds: string[] = [];
  s.sound = (id) => sounds.push(id);
  s.upgrade(mv);
  advance(s, 1);
  const stage = s.mune.stage!;
  expect(s.mune.pulses[0].x).toBeLessThan(stage.x);
  s.p.x -= 200;
  advance(s, 31);
  expect(s.mune.pulses[0].x).toBeGreaterThan(stage.x);
  advance(s, 180);
  expect(s.mune.pulses).toHaveLength(2);
  expect(s.mune.stage).toBe(stage);
  advance(s, 32);
  expect(s.mune.stage).toBeUndefined();
  expect(s.mune.pulses).toHaveLength(0);
  expect(sounds.filter((id) => id.startsWith("mv"))).toEqual([
    "mvRhythm",
    "mvLead",
    "mvRhythm",
    "mvLead",
    "mvRhythm",
    "mvLead",
    "mvRhythm",
    "mvEnd",
  ]);
  expect(s.totals[muneSource + 3]).toBe(2000 - target.hp);
  expect(s.totals[muneSource + 3]).toBeGreaterThan(0);
  expect(s.totals[muneSource]).toBe(0);
});
it("offers a free Mune path before the level five upgrade", () => {
  for (const path of munePaths) {
    const { s } = setup();
    s.level = 4;
    s.xp = s.need;
    s.tick(1 / 60, 0, 0);
    expect(s.choices).toEqual([mv, stir, vintage]);
    expect(s.canRedraw).toBe(false);
    s.pick(path.id);
    expect(s.mune.path).toBe(path);
    const start = s.time;
    const first = munePaths.indexOf(path) * 4;
    s.mune.transform(path.id, start + 0.1);
    expect(
      [0, 0.13, 0.25, 0.37, 0.49].map((dt) =>
        s.mune.transformFrame(start + dt, false),
      ),
    ).toEqual([first, first + 1, first + 2, first + 3, undefined]);
    expect(s.mune.transformFrame(start, true)).toBeUndefined();
    s.mune.transform(path.id, start + 2);
    expect(s.mune.transformFrame(start + 2, false)).toBe(first);
    expect(s.upgrades[path.id]).toBe(1);
    expect(s.mode).toBe("pick");
    s.pick(s.choices[0]);
    expect(s.mode).toBe("play");
  }
});
it("counts only living guests in front and saves a five-person take for the finale", () => {
  const { s, target } = setup();
  s.mune.path = munePaths[0];
  s.upgrades[mv] = 1;
  s.face = 1;
  for (let i = 0; i < 4; i++)
    s.guests.push({ ...target, x: target.x + i * 10 });
  s.guests.push({ ...target, y: target.y + 90 }, { ...target, hp: 0 });
  advance(s, 1);
  expect(s.mune.framed).toBe(5);
  expect(s.mune.pulses[0].gain).toBe(2);
  s.face = -1;
  advance(s, 32);
  expect(s.mune.framed).toBe(0);
  expect(s.mune.bestShot).toBe(5);
  advance(s, 185);
  expect(s.mune.finaleUntil).toBeGreaterThan(s.time);
  advance(s, 30);
  expect(s.mune.stage).toBeUndefined();
});
it("offers missing cocktail ingredients, then stuns, ignites and serves the expanded area", () => {
  const { s, target } = setup();
  s.mune.path = munePaths[1];
  s.upgrades[stir] = 1;
  for (const [i, id] of ingredients.entries()) {
    s.level = 6 + i * 3;
    s.offer();
    expect(s.choices).toContain(id);
    s.pick(id);
  }
  const far = { ...target, x: target.x + 130 };
  s.guests.push(far);
  advance(s, 100);
  expect(far.dazed).toBe(1.5);
  expect(far.burn?.source).toBe(muneSource + 1);
  expect(s.drinks.glasses).toHaveLength(2);
  expect(far.hp).toBeLessThan(2000);
});
it("upgrades the vintage car only on turns and protects the driver after three drifts", () => {
  const { s } = setup();
  s.mune.path = munePaths[2];
  s.upgrades[vintage] = 1;
  s.random = () => 0.04;
  const car = s.mune.car;
  car.drive(s, true, 1);
  function move(t: number, x: number, y: number) {
    s.time = t;
    car.tick(s, x, y, 1, muneSource + 2);
  }
  move(0, 1, 0);
  move(0.1, 1, 0);
  expect(car.mods).toBe(0);
  move(0.2, 0, 1);
  move(0.3, 1, 0);
  expect(car.mods).toBe(1);
  move(1.2, 0, 1);
  move(2.2, 1, 0);
  expect(car.mods).toBe(3);
  move(car.trouble, 1, 0);
  expect(car.riding).toBe(false);
  expect(car.blast).toBeDefined();
  expect(s.hp).toBe(s.maxHp);
});

it.each([1, 2, 3])("brews a stationary chai lure at rank %i", (level) => {
  const { s, target } = setup();
  s.upgrades[chai] = level;
  s.mune.tick(s, 0);
  const pot = s.mune.pot!;
  expect(pot.radius).toBe(160 + level * 40);
  s.p.x += 160;
  target.speed = 70;
  expect(s.mune.scent(target, 0.99)).toBeUndefined();
  expect(s.mune.scent(target, 1)).toBe(pot);
  expect(s.mune.scent({ ...target, kind: 4 }, 1)).toBeUndefined();
  expect(s.mune.scent({ ...target, x: pot.x + pot.radius + 1 }, 1)).toBeUndefined();
  s.time = 1;
  const x = target.x;
  s.tick(1 / 60, 0, 0);
  expect(target.x).toBeLessThan(x);
  s.time = 3 + level;
  const after = target.x;
  s.tick(1 / 60, 0, 0);
  expect(s.mune.pot).toBeUndefined();
  expect(target.x).toBeGreaterThan(after);
  s.time = 13;
  s.mune.tick(s, 0);
  expect(s.mune.pot?.x).toBe(s.p.x);
});

it.each([1, 2, 3])("levitates and strikes every living enemy five times at rank %i", (level) => {
  const { s, target } = setup();
  const far = { ...target, x: 845, y: 530 };
  const dead = { ...target, hp: 0 };
  s.guests.push(far, dead);
  s.upgrades[levitate] = level;
  advance(s, 60);
  expect(target.hp).toBe(2000);
  expect(s.mune.levitation.pose(s.time)).toBe(4);
  expect(s.mune.car.drive(s, true, 1)).toBe(1);
  s.upgrades[mv] = 1;
  advance(s, 180);
  expect(s.mune.stage).toBeUndefined();
  expect(target.hp).toBe(2000 - 5 * Math.round(s.power * (0.15 + level * 0.1)));
  expect(far.hp).toBe(target.hp);
  expect(dead.hp).toBe(0);
  expect(s.totals[muneSource + 5]).toBe(2 * (2000 - target.hp));
  advance(s, 40);
  expect(s.mune.levitation.active(s.time)).toBe(false);
  expect(s.mune.stage).toBeDefined();
});

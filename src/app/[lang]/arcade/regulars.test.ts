import { it, expect } from "vitest";
import { Shift } from "./game";
import { Regular } from "./regulars";
import { extraSkins, type RegularType } from "./guests";
import { restore } from "./ledger";

function encounter(type: RegularType, alternate = false) {
  const s = new Shift();
  s.street = type === "hoodie" || type === "mohawk";
  s.time = 2;
  s.spawn = s.cool = Infinity;
  s.add(2, 0);
  const g = s.guests[0];
  const r = new Regular(type, alternate);
  Object.assign(g, {
    special: r,
    x: s.p.x - 180,
    y: s.p.y,
    skin: [...extraSkins].find(([, name]) => name === type)![0],
    speed: 0,
    hp: 10000,
    max: 10000,
  });
  const run = (n: number) => {
    for (let i = 0; i < n; i++) s.tick(1 / 60, 0, 0, true);
  };
  return { s, g, r, run };
}
it("locks the charge direction during the warning and skids after it", () => {
  const { s, g, r, run } = encounter("hoodie");
  run(46);
  expect(r.action).toBe("brace");
  s.p.y += 100;
  run(77);
  expect(r.action).toBe("brake");
  expect(g.x).toBeGreaterThan(s.p.x);
  expect(s.hp).toBe(s.maxHp);
});
it("drinks and sleeps cross-legged without contact damage", () => {
  const { s, g, r, run } = encounter("hoodie", true);
  s.random = () => 0.1;
  run(112);
  expect(r.action).toBe("sleep");
  Object.assign(g, s.p);
  run(60);
  expect(r.frame(0, false)).toBe(11);
  expect(s.hp).toBe(s.maxHp);
  run(180);
  expect(r.action).toBe("walk");
});
it.each([0, 110])(
  "hits only the marked landing zone, sidestep %i",
  (offset) => {
    const { s, r, run } = encounter("hoodie", true);
    s.random = () => 0.8;
    run(112);
    expect(r.action).toBe("rage");
    s.p.y += offset;
    run(76);
    expect(r.action).toBe("land");
    expect(s.hp).toBe(s.maxHp - (offset ? 0 : 18));
  },
);
it("throws a single returning crest and restores the walk sprite on catch", () => {
  const { s, r, run } = encounter("mohawk");
  run(90);
  expect(r.frame(0, false)).toBe(6);
  expect(r.shots).toHaveLength(1);
  run(70);
  expect(r.frame(0, false)).toBe(7);
  run(24);
  expect(r.shots).toHaveLength(0);
  expect(r.action).toBe("walk");
  expect(s.hp).toBe(s.maxHp - 13);
});
it("fires three diverging notes once after the strum", () => {
  const { s, r, run } = encounter("mohawk", true);
  run(94);
  expect(r.shots.map((b) => b.frame)).toEqual([13, 14, 15]);
  expect(r.shots[0].y).toBeLessThan(r.shots[2].y);
  run(65);
  expect(s.hp).toBe(s.maxHp - 9);
});
it("retains both new guest book slots and limits concurrent special guests", () => {
  const s = new Shift();
  s.time = 35;
  s.spawn = 0;
  s.tick(1 / 60, 0, 0);
  const first = s.guests.find((g) => g.special)!;
  expect(first.special?.type).toBe("hoodie");
  s.random = () => 0.5;
  s.time = 60;
  s.tick(1 / 60, 0, 0);
  expect(s.night.waveRemaining).toBeGreaterThan(0);
  s.time = 62;
  s.spawn = 0;
  s.tick(1 / 60, 0, 0);
  expect(s.guests.some((g) => g.special?.type === "mohawk")).toBe(false);
  s.time = 64;
  s.spawn = 0;
  s.tick(1 / 60, 0, 0);
  expect(s.guests.filter((g) => g.special)).toHaveLength(1);
  s.damage(first, 1e6);
  s.spawn = 0;
  s.tick(1 / 60, 0, 0);
  const second = s.guests.find((g) => g.special)!;
  expect(second.special?.type).toBe("mohawk");
  s.time += 1.6;
  s.damage(second, 1e6);
  const record = restore({ seen: s.spotlight.seen, guestKOs: s.guestKOs });
  expect(record.seen).toBe(3 << 12);
  expect(record.guestKOs.slice(12, 14)).toEqual([1, 1]);
});

it("sips wine, points and sends the Maltese out for just one hit", () => {
  const { s, r, run } = encounter("maltese");
  const hp = s.hp;
  run(95);
  expect(r.action).toBe("drink");
  expect(r.frame(0, false)).toBe(5);
  run(55);
  expect(r.action).toBe("point");
  expect(s.hp).toBe(hp);
  run(60);
  expect(r.action).toBe("fetch");
  expect(s.hp).toBe(hp - 12);
  const home = { ...r.dog!.position! };
  s.hurt = 0;
  run(45);
  expect(s.hp).toBe(hp - 12);
  expect(r.action).toBe("walk");
  expect(r.dog!.position!.x).toBeLessThan(home.x);
});
it("lets players sidestep the marked pounce", () => {
  const { s, r, run } = encounter("maltese");
  const hp = s.hp;
  run(150);
  const y = s.p.y;
  s.p.y += 80;
  run(55);
  expect(r.aim.y).toBe(y);
  expect(s.hp).toBe(hp);
});
it.each(["street", "club"])("cycles all regulars exactly once per rotation in %s", venue => {
  const s = new Shift();
  s.street = venue === "street";
  s.floor.club = venue === "club";
  s.night.nextWave = s.cool = s.encore.nextSpecial = Infinity;
  const seen = [];
  for (let i = 0; i <= extraSkins.size; i++) {
    s.guests = [];
    s.time = 35 + i * 27;
    s.spawn = 0;
    s.tick(1 / 60, 0, 0);
    if (s.arrival) {
      s.spawn = Infinity;
      for (let j = 0; j < 480 && s.arrival; j++) s.tick(1/60, 0, 0, true);
    }
    const guests = s.guests.filter(g => g.special);
    expect(guests).toHaveLength(1);
    expect(s.visit).toBeUndefined();
    const guest = guests[0];
    seen.push(guest.special!.type);
    expect(guest.special!.type).toBe(extraSkins.get(guest.skin));
    s.time += 1.6;
    s.damage(guest, 1e6);
    expect(s.guestKOs[guest.role!]).toBe(i === extraSkins.size ? 2 : 1);
  }
  expect(new Set(seen.slice(0, extraSkins.size))).toEqual(new Set(extraSkins.values()));
  expect(seen[extraSkins.size]).toBe(seen[0]);
});

it("drinks, sketches, then hits once when the vinyl figure lands", () => {
  const { s, r, run } = encounter("artist");
  const hp = s.hp;
  run(95);
  expect(r.frame(0, false)).toBe(5);
  run(75);
  expect(r.action).toBe("sketch");
  run(50);
  expect(r.frame(0, false)).toBe(11);
  expect(s.hp).toBe(hp);
  run(80);
  expect(s.hp).toBe(hp - 14);
  s.hurt = 0;
  run(30);
  expect(s.hp).toBe(hp - 14);
  expect(r.action).toBe("walk");
});
it("allows dodging the kick and removes the summon on a venue change", () => {
  const { s, r, run, g } = encounter("artist");
  const hp = s.hp;
  run(220);
  expect(r.action).toBe("summon");
  s.p.y += 70;
  run(80);
  expect(s.hp).toBe(hp);
  s.floor.tour = true;
  s.time = 200;
  s.floor.tick(s);
  expect(s.guests).not.toContain(g);
});

it("locks the dancer's line at the shriek and lets the player dodge all ten steps", () => {
  for (const dodge of [false, true]) {
    const {s, r, run} = encounter("dancer");
    run(100);
    expect(r.action).toBe("drink");
    expect(r.frame(0, false)).toBe(5);
    run(40);
    expect(r.action).toBe("shriek");
    expect(s.hp).toBe(s.maxHp);
    if (dodge) s.p.y -= 110;
    run(40);
    expect(r.action).toBe("dance");
    run(140);
    expect(r.action).toBe("pose");
    expect(s.hp).toBe(s.maxHp - (dodge ? 0 : 8));
    run(50);
    expect(r.action).toBe("walk");
  }
});

it("warns before the hair flip, hits once in range and leaves a recovery window", () => {
  for (const dodge of [false, true]) {
    const { s, g, r, run } = encounter("longhair");
    g.x = s.p.x - 65;
    run(62);
    expect(r.action).toBe("hairFlip");
    expect(r.frame(0, false)).toBe(4);
    if (dodge) s.p.x += 50;
    run(40);
    expect(s.hp).toBe(s.maxHp);
    run(12);
    expect(r.frame(0, false)).toBe(10);
    run(50);
    expect(s.hp).toBe(s.maxHp - (dodge ? 0 : 12));
    expect(r.frame(0, false)).toBe(15);
    run(14);
    expect(r.action).toBe("walk");
  }
});

it("locks the striker's aim at the trap and releases one dodgeable ball from his foot", () => {
  for (const dodge of [false, true]) {
    const { s, g, r, run } = encounter("striker");
    run(88);
    expect(r.action).toBe("shoot");
    expect(r.frame(0, false)).toBe(7);
    if (dodge) s.p.y -= 90;
    run(44);
    expect(r.shots).toHaveLength(0);
    run(5);
    expect(r.shots).toHaveLength(1);
    expect(r.shots[0].x).toBeGreaterThan(g.x + 19);
    expect(r.shots[0].y).toBeGreaterThan(g.y);
    run(60);
    expect(r.action).toBe("walk");
    expect(s.hp).toBe(s.maxHp - (dodge ? 0 : 9));
  }
});

it("locks the heckler's cone, strikes once and pauses to fix his cap", () => {
  for (const offset of [0, 95]) {
    const { s, r, run } = encounter("heckler");
    run(65);
    expect(r.action).toBe("retort");
    s.p.y += offset;
    run(43);
    expect(s.hp).toBe(s.maxHp);
    run(14);
    expect(r.frame(0, false)).toBe(10);
    expect(s.hp).toBe(s.maxHp - (offset ? 0 : 14));
    run(65);
    expect(r.frame(0, false)).toBe(14);
    expect(s.hp).toBe(s.maxHp - (offset ? 0 : 14));
    run(22);
    expect(r.action).toBe("walk");
  }
});

it("Daisuke cooks each dish, winds up and releases a single volley along the warning lines", () => {
  const { s, g, r } = encounter("daisuke");
  for (const [index, count] of [1, 2, 1, 3, 1].entries()) {
    const dish = index % 4;
    r.tick(s, g, 1);
    expect(r.frame(0, false)).toBe(4 + dish);
    const angle = r.angle;
    s.p.y += 100;
    r.tick(s, g, 0.9);
    expect(r.frame(0, true)).toBe(8);
    expect(r.shots).toHaveLength(0);
    r.tick(s, g, 0.4);
    expect(r.frame(0, false)).toBe(9);
    expect(r.shots.map(b => b.angle)).toEqual(r.dish.angles.map(a => angle + a));
    expect(r.shots.map(b => b.frame)).toEqual(Array(count).fill(12 + dish));
    r.tick(s, g, 0.22);
    expect(r.frame(0, false)).toBe(10);
    r.tick(s, g, 0.4);
    expect(r.frame(0, false)).toBe(11);
    r.tick(s, g, 0.25);
    expect(r.action).toBe("walk");
    s.p.y -= 100;
  }
});

it("Daisuke's ramen hits once and never boomerangs back", () => {
  const { s, r, run } = encounter("daisuke");
  run(140);
  expect(r.shots[0].frame).toBe(12);
  run(60);
  expect(s.hp).toBeLessThan(s.maxHp);
  expect(r.shots).toHaveLength(0);
});

it("Rio bows into the mic, then belts the chord before returning to a walk", () => {
  const rio = new Regular("rio");
  rio.action = "chord";
  expect([0, 0.4, 0.68, 0.85, 1.08].map(t => {
    rio.age = t;
    return rio.frame(0, false);
  })).toEqual([9, 8, 10, 11, 10]);
  rio.action = "walk";
  expect(rio.frame(2, false)).toBe(2);
});

it.each([
  ["hoodie", "brace", 0.75, "dash"],
  ["hoodie", "rage", 0.7, "jump"],
  ["mohawk", "windup", 0.65, "throw"],
  ["leopard", "windup", 0.65, "throw"],
  ["maltese", "point", 0.72, "pounce"],
  ["artist", "sketch", 1.32, "summon"],
  ["artist", "summon", 0.78, "flight"],
  ["dancer", "drink", 1.15, "shriek"],
  ["nana", "shriek", 0.6, "dance"],
  ["longhair", "hairFlip", 0.9, "hit"],
  ["heckler", "retort", 0.9, "hit"],
  ["striker", "shoot", 0.85, "shot"],
  ["daisuke", "cook", 1.28, "shot"],
  ["rio", "chord", 0.7, "shot"],
] as const)("shortens %s %s by 30%% only on hard", (type, action, duration, event) => {
  for (const hard of [false, true]) {
    const { s, g, r } = encounter(type);
    s.hard = hard;
    g.x = s.p.x - 50;
    r.enter(action);
    const expected = duration * (hard ? 0.7 : 1);
    let firedAt = Infinity;
    for (let frame = 1; frame <= Math.ceil(expected * 60) + 1; frame++) {
      const hit = r.tick(s, g, 1 / 60);
      const fired = event === "hit" ? !!hit : event === "shot" ? !!r.shots.length :
        event === "flight" ? r.age >= duration : r.action === event;
      if (!fired) continue;
      firedAt = frame / 60;
      break;
    }
    expect(Math.abs(firedAt - expected)).toBeLessThanOrEqual(1 / 60 + 1e-9);
  }
});

it("fires a hard chord once and keeps the original flight speed and attack cycle", () => {
  const { s, g, r } = encounter("rio");
  s.hard = true;
  r.enter("chord");
  const advance = (frames: number) => {
    for (let i = 0; i < frames; i++) r.tick(s, g, 1 / 60);
  };
  advance(30);
  expect(r.shots).toHaveLength(3);
  expect(r.age).toBeCloseTo(0.71);
  advance(6);
  expect(r.shots).toHaveLength(3);
  expect(r.shots[0].age).toBeCloseTo(0.125);
  expect(r.age).toBeCloseTo(0.81);
  advance(67);
  expect(r.action).toBe("walk");
  advance(6);
  expect(r.action).toBe("chord");
});

it("marks each drum beat separately and finishes with a wider cymbal crash", () => {
  const { s, g, r } = encounter("drummer");
  r.tick(s, g, 1.12);
  expect(r.action).toBe("drums");
  expect(r.frame(0, false)).toBe(4);
  s.p.y += 48;
  expect(r.tick(s, g, 0.86)).toBe(0);
  expect(r.frame(0, false)).toBe(5);
  expect(r.aim.y).toBe(s.p.y);
  expect(r.tick(s, g, 0.5)).toBe(9);
  s.p.y -= 48;
  expect(r.tick(s, g, 0.5)).toBe(15);
  expect(r.frame(0, false)).toBe(6);
  expect(r.tick(s, g, 0.1)).toBe(0);
  r.tick(s, g, 0.5);
  r.tick(s, g, 1.2);
  expect(r.action).toBe("windup");
});

it.each([false, true])("locks the wine throw before release and allows a sidestep (hard=%s)", hard => {
  const { s, g, r } = encounter("drummer", true);
  s.hard = hard;
  r.tick(s, g, 1.2);
  const delay = 0.65 * (hard ? 0.7 : 1);
  r.tick(s, g, delay - 0.01);
  expect(r.frame(0, false)).toBe(9);
  expect(r.shots).toHaveLength(0);
  s.p.y += 60;
  r.tick(s, g, 0.02);
  expect(r.frame(0, false)).toBe(10);
  expect(r.shots[0].angle).toBe(0);
  for (let i = 0; i < 50; i++) expect(r.tick(s, g, 1 / 60)).toBe(0);
  expect(r.shots[0].x).toBeGreaterThan(s.p.x);
});

it.each([false, true])("knits a charging cat, two bunnies and a jumping frog in order (hard=%s)", hard => {
  const { s, g, r } = encounter("knitter");
  s.hard = hard;
  const delay = 1.35 * (hard ? 0.7 : 1);
  for (const i of [0, 1, 2]) {
    for (let n = 0; n < 150 && r.action === "walk"; n++) r.tick(s, g, 1/60);
    expect(r.action).toBe("knit");
    r.tick(s, g, delay - 0.01);
    expect(r.frame(0, false)).toBe(8 + i);
    expect(r.shots).toHaveLength(0);
    r.tick(s, g, 0.02);
    expect(r.frame(0, false)).toBe(11);
    if (i === 2) {
      expect(r.action).toBe("frogLeap");
      const flight = 0.76 / (hard ? 1.25 : 1);
      expect(r.tick(s, g, flight - 0.01)).toBe(0);
      expect(r.tick(s, g, 0.02)).toBe(14);
      expect(r.impact?.frame).toBe(14);
    } else {
      expect(r.shots.map(b => b.frame)).toEqual(i ? [13, 13] : [12]);
      let damage = 0;
      for (let frame = 0; frame < 60; frame++) damage += r.tick(s, g, 1/60);
      expect(damage).toBe(i ? 0 : 9);
    }
  }
  expect(r.yarnIndex).toBe(0);
});

it("locks the knitted frog's landing point when knitting begins", () => {
  const { s, g, r } = encounter("knitter");
  r.yarnIndex = 2;
  r.tick(s, g, 1.2);
  const aim = { ...s.p };
  s.p.y += 80;
  r.tick(s, g, 1.36);
  expect(r.aim).toEqual(aim);
  expect(r.tick(s, g, 0.8)).toBe(0);
  expect(r.action).toBe("walk");
});

it("keeps the knitter in profile throughout each stride and turns forward to knit", () => {
  const { r } = encounter("knitter");
  expect([0, 1, 2, 3, 0].map(step => r.frame(step, false))).toEqual([2, 1, 2, 3, 2]);
  expect(r.frame(0, true)).toBe(2);
  r.enter("knit");
  expect(r.frame(1, false)).toBe(4);
  r.enter("throw");
  expect(r.frame(1, false)).toBe(11);
});

it("locks the linebacker at SET and leaves an opening after a missed tackle", () => {
  const { s, g, r, run } = encounter("linebacker", true);
  s.street = true; // Measure the full run without table collisions.
  const calls: string[] = [];
  s.sound = id => calls.push(id);
  const start = g.x;
  run(55);
  expect(r.action).toBe("brace");
  expect(r.frame(0, false)).toBe(4);
  s.p.y += 100;
  run(60);
  expect(r.action).toBe("dash");
  expect(calls.filter(id => id === "set" || id === "hut")).toEqual(["set", "hut"]);
  run(30);
  expect(r.action).toBe("brake");
  expect(g.x - start).toBeCloseTo(300);
  expect(s.hp).toBe(s.maxHp);
  run(55);
  expect(r.action).toBe("walk");
});

it.each([false, true])("hits once with a heavy tackle (hard=%s)", hard => {
  const { s, run } = encounter("linebacker");
  s.hard = hard;
  run(145);
  expect(s.report.hits).toBe(1);
  expect(s.hp).toBe(s.maxHp - (hard ? 44 : 24));
});

it("spawns the linebacker seventh in the bar and keeps normal contact damage", () => {
  const s = new Shift();
  s.time = 191;
  s.cool = s.night.nextWave = s.encore.nextSpecial = Infinity;
  Object.assign(s, { regularIndex: 6, spawn: 0 });
  s.tick(1 / 60, 0, 0, true);
  const g = s.guests.find(g => g.special?.type === "linebacker")!;
  expect(g.skin).toBe(32);
  Object.assign(g, { x: s.p.x, y: s.p.y });
  s.tick(1 / 60, 0, 0, true);
  expect(s.hp).toBe(s.maxHp - 10);
});

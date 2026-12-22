import { lemon } from "./specials";
import { expect, it } from "vitest";
import { heroes } from "@/lib/sales";
import { Shift, caps, menu, chiSource } from "./game";
import {
  laugh,
  shout,
  spear,
  lacrosse,
  soda,
  karaoke,
  wineParty,
  race,
  pilates,
  romance,
  boxer,
  stumbler,
  chiMenu,
  chiPaths,
  drunkMoves,
} from "./chi";
import { playableHeroes, restore } from "./ledger";
import { lead } from "./story";

function setup(skill: number, range = 45) {
  const s = new Shift(0, "chi");
  s.random = () => 0.64;
  s.spawn = Infinity;
  s.time = 1;
  s.add(0, 0);
  const g = Object.assign(s.guests[0], {
    x: s.p.x + range,
    y: s.p.y,
    speed: 0,
    hp: 50000,
    max: 50000,
  });
  s.upgrades[skill] = 1;
  function run(seconds: number) {
    for (let j = 0; j < Math.round(60 * seconds); j++) {
      s.chi.tick(s, chiSource);
      s.time += 1 / 60;
    }
  }
  return { s, g, run };
}
it("registers Chi and reserves every Chi upgrade for her", () => {
  expect(playableHeroes).toContain("chi");
  const s = new Shift(0, "chi");
  s.equipStarter();
  expect(lead(s)).toBe("chi");
  expect(s.upgrades[laugh]).toBe(1);
  expect(menu.slice(laugh, stumbler + 1)).toEqual(chiMenu);
  expect(caps.slice(laugh, stumbler + 1)).toEqual(chiMenu.map(() => 5));
  for (const id of heroes) {
    const pool = new Shift(0, id).available([]);
    for (let i = laugh; i <= stumbler; i++)
      expect(pool.includes(i)).toBe(id === "chi");
  }
});
it("offers the three builds at level five and saves the ten-hit recipe", () => {
  const { s } = setup(laugh);
  s.level = 4;
  s.xp = s.need;
  s.tick(0.016, 0, 0);
  expect(s.choices).toEqual(chiPaths.map((p) => p.id));
  s.pick(wineParty);
  expect(s.chi.path?.key).toBe("party");
  s.upgrades[laugh] = s.upgrades[shout] = 2;
  expect(s.spotlight.superMove.ready(s)).toBe(true);
  expect(s.discoveries).toBeGreaterThan(0);
  expect(restore({ book: s.discoveries }).book).toBe(s.discoveries);
});
it.each([laugh, shout, spear, race, pilates])(
  "lands attack %i exactly once per cast",
  (skill) => {
    const { s, g, run } = setup(skill);
    run(0.55);
    expect(s.totals[chiSource + skill - laugh]).toBeGreaterThan(0);
    const hp = g.hp;
    run(0.3);
    expect(g.hp).toBe(hp);
    if (skill === race || skill === pilates) expect(s.hurt).toBeGreaterThan(0);
  },
);
it.each([lacrosse, soda])(
  "fires %i through the normal shot pipeline",
  (skill) => {
    const { s } = setup(skill, 100);
    for (let j = 0; j < 60; j++) s.tick(1 / 60, 0, 0);
    expect(s.totals[chiSource + skill - laugh]).toBeGreaterThan(0);
    expect(s.totals[chiSource]).toBeGreaterThan(0);
  },
);
it.each([karaoke, romance])("halts guests with %i", (skill) => {
  const { s, g, run } = setup(skill);
  s.hp = 50;
  run(0.7);
  expect(g.dazed).toBeGreaterThan(1);
  if (skill === romance) expect(s.hp).toBeGreaterThan(50);
});
it("raises spirit and heals only once in a wine party", () => {
  const { s, run } = setup(wineParty);
  s.hp = 50;
  s.spotlight.charge = 20;
  run(1.5);
  expect(s.hp).toBe(64);
  expect(s.spotlight.charge).toBe(50);
  expect(s.chi.drunk(s)).toBe(true);
});
it("rotates all five blackout moves at half spirit, then sobers up", () => {
  const { s, run } = setup(laugh);
  const power = s.power;
  s.spotlight.charge = 49;
  expect(s.chi.drunk(s)).toBe(false);
  s.spotlight.charge = 50;
  expect(s.power).toBeCloseTo(power * 1.3);
  run(14);
  const hits = s.totals.slice(chiSource + chiMenu.length, chiSource + chiMenu.length + drunkMoves.length);
  expect(hits.length).toBe(drunkMoves.length);
  expect(hits.every((n) => n > 0)).toBe(true);
  expect(s.chi.boostUntil).toBeGreaterThan(s.time);
  s.spotlight.charge = 0;
  run(7);
  expect(s.power).toBe(power);
});
it("triggers exactly ten beats on a full ultimate", () => {
  const { s, g } = setup(laugh);
  s.upgrades[laugh] = s.upgrades[shout] = 2;
  s.spotlight.tick(s);
  expect(s.spotlight.active).toBe(true);
  const initial = g.hp;
  for (let i = 0; i < 60; i++) {
    s.time += 0.1;
    s.spotlight.tick(s);
  }
  expect(s.spotlight.superMove.beat).toBe(9);
  expect(initial - g.hp).toBe(10 * Math.round(15 * 1.35 * 1.3 * 2.6));
});
it("opens with shout and wine offers and reaches every Chi card", () => {
  const s = new Shift(0, "chi");
  s.equipStarter();
  for (let level = 2; level <= 12; level++) {
    s.level = level;
    s.offer();
    expect(s.choices).toContain(
      [
        shout,
        wineParty,
        spear,
        lacrosse,
        soda,
        karaoke,
        race,
        pilates,
        romance,
        boxer,
        stumbler,
      ][level - 2],
    );
  }
});

it("extends laughter with lemon and echoes it at the karaoke target", () => {
  const {s,g,run} = setup(laugh, 190);
  s.upgrades[lemon] = s.upgrades[laugh] = 2;
  run(1.2);
  expect(g.hp).toBeLessThan(g.max);
  const song = setup(karaoke, 210);
  song.s.upgrades[karaoke] = song.s.upgrades[laugh] = 2;
  song.run(3);
  expect(song.s.totals[chiSource + 5]).toBeGreaterThan(0);
});

it("keeps the jab and straight focused, then sweeps nearby enemies with the hook", () => {
  const { s, g, run } = setup(boxer, 62);
  const other = { ...g, y: g.y + 32 };
  s.guests.push(other);
  run(0.5);
  expect(s.chi.ally?.frame).toBe(3);
  const jab = g.max - g.hp;
  expect(jab).toBeGreaterThan(0);
  run(0.3);
  expect(s.chi.ally?.frame).toBe(5);
  expect(g.max - g.hp).toBeGreaterThan(2 * jab);
  expect(other.hp).toBe(other.max);
  run(0.35);
  expect(s.chi.ally?.frame).toBe(7);
  expect(other.hp).toBeLessThan(other.max);
  expect(s.totals[chiSource + boxer - laugh]).toBeGreaterThan(0);
  expect(s.totals[chiSource + chiMenu.length]).toBe(0);
});

it("waits for nearby enemies, retargets during Chi's own attacks and expires after eight seconds", () => {
  const { s, g, run } = setup(boxer, 260);
  run(1);
  expect(s.chi.ally).toBeUndefined();
  g.x = s.p.x + 68;
  s.upgrades[laugh] = 1;
  run(0.6);
  expect(s.totals[chiSource]).toBeGreaterThan(0);
  expect(s.chi.ally).toBeDefined();
  g.hp = 0;
  const other = { ...g, hp: g.max, x: s.p.x - 80 };
  s.guests.push(other);
  s.upgrades[laugh] = 0;
  run(1.5);
  expect(s.chi.ally?.face).toBe(-1);
  expect(other.hp).toBeLessThan(other.max);
  run(6);
  expect(s.chi.ally).toBeUndefined();
  const hp = other.hp;
  run(5);
  expect(other.hp).toBe(hp);
  run(7.1);
  expect(s.chi.ally).toBeDefined();
});

it("staggers into a crowd, hits each guest once per rush and gets back up", () => {
  const { s, g, run } = setup(stumbler, 50);
  const other = { ...g, x: g.x + 20 };
  s.guests.push(other);
  run(0.4);
  expect(s.chi.tallFriend?.frame).toBe(2);
  run(0.35);
  expect(s.chi.tallFriend?.frame).toBe(1);
  run(0.7);
  expect(g.dazed).toBeGreaterThan(0);
  expect(g.hp).toBeLessThan(g.max);
  expect(other.hp).toBe(g.hp);
  const hp = g.hp;
  run(0.22);
  expect(s.chi.tallFriend?.frame).toBe(7);
  expect(g.hp).toBe(hp);
  run(0.26);
  expect(s.chi.tallFriend?.frame).toBe(8);
  run(1.5);
  expect(g.hp).toBeLessThan(hp);
});

it("summons both friends independently and scores each attack separately", () => {
  const { s, run } = setup(stumbler, 60);
  s.upgrades[boxer] = 1;
  run(2);
  expect(s.chi.ally).toBeDefined();
  expect(s.chi.tallFriend).toBeDefined();
  expect(s.totals[chiSource + stumbler - laugh]).toBeGreaterThan(0);
  expect(s.totals[chiSource + boxer - laugh]).toBeGreaterThan(0);
  expect(s.totals[chiSource + chiMenu.length]).toBe(0);
  run(6.1);
  expect(s.chi.tallFriend).toBeUndefined();
  run(11);
  expect(s.chi.tallFriend).toBeDefined();
  expect(s.chi.ally).toBeUndefined();
});

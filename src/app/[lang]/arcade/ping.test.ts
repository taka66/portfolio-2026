import { expect, it } from "vitest";
import { heroes } from "@/lib/sales";
import { Shift, caps, menu, pingSource } from "./game";
import {
  rifle,
  traps,
  boar,
  tanuki,
  meal,
  friends,
  couple,
  quarrel,
  ito,
  pin,
  wedding,
  pingMenu,
  pingPaths,
} from "./ping";
import { lead } from "./story";
import { restore } from "./ledger";

function setup(skill = rifle) {
  const s = new Shift(0, "ping");
  s.equipStarter();
  s.spawn = Infinity;
  s.random = () => 0.8;
  s.upgrades[skill] = 1;
  s.add(0, 0);
  const g = Object.assign(s.guests[0], {
    x: s.p.x + 60,
    y: s.p.y,
    speed: 0,
    hp: 2000,
    max: 2000,
    skin: 8,
  });
  function advance(seconds: number) {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      s.time += 1 / 60;
      s.ping.tick(s, 1 / 60, pingSource);
    }
  }
  return { s, g, advance };
}
it("keeps Ping's menu, paths and recipe separate from the existing crew", () => {
  const { s } = setup();
  expect(lead(s)).toBe("ping");
  expect(menu.slice(rifle, wedding + 1)).toEqual(pingMenu);
  expect(caps.length).toBe(menu.length);
  for (const id of heroes.filter((h) => h !== "ping"))
    expect(
      new Shift(0, id).available([]).some((n) => n >= rifle && n <= wedding),
    ).toBe(false);
  s.level = 4;
  s.xp = s.need;
  s.tick(1 / 60, 0, 0);
  expect(s.choices).toEqual(pingPaths.map((p) => p.id));
  s.pick(pin);
  expect(s.ping.path?.id).toBe(pin);
  s.upgrades[rifle] = s.upgrades[couple] = 2;
  expect(s.spotlight.superMove.ready(s)).toBe(true);
  expect(s.discoveries).toBeGreaterThan(0);
  expect(restore({ book: s.discoveries }).book).toEqual(s.discoveries);
});
it("fires three pellets and homes in on a pinned guest behind another guest", () => {
  const { s, g, advance } = setup(pin);
  s.add(0, 0);
  Object.assign(s.guests[1], { x: s.p.x + 30, y: g.y, speed: 0 });
  advance(0.3);
  expect(s.ping.lock(s)).toBe(g);
  s.tick(1 / 60, 0, 0);
  expect(s.shots.filter((b) => b.guided === g)).toHaveLength(3);
  g.y += 30;
  for (let i = 0; i < 12; i++) s.tick(1 / 60, 0, 0);
  expect(s.totals[pingSource]).toBeGreaterThan(0);
  expect(s.guests[1].hp).toBe(s.guests[1].max);
  g.hp = 0;
  expect(s.ping.lock(s)).toBeUndefined();
});
it("cycles traps and consumes each exactly once", () => {
  const { s, g, advance } = setup(traps);
  advance(0.4);
  for (let kind = 0; kind < 3; kind++) {
    expect(s.ping.traps[0].kind).toBe(kind);
    g.x = s.p.x;
    advance(0.05);
    expect(s.ping.traps).toHaveLength(0);
    expect(g.dazed).toBeGreaterThan(0);
    g.x += 60;
    advance(5);
  }
  expect(s.totals[pingSource + 1]).toBeGreaterThan(0);
});
it.each([boar, tanuki, friends, couple, quarrel, ito])(
  "credits Ping's attack %i",
  (skill) => {
    const { s, advance } = setup(skill);
    advance(1);
    expect(s.totals[pingSource + skill - rifle]).toBeGreaterThan(0);
  },
);
it("gives thanks before eating and only heals when needed", () => {
  const { s, advance } = setup(meal);
  advance(1);
  expect(s.ping.action).toBeUndefined();
  s.hp = 40;
  advance(0.5);
  expect(s.hp).toBe(40);
  advance(0.3);
  expect(s.hp).toBe(53);
});
it("wedding tears grant immunity and stun", () => {
  const { s, g, advance } = setup(wedding);
  advance(0.5);
  expect(s.hurt).toBeGreaterThan(1);
  expect(g.dazed).toBe(2);
});
it("applies affinities to the visible guest and reads the room at low HP", () => {
  const { s, g, advance } = setup(ito);
  g.skin = 20;
  s.damage(g, 100);
  expect(g.hp).toBe(1865);
  g.skin = 22;
  s.damage(g, 100);
  expect(g.hp).toBe(1785);
  g.patron = 1;
  s.damage(g, 100);
  expect(g.hp).toBe(1650);
  g.patron = 4;
  s.damage(g, 100);
  expect(g.hp).toBe(1570);
  g.patron = undefined;
  g.skin = 8;
  g.speed = 80;
  s.hp = 30;
  advance(0.5);
  expect(g.dazed).toBe(2);
  expect(g.hp).toBe(1570 - 2 * s.power);
});

it.each([
  [7, 1, 1], [12, 1, 2], [20, 1, 3], [31, 3, 3], [32, 2, 3], [32, 3, 4],
])("plays the session at player Lv.%i and skill rank %i", (level, rank, stage) => {
  const { s, advance } = setup(couple);
  const sounds: string[] = [];
  s.sound = id => sounds.push(id);
  s.level = level;
  s.upgrades[couple] = rank;
  advance(0.1);
  expect(s.ping.action?.band).toBe(stage);
  expect(s.dualStaff).toBe(stage !== 4);
  advance(1.6);
  expect(sounds.filter(id => id === "asaDrum")).toHaveLength(stage === 1 ? 4 : 8);
  expect(sounds.filter(id => id === "electric")).toHaveLength(stage === 4 ? 5 : 4);
  expect(sounds.includes("kawaVocal")).toBe(stage >= 3);
  expect(sounds.includes("strum")).toBe(stage >= 3);
  expect(sounds).not.toContain("asaKeys");
  expect(sounds.includes("asaBass")).toBe(stage === 4);
  expect(sounds).not.toContain("cheers");
  if (stage === 4) {
    advance(0.8);
    expect(s.ping.fullBand).toBe(true);
    expect(s.dualStaff).toBe(false);
    advance(1.25);
    expect(sounds.filter(id => id === "cheers")).toHaveLength(1);
    expect(sounds.filter(id => id === "asaDrum")).toHaveLength(8);
  }
  expect(s.ping.action).toBeUndefined();
  expect(s.dualStaff).toBe(true);
});

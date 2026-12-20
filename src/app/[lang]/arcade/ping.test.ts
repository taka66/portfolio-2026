import { drawPing } from "./pingArt";
import { tea } from "./drinks";
import { houseCat, catCard } from "./pingCat";
import { bowling, golf, pinfall, pinMenu, scatter } from "./pingPins";
import { rivalry, rivalryCard } from "./rivalry";
import { catSource, rivalrySource, pinSource } from "./game";
import { Regular } from "./regulars";
import { dishShelf, pourOver, homeMenu } from "./ping";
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

it("offers the two appended home skills only to Ping", () => {
  expect(menu.slice(dishShelf, pourOver + 1)).toEqual(homeMenu);
  for (const hero of heroes) {
    const pool = new Shift(0, hero).available([]);
    for (const skill of [dishShelf, pourOver])
      expect(pool.includes(skill)).toBe(hero === "ping");
  }
});

it("stacks plates, blocks Daisuke's food and lets shots past after expiry", () => {
  const { s, g, advance } = setup(dishShelf);
  advance(0.4);
  expect(s.ping.shelf).toBeUndefined();
  advance(0.4);
  const shelf = s.ping.shelf!;
  expect(shelf.x).toBeCloseTo(s.p.x + 60);
  s.ping.repel(g);
  expect(g.x).toBeGreaterThan(shelf.x + 29);
  const r = new Regular("daisuke");
  const fire = () => {
    r.shots.push({x: shelf.x, y: shelf.y, frame: 12, age: 0, angle: Math.PI, hit: false});
    r.tick(s, g, 1/60);
  };
  fire();
  expect(r.shots).toHaveLength(0);
  expect(s.hurt).toBe(0);
  advance(5);
  expect(s.ping.shelf).toBeUndefined();
  fire();
  expect(r.shots).toHaveLength(1);
});

it("brews before placing coffee, stops each guest once and leaves bosses alone", () => {
  const { s, g, advance } = setup(pourOver);
  advance(1);
  expect(s.ping.coffee).toBeUndefined();
  advance(0.4);
  const cup = s.ping.coffee!;
  expect(s.ping.smelling(g, s.time)).toBe(true);
  const boss = {...g, kind: 4};
  const late = {...g, dazed: 0, x: cup.x + 150};
  s.guests.push(boss, late);
  s.p.x -= 90;
  advance(2.1);
  expect(s.ping.smelling(g, s.time)).toBe(false);
  expect(s.ping.smelling(boss, s.time)).toBe(false);
  expect(s.ping.smelling(late, s.time)).toBe(false);
  late.x = cup.x;
  advance(0.1);
  expect(s.ping.smelling(late, s.time)).toBe(true);
  advance(3);
  expect(s.ping.coffee).toBeUndefined();
});

it("appends four Ping attacks and keeps their damage totals separate", () => {
  expect(menu.slice(scatter, pinfall+1)).toEqual(pinMenu);
  for (const skill of [scatter, bowling, golf, pinfall]) {
    const {s,advance} = setup(skill);
    expect(s.available([])).toContain(skill);
    expect(new Shift(0,"asa").available([])).not.toContain(skill);
    advance(2);
    expect(s.totals[pinSource + skill - scatter]).toBeGreaterThan(0);
    expect(s.ping.action).toBeUndefined();
  }
});

it("pins only the nearest guest and finishes on the third count", () => {
  const {s,g,advance} = setup(pinfall);
  const near = {...g, hp:100, x:s.p.x-25};
  s.guests.push(near);
  advance(1);
  expect(s.ping.held).toBe(near);
  expect(s.ping.action?.play?.hits).toBe(2);
  s.damage(near, 9999);
  expect(near.hp).toBe(100);
  advance(0.35);
  expect(near.hp).toBeLessThanOrEqual(0);
  expect(s.ping.held).toBeUndefined();
  expect(g.hp).toBe(2000);
});

it("waits for pinfall range and cannot execute a boss", () => {
  const {s,g,advance} = setup(pinfall);
  g.x = s.p.x+130;
  advance(1);
  expect(s.ping.action).toBeUndefined();
  g.kind = 4;
  g.x = s.p.x+40;
  advance(1.5);
  expect(g.hp).toBeGreaterThan(0);
  expect(g.hp).toBeLessThan(2000);
});

it("rolls through a guest once before the strike, while golf only hits the cup", () => {
  for (const skill of [bowling,golf]) {
    const {s,g,advance} = setup(skill);
    g.x = s.p.x+230;
    const mid = {...g,x:s.p.x+90,hp:500};
    s.guests.push(mid);
    advance(0.95);
    expect(mid.hp).toBe(skill === bowling ? 500-2*s.power : 500);
    expect(g.hp).toBe(2000);
    advance(0.5);
    expect(g.hp).toBeLessThan(2000);
  }
});

it("offers 仁義なき争い to Ping only", () => {
  expect(menu[rivalry]).toEqual(rivalryCard);
  for (const id of heroes)
    expect(new Shift(0, id).available([]).includes(rivalry)).toBe(id === "ping");
});

it("waits for both invitations, then skips with Asa and hits each guest once", () => {
  const {s,g,advance} = setup(rivalry);
  s.random = () => 0.2;
  g.x = s.p.x + 35;
  const boss = {...g,kind:4};
  s.guests.push(boss);
  advance(1.6);
  expect(s.ping.action?.rivalry?.answer).toBeUndefined();
  expect(g.hp).toBe(2000);
  advance(0.4);
  expect(s.ping.action?.rivalry?.answer).toBe("ping");
  expect(g.hp).toBeLessThanOrEqual(0);
  expect(s.totals[rivalrySource]).toBeGreaterThan(2000);
  expect(boss.hp).toBeGreaterThan(0);
  const hp = boss.hp;
  advance(2.4);
  expect(boss.hp).toBe(hp);
  expect(s.ping.action).toBeUndefined();
});

it("turns disappointment into a temporary power boost", () => {
  const {s,advance} = setup(rivalry);
  const normal = s.power;
  s.random = () => 0.5;
  advance(3);
  expect(s.ping.action?.rivalry?.answer).toBe("kawa");
  expect(s.power).toBeCloseTo(normal*1.5);
  advance(8);
  expect(s.power).toBe(normal);
});

it("toasts only once with the group and caps recovery at max HP", () => {
  const {s,advance} = setup(rivalry);
  s.hp = s.maxHp-10;
  advance(2);
  expect(s.ping.action?.rivalry?.answer).toBe("all");
  advance(2.5);
  expect(s.hp).toBe(s.maxHp);
  expect(s.spotlight.charge).toBe(5);
  expect(s.ping.action).toBeUndefined();
});

it("offers the carrier only to Ping", () => {
  expect(menu[houseCat]).toEqual(catCard);
  expect(caps[houseCat]).toBe(5);
  for (const id of heroes)
    expect(new Shift(0, id).available([]).includes(houseCat)).toBe(id === "ping");
});

it.each([1, 2, 3])("lets the rank %i cat hunt independently and retire", rank => {
  const { s, g, advance } = setup(houseCat);
  s.upgrades[houseCat] = rank;
  advance(0.5);
  expect(s.ping.cat).toBeUndefined();
  advance(0.7);
  expect(s.ping.action).toBeUndefined();
  const first = s.totals[catSource];
  expect(first).toBeGreaterThan(0);
  g.hp = 0;
  s.add(0, 0);
  const other = s.guests[1];
  Object.assign(other, { x: s.p.x - 80, y: s.p.y, hp: 2000, max: 2000 });
  advance(1.5);
  expect(s.ping.cat?.dir).toBe(-1);
  expect(s.totals[catSource]).toBeGreaterThan(first);
  expect(other.hp).toBeLessThan(2000);
  advance(1.8 + rank);
  expect(s.ping.cat).toBeDefined();
  advance(0.3);
  expect(s.ping.cat).toBeUndefined();
});

it("lets the cat knock dishes down without consuming the shelf", () => {
  const {s,advance} = setup(dishShelf);
  s.upgrades[dishShelf] = s.upgrades[houseCat] = 2;
  advance(0.85);
  expect(s.ping.shelf).toBeDefined();
  expect(s.ping.cat).toBeDefined();
  expect(s.totals[catSource]).toBeGreaterThan(0);
});

it("extends the aroma and duration of coffee with Taiwanese tea", () => {
  const {s,advance} = setup(pourOver);
  s.upgrades[pourOver] = s.upgrades[tea] = 2;
  advance(1.4);
  expect(s.ping.coffee?.radius).toBe(170);
  expect(s.ping.coffee!.until - s.time).toBeGreaterThan(7);
});

it("draws Mura's kick then Chi's mirrored thrust for Ping's triple strike", () => {
  const { s, advance } = setup(friends);
  const sheets = Array.from({ length: 16 }, () => ({ width: 768 } as HTMLImageElement));
  const ping = { width: 768 } as HTMLImageElement;
  const frames: number[][] = [];
  let dir = 1;
  const c = {
    save() {}, restore() {}, translate() {},
    scale(x: number) { dir = x; },
    drawImage(sheet: HTMLImageElement, x: number, y: number) {
      if (sheet !== ping) frames.push([sheets.indexOf(sheet), (y * 4 + x) / 192, dir]);
    },
  } as unknown as CanvasRenderingContext2D;
  advance(0.25);
  drawPing(c, s, ping, ping, sheets, false);
  advance(0.25);
  drawPing(c, s, ping, ping, sheets, false);
  expect(frames).toEqual([[14, 14, 1], [15, 4, -1], [14, 3, 1], [15, 5, -1]]);
});

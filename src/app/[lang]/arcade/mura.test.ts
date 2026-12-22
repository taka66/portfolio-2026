import { expect, it } from "vitest";
import { heroes } from "@/lib/sales";
import { Shift, menu, caps, muraSource } from "./game";
import {
  vintageWine,
  bottomlessSake,
  cardamom,
  bilingual,
  bigFriend,
  kickOff,
  businessTrip,
  pralines,
  mealPrep,
  nightcap,
  midnight,
  flightTime,
  takeoff,
  dawn,
  muraMenu,
  muraPaths,
} from "./mura";
import { Regular } from "./regulars";
import { restore } from "./ledger";
import { lead } from "./story";
function make(...skills: number[]) {
  const s = new Shift(0, "mura");
  s.time = 1;
  s.spawn = Infinity;
  s.random = () => 0.81;
  s.add(0, 0);
  const g = Object.assign(s.guests[0], {
    x: s.p.x + 77,
    y: s.p.y,
    speed: 0,
    hp: 5000,
    max: 5000,
  });
  for (const id of skills) s.upgrades[id] = 1;
  const run = (n: number) => {
    for (let i = 0; i < n; i++) {
      s.mura.tick(s, 1 / 60, muraSource);
      s.time += 1 / 60;
    }
  };
  return { s, g, run };
}
it("starts with wine and records the Mura recipe without leaking skills to other heroes", () => {
  const { s } = make();
  s.equipStarter();
  expect(lead(s)).toBe("mura");
  expect(s.upgrades[vintageWine]).toBe(1);
  expect(menu.slice(vintageWine, nightcap + 1)).toEqual(muraMenu);
  expect(caps.length).toBe(menu.length);
  for (const id of heroes.filter((id) => id !== "mura"))
    expect(
      new Shift(0, id)
        .available([])
        .some((n) => n >= vintageWine && n <= nightcap),
    ).toBe(false);
  s.level = 4;
  s.xp = s.need;
  s.tick(1 / 60, 0, 0);
  expect(s.choices).toEqual(muraPaths.map((p) => p.id));
  s.pick(cardamom);
  expect(s.mura.path?.id).toBe(cardamom);
  s.upgrades[cardamom] = s.upgrades[vintageWine] = 2;
  expect(s.spotlight.superMove.ready(s)).toBe(true);
  expect(s.discoveries).toBeGreaterThan(0);
  expect(restore({ book: s.discoveries }).book).toBe(s.discoveries);
});
it("switches to Kansai dialect at 50% and during awakening", () => {
  const { s, run } = make(bilingual);
  s.spotlight.charge = 49;
  run(1);
  expect(s.effects.some((e) => e.text === "Make some noise!")).toBe(true);
  s.spotlight.charge = 50;
  s.time += 6;
  run(1);
  expect(s.effects.some((e) => e.text === "何してんねん！")).toBe(true);
  s.spotlight.charge = 0;
  s.spotlight.until = s.time + 5;
  expect(s.mura.tipsy(s)).toBe(true);
});
it("halves the wine interval at 04:00", () => {
  const { s, run } = make(vintageWine);
  run(120);
  expect(s.mura.cups).toBe(1);
  s.time = dawn;
  run(120);
  expect(s.mura.cups).toBe(3);
});
it("can black out only from the second sake, then regains control", () => {
  const { s, run } = make(bottomlessSake);
  s.random = () => 0.1;
  run(1);
  expect(s.mura.lostUntil).toBe(0);
  s.time += 5;
  run(1);
  expect(s.hurt).toBeCloseTo(1.9);
  const x = s.p.x;
  s.tick(1 / 60, 1, 0);
  expect(s.shots).toHaveLength(0);
  expect(s.p.x).toBe(x);
  s.time = s.mura.lostUntil;
  s.tick(1 / 60, 1, 0);
  expect(s.p.x).toBeGreaterThan(x);
  expect(s.shots.length).toBeGreaterThan(0);
});
it.each([3, 5])("drinks %i cardamom refills in rapid succession", (n) => {
  const { s, run } = make(cardamom);
  if (n === 5) s.mura.path = muraPaths[1];
  run(80);
  expect(s.mura.cups).toBe(n);
  expect(s.shots).toHaveLength(n * 3);
});
it("a summoned helper attacks, pierces multiple guests on kick and leaves on time", () => {
  const { s, run } = make(bigFriend, kickOff);
  s.add(0, 0);
  Object.assign(s.guests[1], { x: s.p.x + 162, y: s.p.y, hp: 1000 });
  run(55);
  expect(s.totals[muraSource + 4]).toBeGreaterThan(0);
  run(78);
  expect(s.totals[muraSource + 5]).toBe(2 * Math.round(s.power * 2.75 * 1.5));
  run(360);
  expect(s.mura.helper).toBeUndefined();
});
it("prevents duplicate heavyweight roles in the izakaya", () => {
  const { s, g, run } = make(bigFriend, kickOff);
  s.street = true;
  g.special = new Regular("hoodie");
  run(1);
  expect(s.mura.helper).toBeUndefined();
  g.special = undefined;
  s.spotlight.izakaya.helper = { ...s.p };
  run(1);
  expect(s.mura.helper).toBeUndefined();
  s.spotlight.izakaya.helper = undefined;
  run(1);
  expect(s.mura.helper).toBeDefined();
  s.spotlight.izakaya.remaining = [4];
  expect(s.spotlight.izakaya.waitingForHeavyweight(s)).toBe(true);
});

it("flies through every guest along the route once, then restores control", () => {
  const { s, g } = make(businessTrip);
  s.street = true;
  for (const [x, y] of [
    [195, 0],
    [165, 85],
  ]) {
    s.add(0, 0);
    Object.assign(s.guests.at(-1)!, {
      x: s.p.x + x,
      y: s.p.y + y,
      hp: 5000,
      max: 5000,
      speed: 0,
    });
  }
  const start = s.p.x;
  s.tick(1 / 60, 0, 0);
  expect(s.mura.flight).toBeDefined();
  for (let i = 0; i < 36; i++) s.tick(1 / 60, -1, 0);
  expect(s.hurt).toBeGreaterThan(0);
  expect(s.p.x).toBeGreaterThan(start + 160);
  for (let i = 0; i < 14; i++) s.tick(1 / 60, 0, 0);
  expect(s.mura.flight).toBeUndefined();
  expect(s.p.x - start).toBeCloseTo(flightTime * 540);
  expect(g.hp).toBeLessThan(5000);
  expect(s.guests[1].hp).toBeLessThan(5000);
  expect(s.guests[2].hp).toBe(5000);
  expect(s.totals[muraSource + 6]).toBe(2 * Math.round(s.power * 3.5));
  expect(s.hp).toBe(s.maxHp);
  const end = s.p.x;
  s.tick(1 / 60, -1, 0);
  expect(s.p.x).toBeLessThan(end);
});

it("checks the swept path even when a whole flight fits in a single step", () => {
  const { s, g, run } = make(businessTrip);
  run(1);
  const p = { ...s.p };
  s.time = 1 + takeoff + flightTime + 0.001;
  s.p.x += 300;
  s.mura.flyThrough(s, p.x, p.y);
  expect(g.hp).toBeLessThan(5000);
});

it("drops Belgian chocolates at locked positions and only hits on landing", () => {
  const { s, g, run } = make(pralines);
  run(1);
  expect(s.mura.chocolates).toHaveLength(4);
  const first = s.mura.chocolates[0].land;
  s.time = first - 0.02;
  run(1);
  expect(g.hp).toBe(5000);
  s.time = first;
  run(1);
  expect(s.totals[muraSource + 7]).toBeGreaterThan(0);
  const hp = g.hp;
  g.x += 130;
  run(40);
  expect(g.hp).toBe(hp);
  expect(s.mura.chocolates).toHaveLength(0);
});

it("packs one lunch without enemies and only restocks after consuming it", () => {
  const { s, run } = make(mealPrep);
  s.guests = [];
  run(60);
  expect(s.mura.packed).toBe(true);
  s.hp = Math.floor(0.4 * s.maxHp);
  const before = s.hp;
  run(1);
  expect(s.hp).toBe(before + Math.ceil(s.maxHp / 4));
  expect(s.mura.packed).toBe(false);
  s.hp = s.maxHp;
  run(1790);
  expect(s.mura.packed).toBe(false);
  run(80);
  expect(s.mura.packed).toBe(true);
});

it("orders from Mune after midnight and boosts power only after receiving the drink", () => {
  const { s, run } = make(nightcap);
  const power = s.power;
  s.time = midnight - 1;
  run(1);
  expect(s.mura.service).toBeUndefined();
  s.time = midnight;
  run(1);
  expect(s.night.banner[0]).toBe("もういっぱいいいですか？");
  expect(s.power).toBe(power);
  run(64);
  expect(s.power).toBeCloseTo(power * 1.3);
  expect(s.mura.cups).toBe(1);
  s.time = s.mura.boostedUntil;
  run(1);
  expect(s.power).toBe(power);
  s.time = midnight + 30;
  run(65);
  expect(s.mura.cups).toBe(2);
});

it("keeps the reserved lunch available during a spotlight", () => {
  const { s, run } = make(mealPrep);
  run(60);
  s.spotlight.until = s.time + 6;
  s.hp = 10;
  run(1);
  expect(s.mura.packed).toBe(false);
  expect(s.hp).toBeGreaterThan(10);
});

it("keeps Mura's new poses and props on the correct atlas frames", async () => {
  const { drawMura } = await import("./muraArt");
  const trip = { width: 768 } as HTMLImageElement;
  const base = { width: 384 } as HTMLImageElement;
  const frames: number[] = [];
  const c = {
    save() {},
    restore() {},
    translate() {},
    scale() {},
    rotate() {},
    beginPath() {},
    ellipse() {},
    fill() {},
    fillRect() {},
    drawImage(img: HTMLImageElement, x: number, y: number, w: number) {
      if (img === trip) frames.push((4 * y + x) / w);
    },
  } as unknown as CanvasRenderingContext2D;
  function pose(s: Shift) {
    frames.length = 0;
    drawMura(c, s, base, base, true, trip);
    return frames.slice();
  }
  const f = make(businessTrip);
  f.run(1);
  expect(pose(f.s)).toEqual([0]);
  f.s.time = f.s.mura.flight!.start + flightTime / 2;
  expect(pose(f.s)).toEqual([2]);
  const ch = make(pralines);
  ch.run(1);
  expect(pose(ch.s)).toEqual([4]);
  ch.run(28);
  expect(pose(ch.s)).toEqual([6, 7, 6, 5]);
  const lunch = make(mealPrep);
  lunch.run(1);
  expect(pose(lunch.s)).toEqual([8]);
  lunch.run(60);
  expect(pose(lunch.s)).toEqual([11]);
  lunch.s.hp = 10;
  lunch.run(1);
  expect(pose(lunch.s)).toEqual([10]);
  const bar = make(nightcap);
  bar.s.time = midnight;
  bar.run(1);
  expect(pose(bar.s)).toEqual([14, 12]);
  bar.run(61);
  expect(pose(bar.s)).toEqual([15, 13]);
});

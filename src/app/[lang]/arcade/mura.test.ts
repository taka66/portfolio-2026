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
  expect(menu.slice(vintageWine, kickOff + 1)).toEqual(muraMenu);
  expect(caps.length).toBe(menu.length);
  for (const id of heroes.filter((id) => id !== "mura"))
    expect(
      new Shift(0, id)
        .available([])
        .some((n) => n >= vintageWine && n <= kickOff),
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

import { expect, it } from "vitest";
import { Shift } from "./game";
import { bestKO, mergeBestKOs, equipment, activeFittings, setFittings, balance, buy, restore, fittings } from "./ledger";
import { drawFixtures, warnings } from "./fixtures";
import { booth } from "./night";

it("preserves previous installations, charges once and restores all nine bits", () => {
  const tips = fittings.reduce((n, f) => n + f.price, 0);
  let a = restore({ owned: 15, tips });
  expect(balance(a)).toBe(tips - 150);
  for (let i = 4; i < fittings.length; i++) {
    a = buy(a, i);
    expect(buy(a, i)).toBe(a);
  }
  expect(balance(a)).toBe(0);
  expect(restore({ ...a, vipOff: true })).toMatchObject({
    owned: 511,
    vipOff: true,
  });
  expect(restore({ owned: 1023 }).owned).toBe(511);
});
it("adds an orbiting cube only after learning ice", () => {
  const g = new Shift();
  g.owned = equipment.ice;
  expect(g.iceCount).toBe(0);
  g.upgrades[4] = 2;
  expect(g.iceCount).toBe(3);
  g.owned = 0;
  expect(g.iceCount).toBe(2);
});
it("extends DJ activation range and keeps the subwoofer cooldown", () => {
  const g = new Shift();
  g.time = 20;
  g.p = { x: booth.x - 70, y: booth.y };
  g.night.tick(g, 1 / 60);
  expect(g.night.beats).toBe(0);
  g.owned = equipment.speakers | 4;
  g.night.tick(g, 1 / 60);
  expect(g.night.beats).toBe(8);
  expect(g.night.djReady).toBe(50);
});
it("only sweeps guests in the tour alley, once per taxi", () => {
  for (const stage of ["bar", "street", "tour-alley", "club", "basic"]) {
    const g = new Shift();
    g.owned = stage === "basic" ? 0 : equipment.beer;
    g.street = stage === "street" || stage === "tour-alley";
    g.floor.tour = stage === "tour-alley";
    g.floor.club = stage === "club";
    g.add(0);
    const a = g.guests[0];
    Object.assign(a, { x: 430, y: 275, hp: 10000 });
    g.p = { x: 430, y: 275 };
    g.time = 16;
    g.floor.tick(g);
    g.time = 18.65;
    g.floor.tick(g);
    const hp = a.hp;
    expect(hp < 10000).toBe(stage === "tour-alley");
    g.floor.tick(g);
    expect(a.hp).toBe(hp);
    g.time = 20.65;
    g.floor.tick(g);
    const after = a.hp;
    expect(after).toBe(hp);
    g.floor.tick(g);
    expect(a.hp).toBe(after);
  }
});
it("highlights only the closest offscreen danger per edge", () => {
  const g = new Shift();
  for (const x of [105, 133, 180, 450, -35]) {
    g.add(1);
    Object.assign(g.guests.at(-1)!, { x, y: 70 });
  }
  g.guests[0].dazed = 1;
  g.guests[2].hp = 0;
  const list = warnings(g.guests, 0, 0, 100, 100);
  expect(list[0]).toBe(g.guests[4]);
  expect(list[1]).toBe(g.guests[1]);
  expect(warnings(g.guests, -40, 0, 500, 200)).toHaveLength(0);
});
it("only awards the sales bonus once per VIP and excludes overtime", () => {
  const g = new Shift();
  g.owned = equipment.vip;
  g.time = 45;
  g.night.tick(g, 1 / 60);
  g.night.tick(g, 1 / 60);
  expect(g.guests.filter((a) => a.vip)).toHaveLength(3);
  const a = g.guests[0];
  g.damage(a, 50000);
  g.damage(a, 50000);
  expect(g.vipBonus).toBe(5000);
  expect(g.revenue).toBe(5600);
  g.endless = true;
  expect(g.vipBonus).toBe(0);
  expect(g.revenue).toBe(0);
});
it("keeps VIPs out of other venues and regular shifts without a table", () => {
  for (const mode of ["off", "street", "club", "daily", "endless"]) {
    const g = new Shift();
    g.time = 45;
    g.owned = mode === "off" ? 0 : equipment.vip;
    g.street = mode === "street";
    g.floor.club = mode === "club";
    g.daily = Number(mode === "daily");
    g.endless = mode === "endless";
    g.night.tick(g, 1 / 60);
    expect(g.guests.some((a) => a.vip)).toBe(false);
  }
});

it("keeps best KOs by stage and hero without attributing legacy totals", () => {
  const old = restore({ best: 900 });
  expect(bestKO(old.bestKOs, "bar")).toBe(0);
  const scores = mergeBestKOs({ bar: { asa: 50, ten: 70 } }, { bar: { asa: 30 }, club: { asa: 99 } });
  const saved = restore({ bestKOs: scores }).bestKOs;
  expect(saved?.bar?.asa).toBe(50);
  expect(bestKO(saved, "bar")).toBe(70);
  expect(bestKO(saved, "club")).toBe(99);
  expect(bestKO(saved, "street")).toBe(0);
});

it("draws only the purchased sprites, with two cabinets for the speaker pair", () => {
  const sheet = {} as HTMLImageElement;
  const cells: number[] = [];
  const c = {
    drawImage(image: HTMLImageElement, x: number, y: number) {
      expect(image).toBe(sheet);
      cells.push(y / 72 * 3 + x / 72);
    },
  } as unknown as CanvasRenderingContext2D;
  drawFixtures(c, sheet, 0, 0);
  expect(cells).toEqual([]);
  for (const i of fittings.keys()) {
    cells.length = 0;
    drawFixtures(c, sheet, 1 << i, 0);
    expect(cells).toEqual((1 << i) === equipment.speakers ? [i, i] : [i]);
  }
});

it("toggles each fitting without changing ownership, spending, or the other switches", () => {
  const all = restore({ owned: 511, tips: 525 });
  for (const i of fittings.keys()) {
    const bit = 1 << i;
    const off = restore(setFittings(all, bit, false));
    expect(activeFittings(off)).toBe(all.owned ^ bit);
    expect(off.owned).toBe(all.owned);
    expect(balance(off)).toBe(0);
    expect(buy(off, i)).toBe(off);
    expect(activeFittings(setFittings(off, bit, true))).toBe(all.owned);
  }
});

it("only switches purchased fittings and applies them at the next start", () => {
  const original = restore({ owned: 11, tips: 300, fittingsOff: equipment.camera });
  const start = (a: typeof original) => new Shift(0, "manager", undefined, activeFittings(a));
  const running = start(original);
  const off = setFittings(original, original.owned, false);
  const next = start(off);
  expect(running.upgrades[0]).toBe(1);
  expect(running.upgrades[4]).toBe(1);
  expect(next.upgrades[0]).toBe(0);
  expect(next.upgrades[4]).toBe(0);
  expect(next.redraws).toBe(running.redraws - 2);
  expect(activeFittings(setFittings(off, 511, true))).toBe(11);
  expect(activeFittings(buy(off, 7))).toBe(equipment.camera);
});

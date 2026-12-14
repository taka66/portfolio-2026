import { it, expect } from "vitest";
import { Shift, finishes, recipes } from "./game";
import { infusions } from "./infusions";
import { restore } from "./ledger";
import { mule, tea, spice } from "./drinks";
import { wine, fizz, lemon } from "./specials";

function guest(g: Shift, x: number, y = 0) {
  g.add(0);
  return Object.assign(g.guests[g.guests.length - 1], {
    x: g.p.x + x,
    y: g.p.y + y,
    hp: 1000,
  });
}
it("preserves old recipe flags and discovers advanced pairs in either order", () => {
  expect(restore({ book: 255 }).book).toBe(255);
  for (const [i, r] of infusions.entries()) {
    for (const [a, b] of [
      [r.base, r.partner],
      [r.partner, r.base],
    ]) {
      const g = new Shift();
      g.upgrades[a] = 2;
      g.upgrades[b] = 1;
      expect(g.discoveries).toBe(0);
      expect(finishes(g.upgrades, b)).toContain(r);
      g.upgrade(b);
      expect(g.encore.advanced).toBe(true);
      expect(g.discoveries).toBe(1 << (8 + i));
      expect(finishes(g.upgrades, b)).not.toContain(r);
    }
  }
  const g = new Shift();
  g.upgrades.fill(2);
  expect(restore({ book: g.discoveries }).book).toBe((1 << recipes.length) - 1);
});
it("offers a last ingredient at level nine and respects redraw exclusions", () => {
  const g = new Shift();
  g.level = 9;
  g.upgrades[tea] = 2;
  g.upgrades[spice] = 1;
  g.offer();
  expect(g.choices).toContain(spice);
  g.redraw();
  expect(g.choices).not.toContain(spice);
});
it("completes through a double choice or a treasure reward", () => {
  for (const chest of [true, false]) {
    const g = new Shift();
    g.upgrades[wine] = 2;
    if (chest) {
      g.upgrades[fizz] = 1;
      g.time = 2;
      g.vault.drop(g.p, 0, 0);
      g.available = () => [fizz];
      g.vault.collect(g, 1 / 60);
    } else {
      g.mode = "pick";
      g.choices = [fizz];
      g.rareChoice = fizz;
      g.pick(fizz);
    }
    expect(g.encore.evolution).toEqual(infusions[0].name);
  }
});
it("bursts six wine spills in sequence without overlapping damage", () => {
  const g = new Shift();
  g.random = () => 0.5;
  g.upgrades[wine] = g.upgrades[fizz] = 2;
  const a = guest(g, 20);
  for (let i = 0; i < 8; i++)
    g.specials.pools.push({
      ...g.p,
      r: 28,
      age: 0,
      life: 3,
      angle: 0,
      hot: false,
    });
  g.specials.tick(g, 1 / 60);
  expect(g.infusions.bubbles).toHaveLength(6);
  const hp = a.hp;
  for (let i = 0; i < 60; i++) g.infusions.tick(g, 1 / 60);
  expect(hp - a.hp).toBe(Math.round(g.power * 2.2));
  expect(g.infusions.bubbles).toHaveLength(0);
});
it("launches eight piercing slices, never hitting one guest twice", () => {
  const g = new Shift();
  g.random = () => 0.5;
  g.upgrades[mule] = g.upgrades[lemon] = 2;
  guest(g, 60);
  const a = guest(g, 0),
    b = guest(g, 245);
  g.drinks.tick(g, 1 / 60);
  expect(g.infusions.slices).toHaveLength(8);
  const hp = a.hp;
  for (let i = 0; i < 60; i++) g.infusions.tick(g, 1 / 60);
  expect(hp - a.hp).toBe(Math.round(g.power * 1.65));
  expect(b.hp).toBeLessThan(1000);
  expect(g.infusions.slices).toHaveLength(0);
});
it("pulses four times per vortex and pulls distant gems only while active", () => {
  const g = new Shift();
  g.random = () => 0.5;
  g.upgrades[tea] = g.upgrades[spice] = 2;
  const a = guest(g, 100);
  for (let i = 0; i < 180; i++) {
    g.time = i / 60;
    g.infusions.tick(g, 1 / 60);
  }
  expect(1000 - a.hp).toBe(4 * Math.round(g.power * 0.65));
  const gem = { x: g.p.x + 220, y: g.p.y, value: 1 };
  g.drops.push(gem);
  g.tick(1 / 60, 0, 0);
  expect(gem.x).toBe(g.p.x + 220);
  g.time = 10;
  g.tick(1 / 60, 0, 0);
  expect(gem.x).toBeLessThan(g.p.x + 220);
});

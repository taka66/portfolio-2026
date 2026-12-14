import { expect, it, vi } from "vitest";
import { Shift } from "./game";
import { checkoutPreview, pop, tap } from "./house";
function ready(t = 125) {
  const g = new Shift();
  g.time = t - 0.008;
  g.boss = t > 300 ? 2 : 1;
  g.night.nextWave = t > 300 ? 3 : 1;
  g.tick(1 / 60, 0, 0);
  return g;
}
it("freezes for a call and a decline does not immediately ring again", () => {
  const g = ready(),
    h = g.night.house;
  expect(g.mode).toBe("booking");
  const t = g.time;
  g.tick(1 / 60, 0, 0);
  expect(g.time).toBe(t);
  h.answer(g, false);
  g.tick(1 / 60, 0, 0);
  expect(g.mode).toBe("play");
  expect(h.target).toBe(0);
});
it.each([125, 315])("rewards the %i call once, with a capped crowd", (at) => {
  const g = ready(at),
    h = g.night.house;
  h.answer(g, true);
  const target = at === 315 ? 100 : 30;
  expect(h.target).toBe(target);
  g.sound = vi.fn();
  for (let i = 0; i < 8; i++) {
    g.time += 0.37;
    h.tick(g, 1 / 60);
  }
  expect(g.guests).toHaveLength(target);
  for (const a of g.guests) Object.assign(a, h.bottle);
  Object.assign(g.p, h.bottle);
  h.tick(g, 1 / 60);
  h.tick(g, 1 / 60);
  h.tick(g, 1 / 60);
  expect(g.burstScore.count).toBe(target);
  expect(g.sound).toHaveBeenCalledWith(target === 100 ? "checkout" : "jackpot");
  expect(g.vault.drops.map((d) => d.count)).toEqual([at === 315 ? 10 : 7]);
});
it("ignores alternate modes and expires without awarding late KOs", () => {
  for (const key of [
    "daily",
    "street",
    "anniversary",
    "endless",
    "club",
    "tour",
  ]) {
    const g = new Shift();
    g.time = 124.99;
    Object.assign(key === "club" || key === "tour" ? g.floor : g, {
      [key]: true,
    });
    expect(g.night.house.ring(g, 1 / 60)).toBe(false);
  }
  const g = ready(),
    h = g.night.house;
  h.answer(g, true);
  for (let i = 0; i < 159; i++) g.add(0);
  h.tick(g, 1 / 60);
  expect(g.guests).toHaveLength(160);
  g.time = h.deadline;
  h.tick(g, 1 / 60);
  expect(h.target).toBe(0);
  expect(h.bottle).toBeUndefined();
  expect(g.vault.drops).toHaveLength(0);
});
it("increases the pop damage when the player gathers guests", () => {
  const g = new Shift();
  g.random = () => 0.5;
  g.add(0);
  const a = g.guests[0];
  Object.assign(a, g.p);
  a.hp = 10000;
  pop(g, g.p, 12);
  const first = 10000 - a.hp;
  for (let i = 0; i < 20; i++) {
    g.add(0);
    Object.assign(g.guests.at(-1)!, g.p);
  }
  const hp = a.hp;
  pop(g, g.p, 12);
  expect(hp - a.hp).toBeGreaterThan(first);
});
it("pours down one lane, drops the ball at a locked location and rolls the drum once per target", () => {
  const g = new Shift(),
    h = g.night.house;
  g.time = 80;
  g.p = { ...tap };
  g.add(0);
  const a = g.guests[0];
  Object.assign(a, { x: 250, y: 50, hp: 10000 });
  h.tick(g, 1 / 60);
  expect(a.hp).toBeLessThan(10000);
  g.time = 195;
  g.p = { x: 250, y: 50 };
  h.tick(g, 1 / 60);
  g.p.x = 600;
  expect(h.ball?.x).toBe(250);
  g.time = 197;
  h.tick(g, 1 / 60);
  expect(h.ball).toBeUndefined();
  g.time = 361;
  g.p = { x: 310, y: 375 };
  g.moving = true;
  Object.assign(a, { x: 365, y: 375 });
  const hp = a.hp;
  h.tick(g, 1 / 60);
  expect(a.hp).toBeLessThan(hp);
  const after = a.hp;
  h.tick(g, 1 / 60);
  expect(a.hp).toBe(after);
});

it("runs the checkout preview through the actual game loop and opens one ten-item chest", () => {
  const g = new Shift();
  g.boss = 2;
  g.night.nextWave = 3;
  g.floor.nextEvent = g.encore.nextSpecial = Infinity;
  g.hurt = 30;
  g.need = 99999;
  g.debuted = true;
  checkoutPreview(g);
  for (let i = 0; i < 300 && g.mode === "play"; i++)
    g.tick(1 / 60, 0, g.time >= 315.65 && g.night.house.bottle ? -1 : 0);
  expect(g.burstScore.count).toBeGreaterThanOrEqual(100);
  expect(g.mode).toBe("loot");
  expect(g.vault.prizes).toHaveLength(10);
});

import { expect, it } from "vitest";
import { heroes } from "@/lib/sales";
import { Shift, menu, caps, rioSource } from "./game";
import {
  rioRiff,
  oddMeter,
  leadVoice,
  singBack,
  feedback,
  waterBreak,
  rioMenu,
  rioPaths,
} from "./rio";
import { restore } from "./ledger";
import { lead } from "./story";
function make(...skills: number[]) {
  const s = new Shift(0, "rio");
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
      s.rio.tick(s, rioSource);
      s.time += 1 / 60;
    }
  };
  return { s, g, run };
}
it("starts with guitar and records the Rio recipe without leaking skills to other heroes", () => {
  const { s } = make();
  s.equipStarter();
  expect(lead(s)).toBe("rio");
  expect(s.upgrades[rioRiff]).toBe(1);
  expect(menu.slice(rioRiff, waterBreak + 1)).toEqual(rioMenu);
  expect(caps.length).toBe(menu.length);
  for (const id of heroes.filter((id) => id !== "rio"))
    expect(
      new Shift(0, id)
        .available([])
        .some((n) => n >= rioRiff && n <= waterBreak),
    ).toBe(false);
  s.level = 4;
  s.xp = s.need;
  s.tick(1 / 60, 0, 0);
  expect(s.choices).toEqual(rioPaths.map((p) => p.id));
  s.pick(leadVoice);
  expect(s.rio.path?.id).toBe(leadVoice);
  s.upgrades[leadVoice] = s.upgrades[rioRiff] = 2;
  expect(s.spotlight.superMove.ready(s)).toBe(true);
  expect(s.discoveries).toBeGreaterThan(0);
  expect(restore({ book: s.discoveries }).book).toBe(s.discoveries);
});
it("staggers after a sip and recovers earlier with water", () => {
  for (const water of [0, 1]) {
    const { s, run } = make();
    s.upgrades[waterBreak] = water;
    s.hp = 30;
    s.time = 8;
    run(1);
    expect(s.rio.sway(s)).not.toBe(0);
    expect(s.hp).toBe(30 + 4 * water);
    s.time = 12;
    expect(s.rio.sway(s) === 0).toBe(Boolean(water));
    s.time = 13;
    expect(s.rio.sway(s)).toBe(0);
  }
});
it("plays three drum accents per bar", () => {
  const { s, run } = make(oddMeter);
  s.time = 4;
  run(80);
  expect(s.totals[rioSource + 2]).toBe(3 * Math.round(s.power * 0.73));
});
it("protects Rio while jumping and attacks on landing", () => {
  const { s, run } = make(feedback);
  s.time = 6;
  run(1);
  expect(s.hurt).toBe(0.55);
  run(35);
  expect(s.totals[rioSource + 3]).toBeGreaterThan(0);
});
it("gets a delayed response from the distant audience", () => {
  const { s, g, run } = make(singBack);
  g.x = s.p.x + 240;
  s.time = 9;
  run(120);
  expect(g.hp).toBe(5000);
  run(40);
  expect(g.hp).toBeLessThan(5000);
});

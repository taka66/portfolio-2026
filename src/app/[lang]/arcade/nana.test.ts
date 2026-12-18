import { expect, it } from "vitest";
import { heroes } from "@/lib/sales";
import { Shift, menu, caps, nanaSource } from "./game";
import {
  danceStep,
  bento,
  mixDeck,
  familyMeal,
  smokeBreak,
  breakfast,
  nanaMenu,
  nanaPaths,
} from "./nana";
import { dawn } from "./mura";
import { restore } from "./ledger";
import { lead } from "./story";
function make(...skills: number[]) {
  const s = new Shift(0, "nana");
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
      s.nana.tick(s, nanaSource);
      s.time += 1 / 60;
    }
  };
  return { s, g, run };
}
it("starts with dance and records the Nana recipe without leaking skills to other heroes", () => {
  const { s } = make();
  s.equipStarter();
  expect(lead(s)).toBe("nana");
  expect(s.upgrades[danceStep]).toBe(1);
  expect(menu.slice(danceStep, breakfast + 1)).toEqual(nanaMenu);
  expect(caps.length).toBe(menu.length);
  for (const id of heroes.filter((id) => id !== "nana"))
    expect(
      new Shift(0, id)
        .available([])
        .some((n) => n >= danceStep && n <= breakfast),
    ).toBe(false);
  s.level = 4;
  s.xp = s.need;
  s.tick(1 / 60, 0, 0);
  expect(s.choices).toEqual(nanaPaths.map((p) => p.id));
  s.pick(mixDeck);
  expect(s.nana.path?.id).toBe(mixDeck);
  s.upgrades[mixDeck] = s.upgrades[danceStep] = 2;
  expect(s.spotlight.superMove.ready(s)).toBe(true);
  expect(s.discoveries).toBeGreaterThan(0);
  expect(restore({ book: s.discoveries }).book).toBe(s.discoveries);
});
it("raises vinyl damage with drinks, capped after six", () => {
  const { s, run } = make(danceStep);
  run(360);
  expect(s.nana.cups).toBe(1);
  expect(s.nana.strength(s)).toBeCloseTo(1.18);
  s.nana.cups = 14;
  expect(s.nana.strength(s)).toBeCloseTo(1.43);
});
it("slows guests only inside lingering smoke", () => {
  const { s, g, run } = make(smokeBreak);
  s.time = 6;
  s.nana.tick(s, nanaSource);
  run(61);
  expect(s.nana.slow(s, g)).toBeLessThan(1);
  g.x += 120;
  expect(s.nana.slow(s, g)).toBe(1);
  g.x -= 120;
  s.time += 5;
  expect(s.nana.slow(s, g)).toBe(1);
});
it("packs lunch on low HP and cooks once per awakening and once at dawn", () => {
  const { s, run } = make(bento, familyMeal, breakfast);
  s.hp = 20;
  run(90);
  expect(s.hp).toBe(34);
  s.spotlight.until = s.time + 6;
  run(90);
  expect(s.hp).toBe(42);
  expect(s.hurt).toBeGreaterThan(0);
  s.spotlight.until = 0;
  s.time = dawn;
  run(80);
  expect(s.hp).toBe(72);
  expect(s.nana.morning).toBe(true);
});
it("hits a distant guest with DJ bass", () => {
  const { s, g, run } = make(mixDeck);
  g.x += 116;
  run(80);
  expect(s.totals[nanaSource + 1]).toBeGreaterThan(0);
});

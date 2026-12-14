import { expect, it } from "vitest";
import { Shift } from "./game";
import { heroes } from "@/lib/sales";
import { lead, stories } from "./story";
import { regulars } from "./night";

it.each(heroes)("casts the playable hero in each %s story", (hero) => {
  const s = stories[hero];
  expect(s.opening.at(-1)?.[0]).toBe(hero);
  expect(s.closing.some((line) => line[0] === hero)).toBe(true);
  expect(s.encounters).toHaveLength(regulars.length - 1);
  for (const [a, b] of s.encounters) {
    expect(a[0]).not.toBe(b[0]);
    expect([a[0], b[0]]).toContain(hero);
  }
});
it.each(heroes)(
  "keeps %s dialogue readable during combat and interruptions",
  (hero) => {
    const g = new Shift(0, hero);
    expect(lead(g)).toBe(hero);
    g.time = 89.99;
    g.night.nextWave = 1;
    g.floor.nextEvent = Infinity;
    g.spawn = Infinity;
    g.tick(1 / 60, 0, 0);
    const [first, second] = stories[hero].encounters[0];
    expect(g.night.banner).toEqual(regulars[0]);
    expect(g.canTalk).toBe(false);
    g.time = g.night.until + 0.01;
    expect(g.canTalk).toBe(true);
    expect(g.banter.line).toEqual(first);
    g.banter.tick(2.59);
    g.mode = "pause";
    g.tick(0.05, 0, 0);
    g.mode = "play";
    g.spotlight.cutUntil = g.time + 0.5;
    g.tick(0.05, 0, 0);
    expect(g.canTalk).toBe(false);
    expect(g.banter.line).toEqual(first);
    g.spotlight.cutUntil = 0;
    g.tick(0.05, 0, 0);
    expect(g.banter.line).toEqual(second);
    g.banter.tick(2.6);
    expect(g.banter.line).toBeUndefined();
  },
);

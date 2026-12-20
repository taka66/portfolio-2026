import { it, expect, vi } from "vitest";
import { Shift } from "./game";
import { drawBossScene } from "./holdout";
function start(venue = "bar", hero: Shift["id"] = "manager") {
  const g = new Shift(0, hero);
  g.street = venue === "street";
  g.floor.club = venue === "club";
  g.boss = 4;
  g.time = 559.99;
  g.hurt = 30;
  g.spawn = g.cool = g.encore.nextSpecial = g.floor.nextEvent = Infinity;
  g.night.nextWave = 5;
  g.debuted = true;
  g.tick(1 / 60, 0, 0);
  return g;
}
it("telegraphs locked targets and plays the second verse once, without extending the clock", () => {
  const g = start(),
    b = g.finale!;
  g.intro = 0;
  g.nextMic = 0;
  g.tick(1 / 60, 1, 0);
  expect(g.hazards.map((h) => h.call)).toEqual(Array(5).fill("cross"));
  const x = g.hazards[0].x;
  g.tick(1 / 60, 1, 0);
  expect(g.hazards[0].x).toBe(x);
  const time = g.time;
  b.hp = b.max / 2;
  g.tick(1 / 60, 0, 0);
  expect(g.holdout?.second).toBe(true);
  expect(g.hazards).toHaveLength(0);
  expect(g.intro).toBeGreaterThan(1);
  while (g.intro > 0) g.tick(1 / 60, 0, 0);
  expect(g.time).toBe(time);
  for (const call of ["diagonal", "row", "diagonal", "column"]) {
    g.nextMic = g.time;
    g.tick(1 / 60, 1, 0);
    expect(g.intro).toBe(0);
    expect(g.hazards[0].call).toBe(call);
    expect(g.hazards.length).toBe(call === "diagonal" ? 5 : 7);
    expect(g.hazards.every((h) => h.call === call)).toBe(true);
    if (call === "row")
      expect(g.hazards.every((h) => h.y === g.p.y)).toBe(true);
    if (call === "column")
      expect(g.hazards.every((h) => h.x === g.p.x)).toBe(true);
    g.hazards = [];
  }
});
it("a lethal burst skips the second verse and pays one jackpot", () => {
  const g = start();
  g.intro = 0;
  g.nextMic = 0;
  g.tick(1 / 60, 0, 0);
  const b = g.finale!;
  g.damage(b, 100000);
  g.damage(b, 100000);
  expect(g.encore.finish).toBeGreaterThan(1);
  expect(g.hazards).toHaveLength(0);
  expect(g.vault.drops.map((d) => d.count)).toEqual([5]);
  const time = g.time;
  for (let i = 0; i < 60; i++) g.tick(1 / 60, 0, 0);
  expect(g.time).toBe(time);
  expect(g.holdout?.second).toBe(false);
});
it.each(["street", "club"])("keeps %s independent", (v) =>
  expect(start(v).holdout).toBeUndefined(),
);
it("keeps the three portraits in their own sprite rows at mobile sizes", () => {
  const drawImage = vi.fn(),
    noop = () => {};
  const c = {
    save: noop,
    restore: noop,
    translate: noop,
    fillRect: noop,
    drawImage,
  } as unknown as CanvasRenderingContext2D;
  for (const [w, h] of [
    [320, 560],
    [680, 280],
  ])
    for (const venue of ["owner", "holdout", "queen", "kai", "tomo"] as const)
      for (let i = 0; i < 3; i++) {
        drawBossScene(
          c,
          {} as HTMLImageElement,
          venue,
          i,
          1,
          w,
          h,
          false,
          true,
          noop,
        );
        const [, x, y, sw, sh, l, t, dw, dh] = drawImage.mock.calls.at(-1)!;
        expect(x + sw).toBe(576);
        expect(y).toBeGreaterThanOrEqual(i * 192);
        expect(y + sh).toBeLessThanOrEqual((i + 1) * 192);
        expect(l).toBeGreaterThanOrEqual(0);
        expect(l + dw).toBeLessThanOrEqual(w);
        expect(t + dh + 32).toBeLessThan(h);
      }
});
it.each(["street", "club"])(
  "shows all three %s scenes once and suspends the clock",
  (venue) => {
    const g = start(venue),
      b = g.finale!;
    expect(g.bossArt).toBe(venue === "street" ? "kai" : "tomo");
    expect(g.bossScene).toBe(0);
    const time = g.time;
    while (g.intro > 0) g.tick(1 / 60, 0, 0);
    if (venue === "street") {
      b.hp = b.max / 2;
      g.tick(1 / 60, 0, 0, true);
    } else g.damage(b, b.max);
    expect(g.bossScene).toBe(1);
    expect(g.intro).toBeGreaterThan(0);
    while (g.intro > 0) g.tick(1 / 60, 0, 0);
    expect(g.time).toBe(time);
    g.tick(1 / 60, 0, 0);
    expect(g.intro).toBe(0);
    if (g.kai) {
      g.damage(b, 100000);
      expect(b.hp).toBe(b.max / 2);
      for (let i = 0; i < 56; i++) g.tick(1 / 60, 0, 0);
    }
    g.damage(b, 100000);
    expect(g.bossScene).toBe(2);
    expect(g.encore.finish).toBe(1.25);
    expect(g.vault.drops).toHaveLength(1);
  },
);
it("loads Tomo for the final tour stop regardless of the opening venue", () => {
  const g = new Shift();
  g.floor.tour = true;
  expect(g.bossArt).toBe("tomo");
});

it("clears expired mic warnings even when the hit triggers recovery", () => {
  const g = start("bar", "kawa");
  g.hard = true;
  g.intro = g.nextMic = g.hurt = 0;
  g.hp = 40;
  for (let i = 0; i < 66; i++) g.tick(1 / 60, 0, 0);
  expect(g.kawa.rested).toBe(true);
  expect(g.mode).toBe("play");
  expect(g.hazards).toHaveLength(0);
});

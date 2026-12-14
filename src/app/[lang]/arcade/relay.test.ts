import { it, expect, vi } from "vitest";
import { Shift } from "./game";
import { spotlightSource, drawSpotlight } from "./spotlight";
import { drawRelay } from "./relay";
const source = spotlightSource + 1;
function setup(hero: "manager" | "staff" | "dj", team: number) {
  const g = new Shift(0, hero);
  g.random = () => 0.6;
  g.time = 2;
  g.kills = (team + 1) * 180;
  g.chain = 40;
  g.spotlight.team = team;
  g.add(0);
  g.add(4);
  for (const a of g.guests) a.hp = a.max = 50000;
  return g;
}
it.each([
  ["manager", 0, 3, 3, 24],
  ["manager", 1, 4, 7, 0],
  ["staff", 0, 5, 3, 0],
  ["dj", 2, 6, 13, 24],
] as const)(
  "times %s assist %i and credits each hit once",
  (hero, team, id, multiplier, shots) => {
    const g = setup(hero, team);
    const s = g.spotlight;
    s.tick(g);
    expect(s.cue).toBe(id);
    expect(g.guests[0].dazed > 0).toBe(id !== 4);
    expect(g.guests[1].dazed).toBe(0);
    const initial = g.totals[source];
    for (let i = 0; i < 150; i++) {
      g.time += 1 / 60;
      s.tick(g);
      s.tick(g);
    }
    expect(g.totals[source]).toBe(2 * multiplier * g.power);
    expect(g.totals[source]).toBeGreaterThan(initial);
    expect(g.shots).toHaveLength(shots);
    expect(g.shots.every((b) => b.source === source)).toBe(true);
    expect(s.team).toBe(team + 1);
    expect(s.relay.live(g.time)).toBe(false);
    expect(g.night.beats).toBe(0);
  },
);
it("waits for a chain, then defers awakening until the team finishes", () => {
  const g = setup("staff", 0);
  const s = g.spotlight;
  g.chain = 39;
  s.tick(g);
  expect(s.team).toBe(0);
  g.chain = 40;
  s.tick(g);
  expect(g.totals[source]).toBe(0);
  s.charge = 100;
  g.time += 1.4;
  s.tick(g);
  expect(s.count).toBe(0);
  g.time += 1;
  s.tick(g);
  expect(s.count).toBe(1);
});
it("draws four distinct cut-ins inside the atlas and viewport with reduced motion", () => {
  const drawImage = vi.fn(),
    noop = () => {};
  const ctx = {
    drawImage,
    save: noop,
    restore: noop,
    fillRect: noop,
    translate: noop,
  } as unknown as CanvasRenderingContext2D;
  const atlas = {} as HTMLImageElement;
  for (let i = 0; i < 4; i++) {
    const g = setup(i === 2 ? "staff" : "manager", [0, 1, 0, 2][i]);
    g.spotlight.tick(g);
    drawSpotlight(
      ctx,
      g,
      {} as HTMLImageElement,
      atlas,
      320,
      430,
      false,
      true,
      noop,
    );
    const [img, x, y, w, h, l, t, dw, dh] = drawImage.mock.calls.at(-1)!;
    expect(img).toBe(atlas);
    expect(x + w).toBe(640);
    expect(y).toBeGreaterThanOrEqual(i * 160);
    expect(y + h).toBeLessThanOrEqual((i + 1) * 160);
    expect(l).toBeGreaterThanOrEqual(0);
    expect(l + dw).toBeLessThanOrEqual(320);
    expect(t + dh).toBeLessThan(430);
    drawRelay(ctx, g, atlas, true);
  }
});
it("reveals the two wings and then the entire closing panel", () => {
  const g = setup("dj", 2);
  g.spotlight.tick(g);
  const drawImage = vi.fn(),
    noop = () => {};
  const ctx = {
    save: noop,
    restore: noop,
    translate: noop,
    fillRect: noop,
    drawImage,
  } as unknown as CanvasRenderingContext2D;
  const art = {} as HTMLImageElement;
  for (const [age, starts] of [
    [0.12, [0]],
    [0.34, [0, 425]],
    [0.5, [0]],
  ] as const) {
    g.time = 2 + age;
    drawImage.mockClear();
    drawSpotlight(ctx, g, art, art, 360, 640, false, false, noop);
    expect(drawImage.mock.calls.map((call) => call[1])).toEqual(starts);
    for (const call of drawImage.mock.calls)
      expect(call[2] + call[4]).toBeLessThanOrEqual(640);
    if (age === 0.5) expect(drawImage.mock.calls[0][3]).toBe(640);
  }
});

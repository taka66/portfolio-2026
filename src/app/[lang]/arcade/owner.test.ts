import { expect, it, vi } from "vitest";
import { Owner, crestPath } from "./owner";
import { Shift } from "./game";
import { Holdout } from "./holdout";

it("uses a single owner as the stage one finale", () => {
  const s = new Shift();
  s.boss = 4;
  s.time = 559.99;
  s.spawn = Infinity;
  s.night.nextWave = 5;
  s.tick(1 / 60, 0, 0);
  expect(s.bossArt).toBe("owner");
  expect(s.finale!.special).toBeInstanceOf(Owner);
  expect(s.finale!.max).toBe(71040);
  expect(s.guests.filter((g) => g.kind === 4)).toHaveLength(1);
});
it("cycles the crest, music patterns and the electric second set", () => {
  const s = new Shift();
  s.holdout = new Holdout();
  s.add(4, 0);
  const boss = s.guests[0],
    owner = new Owner(),
    sound = vi.spyOn(s, "sound");
  const crests = new Set<number>(),
    patterns = new Set<number>();
  for (let i = 0; i < 60 * 20; i++) {
    if (i === 300) s.holdout.second = true;
    owner.tick(s, boss, 1 / 60);
    if (owner.action === "throw") crests.add(owner.crest);
    if (owner.action === "chord") patterns.add(owner.pattern);
  }
  expect(crests.size).toBe(3);
  expect(patterns.size).toBe(3);
  expect(sound).toHaveBeenCalledWith("strum");
  expect(sound).toHaveBeenCalledWith("zing");
});
it("distinguishes the return, wave and one-way arc", () => {
  expect(crestPath(0, 0, 1).x).toBeCloseTo(0);
  expect(crestPath(1, 0, 0.25).y).toBeLessThan(0);
  expect(crestPath(2, 0, 1).x).toBe(350);
});

it("grows the next black crest while the previous one is in flight", () => {
  const s = new Shift();
  s.add(4, 0);
  const owner = new Owner(),
    g = s.guests[0];
  const drawImage = vi.fn(),
    noop = () => {};
  const c = {
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
    drawImage,
  } as unknown as CanvasRenderingContext2D;
  for (let i = 0; i < 3; i++) {
    owner.action = "throw";
    owner.age = 0.4;
    owner.crest = i;
    const poses = new Set<number>();
    for (let j = 0; j < 68; j++) {
      owner.tick(s, g, 1 / 60);
      drawImage.mockClear();
      owner.draw(c, g, {} as HTMLImageElement, false);
      const [, x, y] = drawImage.mock.calls[0];
      expect(y).toBe(960 + (((i + 1) % 3) * 4 + 3) * 110);
      poses.add(x);
      expect(drawImage.mock.calls[1].slice(1, 3)).toEqual([96 * i, 768]);
    }
    expect(poses.size).toBe(4);
  }
});

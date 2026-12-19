import { it, expect } from "vitest";
import { Shift } from "./game";
import { servicePose, drawServiceMune } from "./service";
import { djTrip } from "./dj";
import { signature, spotlightSource } from "./spotlight";
import { restore } from "./ledger";
import { clearTables, tables } from "./tables";
import { rewardAt } from "./vault";
it("lets Mune run service, swapping decks only while Tai is away", () => {
  for (const tai of [false, true]) {
    const actions = new Set<string>();
    for (let i = 0; i < 96 * 60; i++) {
      const t = i / 60,
        pose = servicePose(t, tai, false);
      actions.add(pose.action);
      if (!tai && pose.action === "decks")
        expect(djTrip(t, false)).not.toBeNull();
    }
    expect([...actions]).toEqual([
      "mix",
      "bass",
      "walk",
      "decks",
      "jump",
      "shot",
      "party",
    ]);
    expect(servicePose(24, tai, true).action).toBe("mix");
  }
});
it("keeps each service frame inside the correct sprite sheet", () => {
  for (const tai of [false, true]) {
    const frames = Array.from({ length: tai ? 18 : 16 }, () => ({
      width: 0,
      height: 0,
    }));
    frames[1] = { width: 384, height: 192 };
    frames[frames.length - (tai ? 4 : 7)] = { width: 384, height: 384 };
    frames[frames.length - (tai ? 2 : 5)] = { width: 384, height: 192 };
    const noop = () => {};
    const ctx = {
      save: noop,
      restore: noop,
      translate: noop,
      scale: noop,
      beginPath: noop,
      rect: noop,
      clip: noop,
      fillRect: noop,
      drawImage: (
        image: HTMLImageElement,
        x: number,
        y: number,
        w: number,
        h: number,
      ) => {
        expect(x + w).toBeLessThanOrEqual(image.width);
        expect(y + h).toBeLessThanOrEqual(image.height);
      },
    };
    for (let i = 0; i < 480; i++)
      drawServiceMune(
        ctx as unknown as CanvasRenderingContext2D,
        frames as HTMLImageElement[],
        i / 10,
        tai,
        false,
      );
  }
});
it.each(["manager", "staff", "dj"] as const)(
  "runs one automatic awakening and rotates assists for %s",
  (hero) => {
    const g = new Shift(0, hero);
    g.add(2);
    Object.assign(g.guests[0], { hp: 100000, x: g.p.x + 62, y: g.p.y });
    g.time = 1;
    const a = g.spotlight;
    a.gain(1, 120);
    a.tick(g);
    expect(a.count).toBe(1);
    if (hero === "manager") expect(g.shots).toHaveLength(10);
    else expect(g.totals[spotlightSource]).toBeGreaterThan(0);
    g.time = 7.1;
    a.tick(g);
    expect(a.active).toBe(false);
    a.gain(g.time, 50);
    expect(a.charge).toBe(0);
    for (let i = 1; i <= 3; i++) {
      g.time = i * 31;
      g.kills = i * 180;
      g.chain = 40;
      a.tick(g);
      a.tick(g);
      expect(a.team).toBe(i);
    }
    expect(a.cue).toBe(6);
  },
);
it("retains each new recipe and visitors across reloads", () => {
  for (const r of signature) {
    const g = new Shift();
    g.upgrades[r.base] = 2;
    g.upgrades[r.partner] = 1;
    g.upgrade(r.partner);
    expect(g.encore.evolution).toEqual(r.name);
    expect(restore({ book: g.discoveries }).book).toEqual(g.discoveries);
  }
  const g = new Shift();
  g.add(0);
  const guest = g.guests[0];
  guest.role = 11;
  g.damage(guest, 999);
  expect(g.kills).toBe(0);
  g.damage(guest, 999);
  expect(g.kills).toBe(1);
  expect(restore({ seen: g.spotlight.seen }).seen).toBe(1 << 11);
});
it("opens the fallen drum path for both sides without altering other matches", () => {
  for (const r of [11, 13, 23]) {
    const p = { ...tables[2] };
    clearTables(p, r, true);
    expect(p).toEqual(tables[2]);
    clearTables(p, r);
    expect(p).not.toEqual(tables[2]);
  }
});
it.each([
  [0.984, 10],
  [0.999, 12],
])("applies chest roll %f exactly once", (roll, count) => {
  const g = new Shift();
  g.upgrades[5] = 1;
  g.time = 2;
  g.vault.drop(g.p, 0, roll);
  expect(g.vault.collect(g, 0.01)).toBe(true);
  expect(g.vault.collect(g, 0.01)).toBe(false);
  expect(g.vault.prizes).toHaveLength(count);
  if (count === 12) {
    expect(g.vault.prizes[0]).toEqual({ id: 5, level: 2 });
    expect(g.upgrades[5]).toBeLessThanOrEqual(5);
  }
  expect(rewardAt(count, count - 1)).toBe(2470);
});
it("keeps anniversary difficulty and records separate", () => {
  const g = new Shift();
  g.anniversary = true;
  g.add(0);
  expect(g.guests[0].hp).toBe(20);
  const normal = new Shift();
  normal.add(0);
  expect(normal.guests[0].hp).toBe(16);
  const data = restore({ anniversaryBest: 815, best: 604, overtimeBest: 44 });
  expect(data).toMatchObject({
    anniversaryBest: 815,
    best: 604,
    overtimeBest: 44,
  });
});

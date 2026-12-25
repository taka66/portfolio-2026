import { it, expect } from "vitest";
import { Shift } from "./game";
import { restore } from "./ledger";
import { profiles, guestFrame, counts, addCounts, mergeCounts } from "./guests";
import { skillProgress } from "./GuestBook";

it("keeps previous unlocks without inventing totals and sanitizes counters", () => {
  const old = restore({ seen: 4095, book: 255, badges: 31 });
  expect(old.seen).toBe(4095);
  expect(old.guestKOs).toEqual(Array(profiles.length).fill(0));
  expect(restore({ guestKOs: [3, -2, 1.1, "8", null] }).guestKOs).toEqual([
    3,
    ...Array(profiles.length - 1).fill(0),
  ]);
  expect(skillProgress(old.badges)).toBe("5/5 · 100%");
  expect(skillProgress(9)).toBe("2/5 · 40%");
});
it("merges only newly earned KOs into the latest local save", () => {
  const base = counts([3, 2]),
    persisted = counts([5, 1, 6]);
  const next = addCounts(base, counts([1, 0, 1]));
  expect(mergeCounts(persisted, base, next)).toEqual(counts([6, 2, 7]));
  expect(mergeCounts(persisted, base, base)).toEqual(counts([5, 2, 6]));
});
it("tracks actual defeats once across revival, normal closing and overtime", () => {
  const g = new Shift();
  g.add(0);
  const guest = g.guests[0];
  guest.role = 11;
  g.damage(guest, 10000);
  expect(g.guestKOs[11]).toBe(0);
  g.damage(guest, 10000);
  g.damage(guest, 10000);
  expect(g.guestKOs[11]).toBe(1);
  const banked = addCounts(counts(), g.guestKOs);
  g.mode = "win";
  g.extend();
  expect(g.guestKOs).toEqual(counts());
  g.add(1);
  g.guests[1].role = 2;
  g.damage(g.guests[1], 999);
  const total = addCounts(banked, g.guestKOs);
  expect(total[11]).toBe(1);
  expect(total[2]).toBe(1);
});
it("ignores daily sessions and ordinary guests", () => {
  const g = new Shift();
  g.add(0);
  g.damage(g.guests[0], 999);
  g.daily = 1;
  g.add(1);
  g.guests[1].role = 7;
  g.damage(g.guests[1], 999);
  expect(g.guestKOs).toEqual(counts());
});
it("matches every profile to its live sprite and keeps each pose in the sheet", () => {
  const ordinary = new Shift();
  for (const [index, p] of profiles.entries()) {
    const g = p.skin >= 18 ? new Shift() : ordinary;
    g.time = 42;
    if (p.skin >= 18) {
      g.guests = [];
      // Test each saved profile independently of the order of the bar rotation.
      Object.assign(g, { regularIndex: [0,1,10,3,11,5,14,6,7,8,9,2,4,13,12].indexOf(p.skin-18) });
      g.night.nextWave = Infinity;
      g.time = 35;
      g.spawn = 0;
      g.encore.nextSpecial = Infinity;
      g.tick(1 / 60, 0, 0);
      const regular = g.arrival?.guest ?? g.visit?.guest ?? g.guests.find((a) => a.role === index)!;
      const base = p.skin === 18 || p.skin === 19 ? 792 : 660;
      const scale = 1 + g.time / 140 + (g.time / 128) ** 2;
      expect(regular.max).toBeCloseTo(base * scale);
      expect(regular.hp).toBe(regular.max);
    } else {
      g.encore.nextSpecial = 0;
      g.encore.tick(g, 1 / 60);
    }
    if (g.arrival) {
      g.spawn = g.cool = Infinity;
      for (let i = 0; i < 480 && g.arrival; i++) g.tick(1 / 60, 0, 0, true);
    }
    if (g.visit) {
      expect(g.visit.guest.role).toBe(index);
      g.spawn = g.cool = Infinity;
      for (let i = 0; i < 600 && g.visit; i++) g.tick(1 / 60, 0, 0, true);
    }
    expect(g.guests.find((a) => a.role === index)).toMatchObject({
      role: index,
      skin: p.skin,
    });
    for (let i = 0; i < 4; i++) {
      const { frame, steps } = guestFrame(p.skin, i);
      expect(frame).toBeGreaterThanOrEqual(0);
      expect(frame).toBeLessThan(steps ? 24 : 12);
    }
  }
});

it("shows new regulars first and keeps the all-unlocked preview separate from saves", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { GuestBook } = await import("./GuestBook");
  const record = restore({ seen: 5, guestKOs: [0, 0, 3] });
  const render = (fresh: number, sample = false) =>
    renderToStaticMarkup(
      createElement(GuestBook, { record, fresh, en: false, sample }),
    );
  expect(render(0)).toContain("集計前");
  expect(render(4)).toContain("3 KO");
  expect(render(4)).not.toContain("マイク独占");
  expect(render(0, true)).toContain("マイク独占");
  expect(record.seen).toBe(5);
});

it("pays the special guest bonus once and settles it at closing", () => {
  const g = new Shift();
  g.time = 35;
  g.spawn = 0;
  g.night.nextWave = Infinity;
  g.tick(1 / 60, 0, 0);
  const regular = g.guests.find((a) => a.special)!;
  const before = g.tips;
  g.time += 1.6;
  g.damage(regular, 9999);
  g.damage(regular, 9999);
  expect(g.tips).toBe(before + 3);
  g.mode = "win";
  g.extend();
  expect(g.tips).toBe(0);
});

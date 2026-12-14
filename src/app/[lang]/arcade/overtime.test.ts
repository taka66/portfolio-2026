import { expect, it } from "vitest";
import { Shift, duration } from "./game";
function closeBar() {
  const g = new Shift();
  g.mode = "win";
  g.boss = 5;
  g.time = duration;
  g.night.nextWave = 5;
  g.encore.nextSpecial = Infinity;
  g.spawn = Infinity;
  g.need = 9999;
  g.seed = 123;
  return g;
}
it("rotates the bar and gives each guest a distinct warning pattern", () => {
  const g = closeBar();
  g.extend();
  const ot = g.overtime!;
  expect(ot.interval).toBeLessThan(1);
  for (let i = 0; i < 3; i++) {
    g.time = duration + i * 60 + 29.9;
    g.tick(1 / 60, 0, 0);
    if (g.mode === "loot") {
      const paused = g.time;
      g.tick(1 / 60, 0, 0);
      expect(g.time).toBe(paused);
      g.vault.resume(g);
    }
    expect(ot.lap).toBe(i + 1);
    expect(ot.boss?.hp ?? 0).toBeLessThanOrEqual(0);
    g.time += 0.1;
    g.tick(1 / 60, 0, 0);
    const boss = ot.boss!;
    expect(boss.hp).toBeGreaterThan(0);
    expect(g.finale).toBeUndefined();
    g.time += 1;
    g.tick(1 / 60, 0, 0);
    expect(g.hazards).toHaveLength([3, 4, 6][i]);
    g.hazards = [];
    g.damage(boss, 999999);
  }
  expect(g.boss).toBe(5);
});
it("does not stack overtime bosses, even across rounds", () => {
  const g = closeBar();
  g.extend();
  const ot = g.overtime!;
  ot.tick(g, 30);
  const first = ot.boss;
  ot.tick(g, 91);
  expect(ot.boss).toBe(first);
  expect(ot.title[0]).toBe("二次会の幹事");
  expect(g.guests).toHaveLength(1);
});
it("leaves other venues alone", () => {
  const g = closeBar();
  g.floor.club = true;
  g.extend();
  expect(g.overtime).toBeUndefined();
});

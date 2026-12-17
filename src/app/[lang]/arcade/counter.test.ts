import { expect, it, vi } from "vitest";
import { Shift } from "./game";
import { equipment } from "./ledger";
import { bartender, decks } from "./counter";
import { mv } from "./mune";
import { vinyl, electric } from "./asa";

it.each(["manager", "staff"] as const)(
  "serves the player from the other bartender, %s",
  (id) => {
    const g = new Shift(0, id);
    g.random = () => 0.1;
    const host = bartender(g, false)!;
    expect(host.name).toBe(id === "staff" ? "Mune" : "Megu");
    g.p = { x: host.x, y: 35 };
    g.hp -= 20;
    const hp = g.hp;
    g.counter.tick(g, false);
    expect(g.hp).toBe(hp);
    g.time = 0.56;
    g.counter.tick(g, false);
    expect(g.hp).toBe(hp + 12);
    const power = g.power;
    g.time = 9;
    g.counter.tick(g, false);
    expect(g.counter.served).toBeUndefined();
    expect(g.power * 1.2).toBeCloseTo(power);
    expect(g.counter.nextDrink).toBe(32);
    g.owned = equipment.beer;
    g.time = 48;
    g.counter.tick(g, false);
    expect(g.counter.nextDrink).toBe(68);
  },
);
it("uses an expanding wave that hits an enemy and the player only once", () => {
  const g = new Shift();
  g.random = () => 0.1;
  g.time = 44;
  g.p = { x: decks.x, y: decks.y + 270 };
  g.add(2);
  const a = Object.assign(g.guests[0], { ...g.p, hp: 5000 });
  g.counter.tick(g, false);
  g.time = 45.4;
  g.counter.tick(g, false);
  expect(g.hp).toBe(g.maxHp);
  expect(a.hp).toBe(5000);
  g.time = 44 + 1.6 + 270 / 225;
  g.counter.tick(g, false);
  const hp = a.hp;
  expect(hp).toBeLessThan(5000);
  g.hurt = 0;
  g.counter.tick(g, false);
  expect(a.hp).toBe(hp);
  expect(g.hp).toBe(g.maxHp - 8);
});
it("keeps Tai mistakes in the bar and lets Kai serve the izakaya", () => {
  for (const g of [new Shift(0, "dj"), new Shift()]) {
    if (!g.isDj) g.street = true;
    g.random = () => 0;
    g.time = 44;
    g.counter.tick(g, false);
    expect(g.counter.mistake).toBe(-Infinity);
    if (g.street) expect(bartender(g, false)?.name).toBe("Hoppy");
  }
});
it.each([2, 3])(
  "reserves the final chord for max-level performances (Lv.%i)",
  (level) => {
    const g = new Shift();
    g.upgrades[mv] = level;
    g.add(0);
    Object.assign(g.guests[0], { x: g.p.x + 60, y: g.p.y, hp: 99999 });
    const burst = vi.spyOn(g.floor, "burst");
    for (let i = 0; i < 8; i++) {
      g.time = i * 0.5;
      g.mune.tick(g, 0.01);
    }
    expect(burst).toHaveBeenCalledTimes(level === 3 ? 1 : 0);
    const s = new Shift(0, "asa");
    const end = vi.spyOn(s.floor, "burst");
    s.upgrades[vinyl] = s.upgrades[electric] = level;
    for (let i = 0; i < 10; i++) {
      s.time = i * 0.5;
      s.asa.duet(s, 1, i);
    }
    expect(end).toHaveBeenCalledTimes(level === 3 ? 1 : 0);
  },
);
it.each([
  [210, 1, "mohawk"],
  [480, 3, "hoodie"],
  [560, 4, "mohawk"],
] as const)("promotes a regular in the bar at %i", (time, index, type) => {
  const g = new Shift();
  g.time = time - 0.005;
  g.boss = index;
  g.random = () => 0.1;
  g.spawn = Infinity;
  g.night.nextWave = 5;
  g.tick(0.01, 0, 0);
  expect(g.guests.some((a) => a.kind === 4 && a.special?.type === type)).toBe(
    true,
  );
  if (index === 4) expect(g.finale?.regular).toBe(4);
});

it("leaves a safe opening in the wave for both sides", () => {
  const g = new Shift();
  g.counter.mistake = 44;
  g.time = 44 + 1.6 + 270 / 225;
  g.p = { x: decks.x + 270 * Math.cos(1.95), y: decks.y + 270 * Math.sin(1.95) };
  g.add(1);
  const a = Object.assign(g.guests[0], { ...g.p, hp: 5000 });
  g.counter.tick(g, false);
  expect(g.hp).toBe(g.maxHp);
  expect(a.hp).toBe(5000);
});

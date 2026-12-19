import { riff } from "./mune";
import { grade } from "./encore";
import { balance, buy, restore, settle, wardrobeMask } from "./ledger";
import { booth } from "./night";
import { expect, it, vi } from "vitest";
import { Shift, duration, caps, finishes, bottleEvolution } from "./game";
const run = (g: Shift, n: number, x = 0) => {
  for (let i = 0; i < n; i++) g.tick(1 / 60, x, 0);
};
it("throws automatically and collects a nearby tip", () => {
  const g = new Shift();
  g.time = 1;
  g.spawn = 10;
  g.add(0);
  Object.assign(g.guests[0], { x: g.p.x + 65, y: g.p.y });
  run(g, 32);
  expect(g.kills).toBe(1);
  expect(g.xp).toBe(1);
});
it("stops on a unique upgrade offer and resumes only after a valid choice", () => {
  const g = new Shift();
  g.xp = g.need;
  g.upgrades[0] = caps[0];
  run(g, 1);
  expect(g.mode).toBe("pick");
  expect(new Set(g.choices).size).toBe(3);
  expect(g.choices).not.toContain(0);
  g.pick(0);
  const t = g.time;
  run(g, 120);
  expect(g.time).toBe(t);
  const id = g.choices[0];
  g.pick(id);
  expect(g.upgrades[id]).toBe(1);
  g.mode = "pause";
  run(g, 30);
  expect(g.time).toBe(t);
});
it("rewards a combo and ends fever", () => {
  const g = new Shift();
  for (let i = 0; i < 52; i++) {
    if (i === 19) expect(g.fever).toBe(0);
    g.add(0);
    g.damage(g.guests[i], 999);
  }
  expect(g.fever).toBe(4);
  g.fever = 0.01;
  run(g, 1);
  expect(g.fever).toBe(0);
});
it.each([0, 1])(
  "telegraphs a mic and checks the landing position, move=%i",
  (x) => {
    const g = new Shift();
    g.time = 11;
    g.spawn = 10;
    g.add(0, 0);
    g.guests[0].skin = 14;
    run(g, 1);
    expect(g.hazards.length).toBe(1);
    run(g, 70, x);
    expect(g.hp).toBe(x ? 100 : 83);
  },
);
it("ends a shift and freezes results", () => {
  const g = new Shift(2);
  expect(g.maxHp).toBe(110);
  g.add(4);
  g.finale = g.guests[0];
  g.finale.hp = 0;
  g.time = duration - 0.01;
  run(g, 100);
  expect(g.mode).toBe("win");
  expect(g.time).toBe(duration);
});
it("makes standing still risky and allows a moving build to finish", () => {
  let seed = 87;
  const random = vi
    .spyOn(Math, "random")
    .mockImplementation(
      () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    );
  try {
    for (const moving of [false, true]) {
      const g = new Shift();
      // Allow for the entrance, second verse and knockout while the shift clock is frozen.
      for (let i = 0; i < (duration + 6) * 60; i++) {
        if (g.mode === "booking") g.night.house.answer(g, false);
        if (g.mode === "loot") g.vault.resume(g);
        if (g.choosingPath) g.pick(g.choices[0]);
        if (g.mode === "pick")
          g.pick(
            [
              0, 3, 1, 2, 4, 5, 10, 14, 15, 18, 13, 12, 9, 11, 16, 17, 7, 6, 8,
              19,
            ].find((id) => g.choices.includes(id)) ?? g.choices[0],
          );
        if (g.mode !== "play") break;
        const a = g.time * 0.73;
        g.tick(1 / 60, moving ? Math.cos(a) : 0, moving ? Math.sin(a) : 0);
      }
      expect(g.mode).toBe(moving ? "win" : "lost");
      if (moving) {
        expect(g.boss).toBe(5);
        expect(g.time).toBe(duration);
      }
    }
  } finally {
    random.mockRestore();
  }
}, 15000);
it("keeps the dress on during Showtime and restores permanent layers afterwards", () => {
  const g = new Shift();
  for (const id of [14, 14, 15]) {
    g.mode = "pick";
    g.choices = [id];
    g.pick(id);
    expect(g.drinks.getLook(g)).toBe(id === 15 ? 3 : g.upgrades[14]);
  }
  run(g, 1);
  expect(g.shots.filter((b) => b.star)).toHaveLength(10);
  g.drinks.show = 0.01;
  run(g, 1);
  expect(g.drinks.getLook(g)).toBe(2);
  g.hype = 99;
  g.add(0);
  g.damage(g.guests[0], 999);
  expect(g.drinks.getLook(g)).toBe(2);
  g.time = 24;
  run(g, 1);
  expect(g.drinks.getLook(g)).toBe(3);
});
it("boosts damage and sways while moving without idle drift", () => {
  const g = new Shift();
  const base = g.power;
  g.upgrades[18] = 4;
  expect(g.power).toBe(base * 2);
  const start = { ...g.p };
  run(g, 20);
  expect(g.p).toEqual(start);
  run(g, 12, 1);
  expect(g.p.x).toBeGreaterThan(start.x);
  expect(g.p.y).not.toBe(start.y);
});
it("serves shots, heals, and knocks guests away independently", () => {
  const g = new Shift();
  g.hp = 60;
  g.add(2);
  const a = g.guests[0];
  a.x = g.p.x + 40;
  a.y = g.p.y;
  a.hp = 600;
  g.upgrades[12] = g.upgrades[13] = g.upgrades[16] = 1;
  g.drinks.tick(g, 1 / 60);
  expect(a.dazed).toBeGreaterThan(0);
  expect(g.hp).toBe(67);
  expect(a.x - g.p.x).toBeGreaterThan(100);
  g.drinks.tick(g, 1 / 60);
  expect(g.hp).toBe(67);
});
it("chains lemon, pierces with champagne and leaves wine on the floor", () => {
  const g = new Shift();
  for (let i = 0; i < 3; i++) {
    g.add(0);
    Object.assign(g.guests[i], { x: g.p.x + 55 + i * 70, y: g.p.y, hp: 500 });
  }
  g.upgrades[9] = g.upgrades[10] = g.upgrades[11] = 1;
  g.specials.tick(g, 1 / 60);
  expect(g.specials.arcs).toHaveLength(3);
  expect(g.specials.jets).toHaveLength(1);
  expect(g.specials.pools).toHaveLength(1);
  expect(g.guests.every((a) => a.hp < 460)).toBe(true);
});
it("redraws distinct offers only during picks, and earns a redraw per VIP", () => {
  const g = new Shift();
  g.redraw();
  expect(g.redraws).toBe(2);
  g.level = 2;
  g.offer();
  for (let i = 0; i < 2; i++) {
    const old = g.choices;
    g.redraw();
    expect(g.choices).toHaveLength(3);
    expect(g.choices.some((id) => old.includes(id))).toBe(false);
  }
  const last = g.choices;
  g.redraw();
  expect(g.choices).toBe(last);
  g.pick(last[0]);
  g.boss = 1;
  g.add(4);
  g.damage(g.guests[0], 999);
  expect(g.redraws).toBe(1);
  g.upgrades = [...caps];
  g.upgrades[0] = 0;
  g.offer();
  g.redraw();
  expect(g.redraws).toBe(1);
  expect(g.canRedraw).toBe(false);
});
it("mixes three distinct recipes, even when the partner is picked first", () => {
  const g = new Shift();
  for (const id of [12, 9, 10, 15, 17, 11]) {
    g.mode = "pick";
    g.choices = [id];
    g.pick(id);
  }
  for (let i = 0; i < 5; i++) {
    g.add(0);
    Object.assign(g.guests[i], { x: g.p.x + 20 + i * 50, y: g.p.y, hp: 500 });
  }
  g.specials.tick(g, 1 / 60);
  expect(g.specials.arcs).toHaveLength(5);
  expect(g.guests.every((a) => a.dazed > 0)).toBe(true);
  expect(g.specials.jets).toHaveLength(3);
  expect(g.specials.pools[0].r).toBe(36);
});
it("does not triple hit at the base of a fan and traps guests in spiced wine", () => {
  const g = new Shift();
  g.upgrades[10] = g.upgrades[15] = 1;
  g.add(0);
  const a = g.guests[0];
  Object.assign(a, { ...g.p, hp: 500 });
  const hit = vi.spyOn(g, "damage");
  g.specials.tick(g, 1 / 60);
  expect(hit).toHaveBeenCalledTimes(1);
  g.upgrades[11] = g.upgrades[17] = 1;
  g.specials.tick(g, 1 / 60);
  expect(a.dazed).toBeGreaterThan(0);
});
it("opens with projectiles and locks Showtime even on redraw until halfway", () => {
  const g = new Shift();
  g.level = 2;
  g.offer();
  expect(g.choices).toEqual([riff, 0, 1]);
  g.redraw();
  expect(g.choices).not.toContain(15);
  g.pick(g.choices[0]);
  g.wardrobe = 15;
  g.time = 299.99;
  g.boss = 2;
  g.night.nextWave = 3;
  expect(g.available([])).not.toContain(15);
  run(g, 1);
  expect(g.choices[0]).toBe(15);
  g.pick(15);
  expect(g.drinks.show).toBe(7);
});
it("keeps lifetime tips, prevents double spending and applies equipment on opening", () => {
  const a = restore({ tips: 45, best: 120 });
  const b = buy(buy(a, 0), 1);
  expect(balance(b)).toBe(0);
  expect(b.tips).toBe(45);
  expect(buy(b, 2)).toBe(b);
  expect(buy(b, 0)).toBe(b);
  const g = new Shift(1, "manager", undefined, b.owned);
  expect(g.upgrades[0] + g.upgrades[4]).toBe(2);
  g.upgrades[9] = g.upgrades[12] = 1;
  expect(g.discoveries).toBe(1 | (1 << 5));
});
it("pulses eight times on the half-beat and stops during pause", () => {
  const g = new Shift(0, "manager", undefined, 4);
  g.p = { ...booth };
  g.time = 20;
  g.spawn = 20;
  const sound = vi.fn();
  g.sound = sound;
  run(g, 1);
  expect(g.night.djReady).toBeCloseTo(50, 1);
  g.mode = "pause";
  run(g, 120);
  expect(g.night.beats).toBe(8);
  g.mode = "play";
  run(g, 250);
  expect(sound.mock.calls.filter((a) => a[0] === "bass")).toHaveLength(8);
});
it("runs scheduled crowds and a late three-drink burst", () => {
  const g = new Shift();
  g.time = 59.99;
  g.spawn = 9;
  run(g, 1);
  expect(g.night.nextWave).toBe(1);
  expect(g.guests.length).toBe(12);
  g.upgrades[18] = 3;
  g.time = 299.99;
  run(g, 1);
  expect(g.night.rushUntil).toBeCloseTo(306, 1);
});
it("keeps the halfway menu at three even at an early level", () => {
  const g = new Shift();
  g.wardrobe = 15;
  g.level = 4;
  g.time = 300;
  g.offer();
  expect(g.choices).toHaveLength(3);
  expect(g.choices[0]).toBe(15);
});
it("telegraphs a different formation for each regular", () => {
  const layouts = new Set<string>();
  for (let i = 1; i <= 5; i++) {
    const g = new Shift();
    g.boss = i;
    g.add(4);
    g.nextMic = 0;
    g.time = 1;
    g.spawn = 10;
    run(g, 1);
    layouts.add(JSON.stringify(g.hazards.map((h) => [h.x, h.y])));
  }
  expect(layouts.size).toBe(5);
});
it("advances steps with walking distance and freezes them during stun", () => {
  const g = new Shift();
  g.time = 1;
  g.spawn = 10;
  g.add(0, 0);
  const a = g.guests[0];
  a.skin = 16;
  run(g, 8);
  expect(a.step).toBeGreaterThan(0);
  const at = a.step;
  a.dazed = 1;
  run(g, 8);
  expect(a.step).toBe(at);
});
it("uses the appropriate alternate poses for the entire crowd", async () => {
  const { walkCell } = await import("./walk");
  for (let id = 4; id < 16; id++) {
    expect(walkCell(id, 0)).toBe(-1);
    expect(walkCell(id, 1)).toBeGreaterThanOrEqual(12);
    expect(walkCell(id, 1)).toBeLessThan(24);
  }
  for (const id of [16, 17])
    expect(new Set([0, 1, 2, 3].map((f) => walkCell(id, f))).size).toBe(4);
});
it.each([
  [0, 3],
  [0.5, 4],
  [0.85, 5],
  [0.96, 7],
])("opens a VIP chest once with roll %f", (roll, count) => {
  const g = new Shift();
  g.vault.drop(g.p, 0, roll);
  g.time = 0.4;
  g.spawn = 100;
  g.xp = g.need;
  run(g, 1);
  expect(g.mode).toBe("play");
  run(g, 5);
  expect(g.mode).toBe("loot");
  expect(g.vault.prizes).toHaveLength(count);
  expect(new Set(g.vault.prizes.slice(0, 5).map((p) => p.id)).size).toBe(Math.min(5, count));
  expect(g.slots.shared).toBeLessThanOrEqual(5);
  expect(g.upgrades.reduce((a, b) => a + b, 0)).toBe(count);
  expect(g.upgrades.slice(14, 16)).toEqual([0, 0]);
  expect(g.upgrades[18]).toBe(0);
  const time = g.time;
  run(g, 120);
  expect(g.time).toBe(time);
  g.vault.resume(g);
  g.vault.resume(g);
  expect(g.shots.length).toBe(count * 6);
  run(g, 36);
  expect(g.mode).toBe("play");
  run(g, 10);
  expect(g.mode).toBe("pick");
});
it("rewards capped builds and never duplicates the drop", () => {
  const g = new Shift();
  g.boss = 1;
  g.add(4);
  const a = g.guests[0];
  g.damage(a, 99999);
  g.damage(a, 99999);
  expect(g.vault.drops).toHaveLength(1);
  g.upgrades = caps.map((x) => (Number.isFinite(x) ? x : 0));
  const power = g.power;
  g.time = 2;
  expect(g.vault.collect(g, 1 / 60)).toBe(true);
  expect(g.vault.bonus).toBeGreaterThanOrEqual(3);
  expect(g.power).toBeGreaterThan(power);
});
it("spills in the direction of movement and clears old wine", () => {
  const g = new Shift();
  g.upgrades[11] = 1;
  g.specials.tick(g, 0.01);
  g.p.y += 35;
  g.specials.tick(g, 0.2);
  expect(g.specials.pools[1].angle).toBeCloseTo(Math.PI / 2);
  g.specials.tick(g, 3);
  expect(g.specials.pools.length).toBe(1);
});

it("evolves bottles once both skills reach level three, even through a rare pick", () => {
  const g = new Shift();
  g.upgrades[0] = 3;
  g.upgrades[3] = 1;
  g.choices = [3, 1, 2];
  g.rareChoice = 3;
  g.mode = "pick";
  g.pick(3);
  expect(g.upgrades[3]).toBe(3);
  expect(g.cascade).toBe(true);
  expect(g.rareChoice).toBeNull();
  g.spawn = 100;
  g.time = 30;
  g.add(2);
  Object.assign(g.guests[0], { x: g.p.x + 150, y: g.p.y });
  run(g, 1);
  expect(g.shots).toHaveLength(4);
  expect(g.shots.every((b) => b.cascade)).toBe(true);
});

it("launches the closing volley independently of fever or an evolved weapon", () => {
  const g = new Shift();
  g.time = 510;
  g.boss = 4;
  g.night.nextWave = 4;
  g.volleys = 3;
  g.spawn = 100;
  g.add(2);
  Object.assign(g.guests[0], { x: g.p.x + 150, y: g.p.y });
  run(g, 1);
  expect(g.shots).toHaveLength(9);
  expect(g.shots.filter((b) => b.cascade)).toHaveLength(8);
});

it("holds combat for the final entrance and awards a jackpot on defeat", () => {
  const g = new Shift();
  g.time = 559.99;
  g.boss = 4;
  g.night.nextWave = 5;
  g.debuted = true;
  g.spawn = 50;
  run(g, 1);
  const now = g.time;
  const boss = g.finale!;
  expect(boss.regular).toBe(4);
  run(g, 60, 1);
  expect(g.time).toBe(now);
  expect(g.hazards).toHaveLength(0);
  run(g, 75);
  expect(g.time).toBeGreaterThan(now);
  g.damage(boss, 100000);
  expect(g.vault.drops[0].count).toBe(5);
});
it("offers the director after three minutes, holds the scene and calls action once", () => {
  const g = new Shift();
  g.wardrobe = 7;
  expect(g.available([])).not.toContain(19);
  g.time = 180;
  g.offer();
  expect(g.choices).toContain(19);
  g.pick(19);
  g.spawn = 10;
  g.cool = 10;
  g.night.nextWave = 2;
  g.boss = 1;
  g.encore.nextSpecial = 200;
  g.encore.nextAssist = 200;
  g.add(0, 0);
  const guest = g.guests[0];
  const x = guest.x;
  run(g, 100);
  expect(guest.x).toBe(x);
  expect(g.totals[19]).toBe(0);
  run(g, 30);
  expect(g.encore.cut).toBe(0);
  expect(g.totals[19]).toBeGreaterThan(0);
  const total = g.totals[19];
  run(g, 20);
  expect(g.totals[19]).toBe(total);
  g.time = 200.1;
  run(g, 1);
  expect(g.encore.cut).toBeGreaterThan(2);
});
it("carries only additional tips into overtime", () => {
  const g = new Shift();
  g.add(4);
  g.finale = g.guests[0];
  g.finale.hp = 0;
  g.time = 599.99;
  run(g, 1);
  expect(g.mode).toBe("win");
  expect(g.revenue).toBe(50000);
  const paid = g.tips;
  g.extend();
  expect(g.tips).toBe(0);
  g.kills += 15;
  expect(g.revenue).toBe(0);
  g.extend();
  expect(g.tips).toBe(1);
  expect(g.paidTips).toBe(paid);
  run(g, 1);
  expect(g.time).toBeGreaterThan(600);
});
it("keeps all eight recipes and five badges across reload", () => {
  const g = new Shift();
  g.upgrades.fill(1);
  expect(g.discoveries).toBe(255);
  expect(restore({ book: g.discoveries, badges: 63 })).toMatchObject({
    book: 255,
    badges: 31,
  });
});
it("freezes nearby customers with tea on ice", () => {
  const g = new Shift();
  g.add(2);
  Object.assign(g.guests[0], { x: g.p.x + 95, y: g.p.y, hp: 200 });
  g.upgrade(13);
  g.upgrade(4);
  run(g, 1);
  expect(g.guests[0].dazed).toBeGreaterThan(1);
  expect(g.totals[13]).toBeGreaterThan(0);
});
it("shows both simultaneous mixes in order and holds their timers on pause", () => {
  const g = new Shift();
  g.time = 2;
  g.spawn = 10;
  g.upgrades[9] = g.upgrades[10] = 1;
  const ready = finishes(g.upgrades, 3);
  expect(ready).toHaveLength(2);
  g.upgrade(3);
  expect(g.encore.evolution).toEqual(ready[0].name);
  g.mode = "pause";
  run(g, 120);
  expect(g.encore.evolution).toEqual(ready[0].name);
  g.mode = "play";
  run(g, 94);
  expect(g.encore.evolution).toEqual(ready[1].name);
  run(g, 94);
  expect(g.encore.evolution).toBeUndefined();
  expect(finishes(g.upgrades, 3)).toHaveLength(0);
});
it("previews the cascade only when a rare double upgrade crosses its threshold", () => {
  const g = new Shift();
  g.upgrades[3] = 3;
  g.upgrades[0] = 1;
  expect(finishes(g.upgrades, 0)).toHaveLength(0);
  expect(finishes(g.upgrades, 0, 2).map((r) => r.name)).toEqual([
    bottleEvolution.name,
  ]);
  g.mode = "pick";
  g.choices = [0];
  g.rareChoice = 0;
  g.pick(0);
  expect(g.cascade).toBe(true);
  expect(g.encore.evolution).toEqual(bottleEvolution.name);
});
it("signals S once when crossing forty and clears the chain after inactivity", () => {
  const g = new Shift();
  g.time = 1;
  g.spawn = 8;
  g.chain = 39;
  g.sound = vi.fn();
  for (let i = 0; i < 2; i++) {
    g.add(0);
    g.damage(g.guests[i], 999);
  }
  expect(
    vi.mocked(g.sound).mock.calls.filter(([id]) => id === "top"),
  ).toHaveLength(1);
  run(g, 160);
  expect(g.chain).toBe(0);
});
it.each([
  [40, 8],
  [75, 16],
  [120, 36],
  [240, 36],
])("caps the cheers relay at combo %i", (threshold, limit) => {
  const g = new Shift();
  g.time = 3;
  g.spawn = 20;
  g.chain = threshold - 1;
  g.sound = vi.fn();
  for (let i = 0; i < 45; i++) {
    g.add(0, 0);
    g.guests[i].hp = 1;
  }
  g.damage(g.guests[0], 100);
  g.mode = "pause";
  run(g, 90);
  expect(g.kills).toBe(1);
  g.mode = "play";
  for (let i = 0; i < 15; i++) {
    g.time += 0.1;
    g.encore.tick(g, 0.1);
  }
  expect(g.kills).toBe(limit + 1);
  expect(g.totals[22]).toBe(limit);
  expect(
    vi.mocked(g.sound).mock.calls.filter(([id]) => id === "cheers"),
  ).toHaveLength(threshold >= 120 ? 1 : 0);
});
it("cannot relay across an empty floor or hit a guest twice", () => {
  const g = new Shift();
  g.chain = 39;
  g.add(0, 0);
  g.add(0, 0);
  g.add(0, Math.PI);
  g.guests[1].hp = g.guests[2].hp = 1000;
  g.damage(g.guests[0], 100);
  for (let i = 0; i < 10; i++) {
    g.time += 0.1;
    g.encore.tick(g, 0.1);
  }
  expect(g.guests[2].hp).toBe(1000);
  expect(g.totals[22]).toBeGreaterThan(0);
  expect(g.effects.filter((f) => f.from)).toHaveLength(1);
});
it("accelerates the first six reveals and holds the last royal reward", async () => {
  const { rewardAt } = await import("./vault");
  const beats = Array.from({ length: 7 }, (_, i) => rewardAt(7, i));
  expect(beats[5] - beats[4]).toBeLessThan(beats[1] - beats[0]);
  expect(beats[6] - beats[5]).toBeGreaterThan(500);
  expect(rewardAt(5, 4)).toBe(1140);
});

it("carries forward known legacy progress only once", () => {
  const a = restore({ best: 200, unlocked: 3 });
  expect(a.revenue).toBe(100000);
  expect(a.clears).toBe(1);
  expect(restore({ ...a, best: 999 })).toEqual({ ...a, best: 999 });
});
it("gates outfits across losses, wins, rerolls and the halfway menu", () => {
  const g = new Shift();
  g.time = 301;
  g.boss = 2;
  g.spawn = 10;
  for (const id of [14, 15, 19]) expect(g.available([])).not.toContain(id);
  run(g, 1);
  expect(g.mode).toBe("play");
  const first = settle(restore(null), 100000, false);
  expect(first.unlocks).toBe(1);
  g.wardrobe = wardrobeMask(first);
  expect(g.available([])).toContain(14);
  g.upgrades[14] = 1;
  expect(g.available([])).not.toContain(14);
  const second = settle(first, 900000, true);
  expect(second.unlocks).toBe(6);
  g.wardrobe = wardrobeMask(second);
  g.offer();
  expect(g.choices).toContain(19);
  g.redraw();
  expect(g.choices).not.toContain(15);
  expect(settle(second, 500, true).unlocks).toBe(8);
  expect(settle({ ...second, revenue: 999000 }, 500, true).unlocks).toBe(0);
});
it("fails at closing with a living headliner", () => {
  const g = new Shift();
  g.time = 599.99;
  g.add(4);
  g.finale = g.guests[0];
  run(g, 1);
  expect(g.mode).toBe("lost");
  g.extend();
  expect(g.endless).toBe(false);
});

it("requires 240 uninterrupted no-hit KOs for SSS and banks bonuses from KO 75", () => {
  const g = new Shift();
  const ko = () => {
    g.add(0, 0);
    g.damage(g.guests[g.guests.length - 1], 9999);
    g.guests.length = 0;
  };
  for (let i = 0; i < 74; i++) ko();
  expect(g.cleanKOs).toBe(0);
  ko();
  expect(g.cleanKOs).toBe(1);
  expect(g.revenue).toBe(75 * 600 + 100);
  for (let i = 75; i < 239; i++) ko();
  expect(grade(g.chain, g.cleanChain)).toBe("SS");
  ko();
  expect(grade(g.chain, g.cleanChain)).toBe("SSS");
  g.takeHit(1, 0.5, 0);
  expect(g.chain).toBe(240);
  expect(g.cleanChain).toBe(0);
  expect(grade(g.chain, g.cleanChain)).toBe("SS");
  ko();
  expect(g.cleanKOs).toBe(166);
  expect(g.cleanChain).toBe(1);
  g.comboTime = 0.001;
  g.hitStop = 0;
  g.tick(1 / 60, 0, 0);
  expect(g.cleanChain).toBe(0);
  expect(g.cleanKOs).toBe(166);
});

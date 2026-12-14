import { it, expect, vi } from "vitest";
import { Shift, finishes } from "./game";
import { Mixer } from "./audio";
import { superRecipe } from "./ultimate";
import { spotlightSource } from "./spotlight";

it.each(["manager", "staff", "dj"] as const)(
  "evolves %s once, on the next live crowd, then requires a refill",
  (hero) => {
    const g = new Shift(0, hero),
      s = g.spotlight,
      u = s.superMove,
      r = superRecipe(g);
    g.time = 1;
    g.upgrades[r.base] = 2;
    g.upgrades[r.partner] = 1;
    s.tick(g);
    expect(u.unlocked).toBe(false);
    expect(finishes(g.upgrades, r.partner)).toContain(r);
    g.upgrade(r.partner);
    s.tick(g);
    expect(s.charge).toBe(100);
    g.time = 3;
    s.tick(g);
    expect(s.active).toBe(false);
    g.add(0);
    const a = g.guests[0];
    Object.assign(a, { x: g.p.x + 80, y: g.p.y, hp: 100000 });
    s.tick(g);
    expect(u.live(g.time)).toBe(true);
    expect(s.charge).toBe(0);
    const mixer = new Mixer();
    const note = vi.spyOn(mixer, "note").mockImplementation(() => {});
    vi.spyOn(mixer, "battle").mockImplementation(() => {});
    g.mode = "play";
    mixer.music(g);
    if (g.isDj) expect(note).not.toHaveBeenCalled();
    g.time = 4;
    s.tick(g);
    mixer.music(g);
    expect(note).toHaveBeenCalled();
    const n = note.mock.calls.length;
    mixer.music(g);
    expect(note).toHaveBeenCalledTimes(n);
    if (g.isStaff || g.isDj) expect(a.dazed).toBeGreaterThan(0);
    else expect(u.targets).toHaveLength(1);
    for (let i = 1; i <= 9; i++) {
      g.time = 4 + i * 0.5;
      s.tick(g);
      const hp = a.hp;
      s.tick(g);
      expect(a.hp).toBe(hp);
    }
    if (g.isStaff) expect(g.staff.rideEnd).toBe(9);
    expect(g.totals[spotlightSource]).toBeGreaterThan(0);
    g.time = 9;
    s.tick(g);
    expect(s.active).toBe(false);
    g.time = 12;
    s.tick(g);
    expect(s.count).toBe(1);
    s.gain(g.time, 100);
    s.tick(g);
    expect(s.count).toBe(2);
  },
);
it.each(["manager", "staff", "dj"] as const)(
  "plays a full %s super through the game loop and freezes on pause",
  (hero) => {
    const g = new Shift(0, hero),
      r = superRecipe(g);
    g.need = 999;
    g.upgrades[r.base] = g.upgrades[r.partner] = 2;
    for (let i = 0; i < 16; i++) {
      g.add(0);
      Object.assign(g.guests[i], {
        x: g.p.x + 120 * Math.cos(i),
        y: g.p.y + 120 * Math.sin(i),
        hp: 5000,
        max: 5000,
        speed: 0,
      });
    }
    for (let i = 0; i < 150; i++) g.tick(1 / 60, 0, 0);
    expect(g.spotlight.superMove.live(g.time)).toBe(true);
    if (g.isStaff) expect(g.staff.riding).toBe(true);
    const t = g.time;
    g.mode = "pause";
    g.tick(1, 1, 0);
    expect(g.time).toBe(t);
    g.mode = "play";
    for (let i = 0; i < 240; i++) g.tick(1 / 60, 0, 0);
    expect(g.spotlight.active).toBe(false);
    expect(g.staff.riding).toBe(false);
    expect(g.totals[spotlightSource]).toBeGreaterThan(0);
    expect(g.totals.every(Number.isFinite)).toBe(true);
  },
);

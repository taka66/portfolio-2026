import { expect, it } from "vitest";
import { Shift, caps, menu, setlogSource } from "./game";
import { setlog, setlogCard } from "./setlog";
import { heroes } from "@/lib/sales";

it("offers Setlog to Asa and Kawa at level 9 only", () => {
  expect(menu[setlog]).toBe(setlogCard);
  expect(caps[setlog]).toBe(3);
  for (const hero of heroes) {
    const s = new Shift(0, hero);
    s.level = 8;
    expect(s.available([])).not.toContain(setlog);
    s.level = 9;
    if (s.isAsa || s.isKawa) {
      s.offer();
      expect(s.choices).toContain(setlog);
    } else expect(s.available([])).not.toContain(setlog);
  }
});

it.each(["asa", "kawa"] as const)(
  "boosts %s and the responding partner only after the reply",
  (id) => {
    for (const level of [1, 2, 3]) {
      const s = new Shift(0, id);
      s.random = () => 0.5;
      s.upgrades[setlog] = level;
      s.add(0);
      s.guests[0].hp = 5000;
      const base = s.power;
      const tick = (time: number) => {
        s.time = time;
        s.setlog.tick(s, setlogSource);
      };
      tick(0);
      tick(1.7);
      expect(s.power).toBe(base);
      expect(s.totals[setlogSource]).toBe(0);
      tick(1.81);
      expect(s.power).toBeCloseTo(base * (1.1 + level / 10));
      for (const t of [2, 4, 6, 8, 9]) tick(t);
      expect(s.totals[setlogSource]).toBe(4 * Math.round(s.power));
      tick(10);
      expect(s.power).toBe(base);
      tick(20);
      tick(22);
      expect(s.power).toBeGreaterThan(base);
    }
  },
);

it.each(["asa", "kawa"] as const)(
  "skips the boost and assists on a missed reply for %s, then guarantees a reply",
  (id) => {
    const s = new Shift(0, id);
    s.upgrades[setlog] = 3;
    s.add(0);
    s.guests[0].hp = 5000;
    const base = s.power;
    const sounds: string[] = [];
    s.sound = (name) => {
      sounds.push(name);
    };
    s.random = () => 0.24;
    const tick = (time: number) => {
      s.time = time;
      s.setlog.tick(s, setlogSource);
    };
    for (const time of [0, 0.7, 1.8, 4, 6, 8, 19.99]) {
      tick(time);
      expect(s.power).toBe(base);
    }
    expect(sounds).toEqual(["glass", "pop"]);
    expect(s.totals[setlogSource]).toBe(0);
    tick(20);
    tick(22);
    expect(sounds).toContain("phone");
    expect(s.power).toBeCloseTo(base * 1.4);
    const damage = s.totals[setlogSource];
    expect(damage).toBeGreaterThan(0);
    tick(40);
    tick(42);
    expect(s.power).toBe(base);
    expect(s.totals[setlogSource]).toBe(damage);
  },
);

it("anchors Setlog through camera jitter, Spotlight and the compact phase until the next cast", () => {
  const s = new Shift(0, "asa");
  s.random = () => 0.5;
  s.upgrades[setlog] = 1;
  s.add(0);
  s.guests[0].hp = 5000;
  const sheet = { width: 512 } as HTMLImageElement;
  const positions: number[][] = [];
  const c = {
    save() {}, restore() {}, fillText() {}, fillRect() {}, drawImage() {},
    translate(x: number, y: number) { positions.push([x, y]); },
  } as unknown as CanvasRenderingContext2D;
  function frame(time: number, x: number, y: number) {
    s.time = time;
    s.setlog.tick(s, setlogSource);
    s.setlog.draw(c, s, sheet, 400, 800, x, y, false, false, "sans-serif");
  }
  frame(0, 200.00001, 399.99999);
  frame(0.2, 199.99999, 400.00001);
  s.spotlight.until = 7;
  frame(2, 380, 50);
  frame(4, 380, 50);
  s.spotlight.until = 0;
  frame(10, 380, 50);
  frame(20, 380, 50);
  expect(positions).toEqual([
    [140, 54], [140, 54], [140, 54], [240, 54], [12, 576],
  ]);
});

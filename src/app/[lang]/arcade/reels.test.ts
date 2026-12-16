import { it, expect } from "vitest";
import { Reels, drawReels } from "./reels";
import { Shift } from "./game";
import { pachinko, staffPaths } from "./staff";

it("stops both outer sevens before settling the middle on a miss", () => {
  const r = new Reels();
  r.spin(1, false);
  r.hit(1.12, 1);
  r.finish(1.2);
  expect(r.view(1.5)).toMatchObject({
    rolling: [false, true, false],
    reach: true,
  });
  const v = r.view(2)!;
  expect(v.digits[1]).not.toBe(7);
  expect(v.wins).toBe(0);
  expect(v.done).toBe(true);
  expect(r.view(3)).toBeUndefined();
});
it("keeps a silver hit after missing, then shows 777 on the next ball", () => {
  const s = new Shift(0, "staff");
  s.upgrades[pachinko] = 1;
  s.staff.nextRound = Infinity;
  s.add(0);
  Object.assign(s.guests[0], { x: s.p.x + 20, y: s.p.y, hp: 2000 });
  s.staff.silverHits = 5;
  s.time = 1;
  s.staff.tick(s, 0.1);
  expect(s.staff.silverHits).toBe(6);
  for (let i = 1; i <= 60; i++) {
    s.time = 1 + i / 60;
    s.staff.tick(s, 1 / 60);
  }
  expect(s.staff.reels.view(2)).toMatchObject({ wins: 0, done: true });
  expect(s.staff.reels.view(3)).toBeUndefined();
  s.time = 5;
  s.staff.tick(s, 0.1);
  expect(s.staff.reels.view(5.5)?.reach).toBe(true);
  expect(s.staff.reels.view(6)).toMatchObject({
    digits: [7, 7, 7],
    wins: 1,
    done: true,
  });
  expect(s.staff.rushUntil).toBe(11);
});
it("counts each repeat jackpot in a single rush chain without extending the rush", () => {
  const s = new Shift(0, "staff");
  s.upgrades[pachinko] = 1;
  s.staff.path = staffPaths[0];
  s.staff.nextRound = Infinity;
  s.staff.rushUntil = 6;
  for (let i = 0; i < 4; i++) {
    s.add(0);
    Object.assign(s.guests[i], { x: s.p.x + 25 + i * 15, y: s.p.y, hp: 2000 });
  }
  for (let i = 0; i < 4; i++) {
    s.time = 1 + i * 0.1;
    s.staff.tick(s, 0.1);
  }
  expect(s.staff.reels.view(2)?.wins).toBe(2);
  expect(s.staff.rushUntil).toBe(6);
});

it("keeps the jackpot on screen while repeat hits increase its count", () => {
  const r = new Reels();
  r.spin(0, true);
  r.hit(0.4, 0);
  r.hit(0.91, 0);
  expect(r.view(0.92)).toMatchObject({
    done: true,
    wins: 2,
    digits: [7, 7, 7],
  });
});

it("draws animated reach and jackpot badges without relying on a font", () => {
  const r = new Reels();
  r.spin(0, false);
  r.hit(0.61, 1);
  expect(r.reachAt).toBe(0.61);
  function render(t: number, reduce = false) {
    const pixels: string[] = [];
    const ctx = {
      fillStyle: "",
      save() {},
      restore() {},
      fillRect(x: number, y: number, w: number, h: number) {
        pixels.push([x, y, w, h, this.fillStyle].join(","));
      },
    };
    const panel = drawReels(
      ctx as unknown as CanvasRenderingContext2D,
      r,
      t,
      192,
      720,
      false,
      reduce,
      false,
      () => {
        throw Error("unexpected text label");
      },
    );
    expect(panel?.bottom).toBe(114);
    return pixels.join(" ");
  }
  const reach = render(0.63);
  expect(render(0.72) === reach).toBe(false);
  r.hit(0.74, 0);
  expect(render(0.95) === reach).toBe(false);
  expect(render(0.95, true)).toBe(render(1.3, true));
});

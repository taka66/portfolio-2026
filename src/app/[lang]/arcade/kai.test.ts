import { drawKaiPose } from "./kaiPose";
import { expect, it } from "vitest";
import { Shift } from "./game";
import { bartender } from "./counter";
import { Kai, kitchenPose } from "./kai";
import { Riverside } from "./riverside";

it("serves alternating strong drinks at the counter before Kai takes the floor", () => {
  const s = new Shift();
  s.street = true;
  expect(s.bossArt).toBe("kai");
  for (const [time, name] of [
    [12, "Hoppy"],
    [28, "Oolong"],
  ] as const) {
    s.time = time;
    s.p.x = kitchenPose(time, false).x;
    s.p.y = 30;
    expect(bartender(s, false)?.name).toBe(name);
    s.counter.tick(s, false);
    expect(s.counter.served).toBeDefined();
    s.time += 0.6;
    s.counter.tick(s, false);
    expect(s.counter.boostedUntil).toBeGreaterThan(s.time);
  }
  s.boss = 4;
  s.time = 559.99;
  s.tick(1 / 60, 0, 0);
  expect(s.kai).toBeDefined();
  expect(s.finale!.max).toBe(76800);
  expect(bartender(s, false)).toBeUndefined();
  expect(s.counter.served).toBeUndefined();
  s.intro = 0;
  s.damage(s.finale!, 100000);
  expect(s.finale!.hp).toBe(s.finale!.max / 2);
  s.tick(1 / 60, 0, 0);
  expect(s.kai!.second).toBe(true);
  expect(s.hazards).toHaveLength(0);
});
it("keeps the riverside and tour independent", () => {
  const s = new Shift();
  s.river = new Riverside();
  expect(s.bossArt).toBe("holdout");
  s.river = undefined;
  s.floor.tour = true;
  s.street = true;
  expect(s.izakaya).toBe(false);
  expect(s.bossArt).toBe("tomo");
});
it("locks movement briefly without damage and then summons all five dolls", () => {
  const s = new Shift();
  s.street = true;
  s.boss = 5;
  s.add(4);
  const b = (s.finale = s.guests[0]);
  const k = (s.kai = new Kai());
  k.tick(s, b);
  s.time = 1.9;
  k.attacks = [];
  k.tick(s, b);
  expect(k.attacks[0].frame).toBe(13);
  s.time += 1;
  k.tick(s, b);
  expect(s.hp).toBe(s.maxHp);
  expect(k.locked).toBeGreaterThan(s.time);
  const x = s.p.x;
  s.tick(0.03, 1, 0);
  expect(s.p.x).toBe(x);
  s.time += 0.5;
  s.tick(0.03, 1, 0);
  expect(s.p.x).toBeGreaterThan(x);
  k.change(s.time);
  for (let i = 0; i < 6; i++) {
    s.time = k.next;
    k.tick(s, b);
  }
  expect(k.attacks.map((a) => a.frame)).toEqual([14, 15, 16, 17, 18]);
});

it("walks back through eight poses and settles before serving", () => {
  for (const start of [14]) {
    const poses = Array.from({ length: 120 }, (_, i) =>
      kitchenPose(start + i / 60, false),
    );
    expect(new Set(poses.map((p) => p.frame)).size).toBe(8);
    expect(poses.every((p) => p.frame >= 8 && p.flip === true)).toBe(true);
    expect(poses[0].x).toBe(598);
    expect(poses[119].x).toBe(266);
    expect(kitchenPose(start + 1, true).x).toBe(430);
    expect(kitchenPose(start + 1, true).frame).toBeLessThan(8);
  }
});
it("delivers to four places without jumping or moving the drink pickup", () => {
  const seats = new Set<number>();
  for (let cycle = 0; cycle < 4; cycle++) {
    let prev = 266;
    for (let i = 0; i < 960; i++) {
      const p = kitchenPose(cycle * 16 + i / 60, false);
      expect(Math.abs(p.x - prev)).toBeLessThanOrEqual(5);
      prev = p.x;
      if (p.plate?.y === -17) seats.add(p.plate.x);
      if (p.frame === 7) expect(p.x).toBe(598);
    }
  }
  expect(seats.size).toBe(4);
});

it("keeps Kai’s collar joined and feet aligned with Mune across outfits and poses", () => {
  const strips: number[][] = [];
  const c = {
    drawImage(_: HTMLImageElement, ...args: number[]) {
      strips.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  function check(frame: number, card?: number) {
    strips.length = 0;
    drawKaiPose(c, {} as HTMLImageElement, frame, card);
    const [head, body] = strips;
    expect(head[1] + head[3]).toBe(body[1]);
    expect(head[5] + head[7]).toBe(body[5]);
    expect(body[5] + body[7]).toBe(card === undefined ? 24 : 92);
    expect(body[6]).toBe(card === undefined ? 74 : 96);
    if (![2, 4].includes(frame))
      expect(head[5]).toBe(card === undefined ? -44 : 4);
  }
  for (let frame = 0; frame < 12; frame++) check(frame);
  [0, 3, 4, 10].forEach(check);
});

import { it, expect } from "vitest";
import { Shift, kawaSource } from "./game";
import { guestSize } from "./field";
import { drawShow, kawaPaths, acoustic, karaoke, stomp, hug, reconcile, cigarette, spinAsa } from "./kawa";
import { round } from "./drinks";
import { lead } from "./story";
import { spotlightSource } from "./spotlight";

function setup() {
  const g = new Shift(0, "kawa");
  g.time = 1;
  const guests = [-55, 55].map((d, i) => {
    g.add(0);
    return Object.assign(g.guests.at(-1)!, {
      x: g.p.x + d,
      y: g.p.y,
      skin: i ? 10 : 7,
      hp: 5000,
      max: 5000,
    });
  });
  return { g, guests };
}
it("keeps the Kawa songbook exclusive", () => {
  const { g } = setup();
  expect(lead(g)).toBe("kawa");
  for (const id of [acoustic, karaoke, stomp, hug, reconcile, cigarette, spinAsa]) {
    expect(g.available([])).toContain(id);
    for (const hero of ["manager", "staff", "dj", "asa"] as const)
      expect(new Shift(0, hero).available([])).not.toContain(id);
  }
});
it("changes a seated stun to directional vocals when moving", () => {
  const {
    g,
    guests: [left, right],
  } = setup();
  g.upgrades[acoustic] = 1;
  g.kawa.tick(g, kawaSource);
  expect(g.kawa.frame).toBe(8);
  expect(Math.min(left.dazed, right.dazed)).toBeGreaterThan(0);
  const hp = left.hp;
  g.moving = true;
  g.time += 3;
  g.kawa.tick(g, kawaSource);
  expect(g.kawa.frame).toBe(10);
  expect(left.hp).toBe(hp);
  expect(right.hp).toBeLessThan(5000 - 17);
});
it("hugs only eligible guests", () => {
  const {
    g,
    guests: [left, right],
  } = setup();
  g.upgrades[hug] = 1;
  g.kawa.tick(g, kawaSource);
  expect(g.kawa.held).toBe(right);
  expect(left.hp).toBe(5000);
  expect(right.dazed).toBeGreaterThan(1);
});
it("counts a round once and cools down after three drinks", () => {
  const { g } = setup();
  g.upgrade(round);
  expect(g.spotlight.charge).toBe(34);
  g.kawa.sip(g);
  g.spotlight.tick(g);
  expect(g.spotlight.active).toBe(false);
  g.kawa.sip(g);
  g.spotlight.tick(g);
  expect(g.spotlight.active).toBe(true);
  expect(g.totals[spotlightSource]).toBeGreaterThan(0);
  g.time += 6.1;
  g.spotlight.tick(g);
  expect(g.spotlight.active).toBe(false);
});
it("plays ten beats of the recital", () => {
  const { g } = setup();
  g.upgrades[karaoke] = g.upgrades[stomp] = 2;
  g.spotlight.tick(g);
  for (let i = 0; i < 10; i++) {
    g.time = 2 + i * 0.5;
    g.spotlight.tick(g);
    expect(g.spotlight.superMove.beat).toBe(i);
  }
  expect(g.totals[spotlightSource]).toBeGreaterThan(0);
});
it("lands six distinct stomps", () => {
  const { g } = setup();
  g.upgrades[stomp] = 1;
  g.kawa.tick(g, kawaSource);
  for (let i = 0; i < 6; i++) {
    g.time += 0.12;
    const prev = g.totals[kawaSource + 2];
    g.kawa.tick(g, kawaSource);
    expect(g.totals[kawaSource + 2]).toBeGreaterThan(prev);
  }
  expect(g.kawa.steps).toBe(0);
});
it("charges naturally during live volleys", () => {
  const { g, guests } = setup();
  g.mode = "play";
  g.need = 9999;
  g.hurt = 60;
  for (const a of guests) a.speed = 0;
  for (let i = 0; i < 1200 && !g.spotlight.active; i++) g.tick(1 / 60, 0, 0);
  expect(g.spotlight.active).toBe(true);
  expect(g.spotlight.count).toBe(1);
});
it("rests once at low HP, freezes the shift, and wakes up protected", () => {
  const { g } = setup();
  g.mode = "play";
  g.hp = Math.floor(g.maxHp * 0.3) + 2;
  expect(g.takeHit(1, 0.78, 0)).toBe(false);
  expect(g.takeHit(1, 0.78, 0)).toBe(true);
  const hp = g.hp,
    p = { ...g.p };
  expect(g.kawa.restFrame).toBe(0);
  g.tick(0.4, 1, 0);
  expect(g.kawa.restFrame).toBe(1);
  g.mode = "pause";
  g.tick(4, 0, 0);
  expect(g.kawa.remaining).toBe(2);
  g.mode = "play";
  g.tick(0.8, 1, 0);
  expect(g.kawa.restFrame).toBe(2);
  expect(g.hp).toBeGreaterThan(hp);
  g.tick(1, 1, 0);
  expect(g.kawa.restFrame).toBe(3);
  g.tick(0.21, 1, 0);
  expect(g.kawa.remaining).toBe(0);
  expect(g.hp).toBe(hp + Math.round(g.maxHp * 0.4));
  expect(g.hurt).toBeGreaterThan(1);
  expect(g.time).toBe(1);
  expect(g.p).toEqual(p);
  g.takeHit(g.hp, 0.78, 0);
  expect(g.mode).toBe("lost");
});
it("survives a lethal blow only with Kawa's unused rest", () => {
  for (const id of ["manager", "kawa", "dj", "staff"] as const) {
    const g = new Shift(0, id);
    g.mode = "play";
    g.takeHit(g.maxHp, 0.78, 0);
    g.tick(2.5, 0, 0);
    expect(g.hp).toBe(id === "kawa" ? Math.round(g.maxHp * 0.4) : 0);
    expect(g.mode).toBe(id === "kawa" ? "play" : "lost");
  }
});

it("throws one lit cigarette per level and burns targets after impact", () => {
  const { g, guests } = setup();
  g.random = () => 0.6; // Test normal picks without a rare double level.
  g.level = 6;
  g.offer();
  expect(g.choices).toContain(cigarette);
  g.pick(cigarette);
  g.upgrade(cigarette);
  g.spawn = g.cool = 20;
  const step = () => g.tick(1 / 60, 0, 0);
  step();
  expect(g.shots.filter((b) => b.ember)).toHaveLength(2);
  expect(guests.every((a) => !a.burn)).toBe(true);
  for (let i = 0; i < 14; i++) step();
  expect(guests.every((a) => a.burn)).toBe(true);
  const initial = g.totals[kawaSource + 4];
  expect(initial).toBeGreaterThan(0);
  for (let i = 0; i < 32; i++) step();
  expect(g.totals[kawaSource + 4]).toBeGreaterThan(initial);
});
it("offers Kawa a free path before the regular level five reward", () => {
  for (const path of kawaPaths) {
    const { g } = setup();
    g.level = 4;
    g.street = true;
    g.xp = g.need;
    g.tick(1 / 60, 0, 0);
    expect(g.choices).toEqual([acoustic, karaoke, stomp]);
    expect(g.canRedraw).toBe(false);
    g.pick(path.id);
    expect(g.kawa.path).toBe(path);
    expect(g.upgrades[path.id]).toBe(1);
    expect(g.mode).toBe("pick");
    g.pick(g.choices[0]);
    expect(g.mode).toBe("play");
  }
});
it("builds an audience, pays tips and starts over when Kawa moves", () => {
  const { g, guests } = setup();
  g.kawa.path = kawaPaths[0];
  g.upgrades[acoustic] = 1;
  guests[1].x = g.p.x + 245;
  for (let t = 1; t <= 9; t++) {
    g.time = t;
    g.kawa.tick(g, kawaSource);
  }
  expect(g.kawa.fans).toBe(8);
  expect(g.kawa.joinedAt).toBe(9);
  g.time = 10;
  g.kawa.tick(g, kawaSource);
  expect(g.kawa.joinedAt).toBe(9);
  expect(g.tips).toBe(2);
  expect(guests[1].hp).toBeLessThan(5000);
  g.moving = true;
  g.kawa.tick(g, kawaSource);
  expect(g.kawa.fans).toBe(0);
  expect(g.tips).toBe(2);
});
it("scores a crowded song and reaches beyond the mic with a perfect chorus", () => {
  const { g } = setup();
  g.kawa.path = kawaPaths[1];
  g.upgrades[karaoke] = 1;
  for (let i = 0; i < 4; i++) {
    g.add(0);
    Object.assign(g.guests.at(-1)!, {
      x: g.p.x + (i === 3 ? 315 : 90),
      y: g.p.y,
      hp: 5000,
    });
  }
  g.kawa.tick(g, kawaSource);
  expect(g.kawa.score).toBe(100);
  expect(g.guests.at(-1)!.hp).toBeLessThan(5000);
});
it("expands the dance floor over six steps without stunning bosses", () => {
  const { g, guests } = setup();
  g.kawa.path = kawaPaths[2];
  g.upgrades[stomp] = 1;
  guests[0].kind = 4;
  guests[1].x = g.p.x + 180;
  g.kawa.tick(g, kawaSource);
  for (let i = 0; i < 6; i++) {
    g.time += 0.12;
    g.kawa.tick(g, kawaSource);
  }
  expect(guests[0].dazed).toBe(0);
  expect(guests[1].dazed).toBeGreaterThan(0);
});

it.each([0, 1, 2])("makes up with partner %i after one area hit", (index) => {
  const { g, guests: [near, far] } = setup();
  far.x = g.p.x + 300;
  g.random = () => (index + 0.5) / 3;
  g.upgrades[acoustic] = 0;
  g.upgrades[reconcile] = 1;
  const initial = g.power;
  const scene = g.kawa.reconciliation;
  g.kawa.tick(g, kawaSource);
  expect(scene.partner).toBe(index);
  expect(near.hp).toBeLessThan(5000);
  expect(far.hp).toBe(5000);
  const hp = near.hp;
  g.time += 4.99;
  g.kawa.tick(g, kawaSource);
  expect(g.power).toBe(initial);
  expect(scene.pose(g.time)).toBe(-1);
  g.time = 6;
  g.kawa.tick(g, kawaSource);
  expect(scene.pose(g.time)).toBe(2);
  expect(scene.partner).toBe(index);
  expect(g.power).toBeCloseTo(initial * 1.3);
  expect(near.hp).toBe(hp);
  g.time = 14;
  g.kawa.tick(g, kawaSource);
  expect(g.power).toBe(initial);
});

it.each([true, false])("draws guest-sized fans and notes outside the dance floor clip (reduce=%s)", reduce => {
  const { g } = setup();
  Object.assign(g.kawa, { fans: 8, joinedAt: g.time, floorUntil: g.time + 1 });
  const stack: number[] = [];
  let notes = 0, people = 0;
  const c = {
    globalAlpha: 1, fillStyle: "",
    save() { stack.push(this.globalAlpha); },
    restore() { this.globalAlpha = stack.pop()!; },
    beginPath() {}, arc() {}, clip() {}, translate() {}, scale() {},
    drawImage(...args: unknown[]) {
      expect(this.globalAlpha).toBe(1);
      expect(args.slice(-2)).toEqual([guestSize, guestSize]);
      people++;
    },
    fillRect() { if (this.fillStyle === "#ffdb57") notes++; },
  };
  drawShow(c as unknown as CanvasRenderingContext2D, g, {} as HTMLImageElement, reduce);
  expect(people).toBe(8);
  expect(notes).toBeGreaterThanOrEqual(8);
  expect(stack).toHaveLength(0);
});

it.each([1, 2, 3])("releases one shockwave per full turn of sleeping Asa at rank %i", (rank) => {
  const { g, guests: [near, far] } = setup();
  g.upgrades[spinAsa] = rank;
  far.x = g.p.x + 130 + rank * 15;
  g.face = 1;
  const amount = Math.round(g.power * (0.8 + rank * 0.35));
  g.random = () => 0.5;
  const x = g.p.x;
  for (let i = 0; i <= 200; i++) {
    g.time = 1 + i / 60;
    g.kawa.tick(g, kawaSource);
    if (i === 30) g.face = -1;
    const hits = Math.min(3, Math.floor(i / 60 / 0.92));
    expect(near.hp).toBe(5000 - hits * amount);
    expect(far.hp).toBe(5000);
  }
  expect(g.effects.filter(f => f.x === x - 30)).toHaveLength(3);
  expect(g.totals[kawaSource + spinAsa - acoustic]).toBe(3 * amount);
  expect(g.kawa.sleepyDuet.live(g.time)).toBe(false);
});
it("offers the duet at level 8 and waits for the reconciliation toast", () => {
  const { g } = setup();
  g.level = 8;
  g.offer();
  expect(g.choices).toContain(spinAsa);
  g.upgrades[spinAsa] = 1;
  g.kawa.reconciliation.started = 0;
  g.time = 4;
  g.kawa.tick(g, kawaSource);
  expect(g.kawa.sleepyDuet.live(4)).toBe(false);
  g.time = 7;
  g.kawa.tick(g, kawaSource);
  expect(g.kawa.sleepyDuet.live(7)).toBe(true);
});

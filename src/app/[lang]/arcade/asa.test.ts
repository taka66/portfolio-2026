import { it, expect, vi } from "vitest";
import { Shift, asaSource } from "./game";
import {
  drawAsa,
  asaPaths,
  vinyl,
  serve,
  smash,
  electric,
  curry,
  biryani,
} from "./asa";
import { spotlightSource } from "./spotlight";

function setup() {
  const g = new Shift(0, "asa");
  g.time = 1;
  const guests = [
    [50, 0],
    [180, 0],
    [0, 110],
  ].map(([x, y]) => {
    g.add(0);
    return Object.assign(g.guests.at(-1)!, {
      x: g.p.x + x,
      y: g.p.y + y,
      hp: 5000,
      max: 5000,
    });
  });
  function tick(...times: number[]) {
    for (const t of times) {
      g.time = t;
      g.asa.tick(g, asaSource);
    }
  }
  return { g, guests, tick };
}
it("reserves Asa's moves for Asa", () => {
  const { g } = setup();
  for (const id of [vinyl, serve, smash, electric, curry, biryani]) {
    expect(g.available([])).toContain(id);
    for (const other of ["manager", "staff", "dj", "kawa"] as const)
      expect(new Shift(0, other).available([])).not.toContain(id);
  }
});
it("slows nearby guests until the record stops, with boss resistance", () => {
  const { g, tick } = setup();
  g.upgrades[vinyl] = 1;
  tick(1);
  expect(g.asa.slow(g, 120, false)).toBe(0.42);
  expect(g.asa.slow(g, 120, true)).toBe(0.78);
  expect(g.asa.slow(g, 130, false)).toBe(1);
  tick(4.7);
  expect(g.asa.slow(g, 50, false)).toBe(1);
});
it("bounces a serve between two different guests", () => {
  const { g, tick, guests } = setup();
  g.upgrades[serve] = 1;
  tick(1, 1.25, 1.41, 1.6);
  expect(guests.filter((a) => a.hp < 5000)).toHaveLength(2);
});
it("smashes through a line with a bonus inside the grooves", () => {
  const {
    g,
    tick,
    guests: [a, b, c],
  } = setup();
  g.random = () => 0.5; // Compare the groove bonus without random critical hits.
  g.upgrades[smash] = 1;
  g.asa.spinEnd = 4;
  tick(1, 1.37);
  expect(a.hp).toBe(5000 - 69);
  expect(b.hp).toBe(5000 - 46);
  expect(c.hp).toBe(5000);
});
it("plays eight electric notes", () => {
  const { g, tick } = setup();
  g.upgrades[electric] = 1;
  for (let i = 0; i < 11; i++) tick(1 + i * 0.105);
  expect(g.asa.beat).toBe(8);
  expect(g.totals[asaSource + 3]).toBeGreaterThan(0);
});
it("fogs up, plays ten duet beats with Kawa and clears the lenses", () => {
  const { g } = setup();
  g.upgrades[vinyl] = g.upgrades[electric] = 2;
  g.spotlight.tick(g);
  expect(g.asa.pose(g, false)).toBe(6);
  for (let i = 0; i < 10; i++) {
    g.time = 2 + i * 0.5;
    g.spotlight.tick(g);
    expect(g.asa.duetEnd).toBeGreaterThan(g.time);
    expect(g.spotlight.superMove.beat).toBe(i);
  }
  expect(g.totals[spotlightSource]).toBeGreaterThan(0);
  g.time = 7.2;
  g.spotlight.tick(g);
  expect(g.spotlight.active).toBe(false);
});

it("offers curry and biryani on consecutive levels", () => {
  const { g } = setup();
  g.random = () => 0.6; // Test normal picks without a rare double level.
  for (const [level, id] of [
    [6, curry],
    [7, biryani],
  ]) {
    g.level = level;
    g.offer();
    expect(g.choices).toContain(id);
    g.pick(id);
    expect(g.upgrades[id]).toBe(1);
  }
});
it("lights nearby guests without hurting Asa, then lets the fire die out", () => {
  const { g, guests } = setup();
  g.upgrades[curry] = 1;
  g.cool = g.spawn = 20;
  for (const a of guests) a.speed = 0;
  const step = () => g.tick(1 / 60, 0, 0);
  step();
  expect(guests[0].burn).toBeDefined();
  expect(guests[1].burn).toBeUndefined();
  expect(g.hp).toBe(g.maxHp);
  const initial = g.totals[asaSource + 4];
  expect(initial).toBeGreaterThan(0);
  guests[0].x += 150;
  guests[1].x -= 120;
  for (let i = 0; i < 40; i++) step();
  expect(guests[1].burn).toBeDefined();
  expect(g.totals[asaSource + 4]).toBeGreaterThan(initial);
  for (let i = 0; i < 290; i++) step();
  expect(guests.every((a) => !a.burn)).toBe(true);
  expect(g.hp).toBe(g.maxHp);
});
it("serves only ordinary guests and credits friendly attacks to biryani without free KOs", () => {
  const { g, guests, tick } = setup();
  g.upgrades[biryani] = 3;
  guests[0].vip = true;
  guests[1].role = 1;
  guests[2].kind = 4;
  tick(1);
  expect(g.traits.buddies).toHaveLength(0);
  for (let i = 0; i < 4; i++) {
    g.add(0);
    Object.assign(g.guests.at(-1)!, { x: g.p.x + 40 + i, y: g.p.y, hp: 500 });
  }
  tick(1.1);
  expect(g.traits.buddies).toHaveLength(3);
  expect(g.guests.filter((a) => a.hp > 0)).toHaveLength(4);
  expect(g.kills).toBe(0);
  expect(g.xp).toBe(0);
  g.time = 1.6;
  g.traits.tick(g, 1 / 60);
  expect(g.totals[asaSource + 5]).toBeGreaterThan(0);
  g.time = 8.2;
  g.traits.tick(g, 1 / 60);
  expect(g.traits.buddies).toHaveLength(0);
});

it.each([30, 60, 120])(
  "forces a 90px smash at %i fps and returns control",
  (fps) => {
    const { g, tick } = setup();
    g.upgrades[smash] = 1;
    g.cool = g.spawn = 20;
    const start = { ...g.p };
    tick(1);
    g.guests.length = 0;
    tick(1.37);
    for (let i = 0; i < Math.ceil(fps * 0.24); i++) g.tick(1 / fps, -1, 0);
    expect(g.p.x).toBeCloseTo(start.x + 90);
    expect(g.p.y).toBe(start.y);
    g.tick(1 / fps, -1, 0);
    expect(g.p.x).toBeLessThan(start.x + 90);
  },
);
it.each([
  [800, 275, 845],
  [155, 145, 183],
])("respects obstacles when smashing from x=%i", (x, y, stop) => {
  const { g, guests, tick } = setup();
  g.p = { x, y };
  g.upgrades[smash] = 1;
  g.cool = g.spawn = 20;
  Object.assign(guests[0], { x: x + 50, y });
  tick(1, 1.37);
  g.guests.length = 0;
  for (let i = 0; i < 16; i++) g.tick(1 / 60, 0, 0);
  expect(g.p.x).toBeCloseTo(stop);
  expect(g.p.y).toBe(y);
});

function evolve(id: number) {
  const { g } = setup();
  g.street = true;
  g.spawn = Infinity;
  g.level = 4;
  g.xp = g.need;
  g.tick(1 / 60, 0, 0);
  expect(g.choosingPath).toBe(true);
  expect(g.canRedraw).toBe(false);
  g.redraw();
  expect(g.choices).toEqual([serve, electric, biryani]);
  g.pick(id);
  expect(g.asa.path?.id).toBe(id);
  expect(g.upgrades[id]).toBe(1);
  expect(g.choosingPath).toBe(false);
  expect(g.mode).toBe("pick");
  g.pick(g.choices[0]);
  expect(g.mode).toBe("play");
  return g;
}
it("offers Asa one exclusive path in addition to the normal level 5 reward", () => {
  for (const id of [serve, electric, biryani]) {
    const g = evolve(id);
    g.level = 6;
    g.offer();
    expect(g.asa.path?.skills.some((i) => g.choices.includes(i))).toBe(true);
    if (id === biryani) expect(g.choices).toContain(curry);
  }
});
it("accelerates returns, then fires two crossing smashes on the sixth hit", () => {
  const { g, tick, guests } = setup();
  g.asa.path = asaPaths[0];
  g.upgrades[serve] = 1;
  for (const t of [1, 4, 7]) {
    tick(t, t + 0.25, t + 0.38);
  }
  expect(g.asa.rally).toBe(0);
  expect(g.asa.trail.filter((v) => v.fast).map((v) => v.a.x)).toEqual([g.p.x - 56, g.p.x + 56]);
  expect(g.asa.trail.filter((v) => v.fast)).toHaveLength(2);
  expect(guests[2].hp).toBeLessThan(5000);
  tick(10, 10.25);
  expect(g.asa.rally).toBe(1);
  tick(18);
  expect(g.asa.rally).toBe(0);
});
it.each(["guitar", "bass", "drums", "keys"] as const)(
  "draws only one performer for %s and keeps the choice for a phrase",
  (instrument) => {
    const { g, tick, guests } = setup();
    g.upgrades[electric] = 1;
    g.asa.path = asaPaths[1];
    for (const a of guests) {
      a.kind = 0;
      a.r = 10;
      a.x =
        g.p.x +
        (instrument === "keys" ? 150 : instrument === "drums" ? 45 : 100);
      a.y = g.p.y;
    }
    if (instrument === "bass") guests[0].kind = 4;
    tick(1);
    expect(g.asa.instrument).toBe(instrument);
    expect(guests[0].hp).toBeLessThan(5000);
    if (instrument === "drums") expect(guests[0].dazed).toBeGreaterThan(0);
    g.p.x += 400;
    tick(1.2);
    expect(g.asa.instrument).toBe(instrument);
    const sheet = {} as HTMLImageElement,
      band = {} as HTMLImageElement;
    for (const reduce of [false, true]) {
      const drawImage = vi.fn();
      const c = {
        save: vi.fn(),
        restore: vi.fn(),
        translate: vi.fn(),
        scale: vi.fn(),
        drawImage,
      };
      drawAsa(
        c as unknown as CanvasRenderingContext2D,
        g,
        sheet,
        sheet,
        sheet,
        sheet,
        band,
        reduce,
      );
      expect(drawImage).toHaveBeenCalledOnce();
      expect(drawImage.mock.calls[0][0]).toBe(
        instrument === "guitar" ? sheet : band,
      );
    }
  },
);
it("builds up to three layers with echoes following Asa", () => {
  const { g, tick, guests } = setup();
  g.asa.path = asaPaths[1];
  g.upgrades[electric] = 1;
  tick(1);
  expect(g.asa.layers).toBe(1);
  tick(6, 11, 16);
  expect(g.asa.layers).toBe(3);
  const hp = guests[0].hp;
  g.p.x += 400;
  guests[1].x = g.p.x;
  const near = guests[1].hp;
  tick(17.3);
  expect(guests[0].hp).toBe(hp);
  expect(guests[1].hp).toBeLessThan(near);
  const after = guests[1].hp;
  tick(18.5);
  expect(guests[1].hp).toBe(after);
});
it("shares heat with two extra diners and leaves VIPs hostile", () => {
  const { g, tick, guests } = setup();
  g.asa.path = asaPaths[2];
  g.upgrades[biryani] = 1;
  g.upgrades[curry] = 1;
  for (const a of guests) {
    a.vip = false;
    a.role = undefined;
  }
  g.add(0);
  const vip = Object.assign(g.guests.at(-1)!, {
    x: g.p.x + 20,
    y: g.p.y,
    vip: true,
  });
  tick(1);
  expect(g.traits.buddies).toHaveLength(3);
  expect(vip.hp).toBeGreaterThan(0);
  tick(2);
  g.add(0);
  const far = Object.assign(g.guests.at(-1)!, { x: g.p.x + 200, y: g.p.y });
  tick(2.1);
  expect(far.burn?.source).toBe(asaSource + 4);
});

import { it, expect } from "vitest";
import { Shift } from "./game";
import { moves, drawTomo } from "./tomo";
function setup() {
  const s = new Shift();
  s.floor.club = true;
  s.time = s.finaleAt - 0.01;
  s.boss = 4;
  s.night.nextWave = 5;
  s.spawn = s.floor.nextEvent = s.encore.nextSpecial = s.cool = Infinity;
  s.tick(1 / 60, 0, 0);
  s.intro = 0;
  const b = s.finale!,
    t = s.tomo!;
  function fire(move: (typeof moves)[number], dodge = false) {
    t.begin(s, b, move);
    if (dodge) s.p.x -= 150;
    s.time += move === "farewell" ? 1.26 : 0.96;
    t.tick(s, b);
  }
  return { s, b, t, fire };
}
it("reserves Tomo for stage three and pays out once after the final song", () => {
  const { s, b, t } = setup();
  expect(s.bossArt).toBe("tomo");
  expect(s.headliner[0]).toContain("Tomo");
  s.damage(b, 999999);
  s.damage(b, 999999);
  expect(t.encore).toBe(true);
  expect(s.vault.drops).toHaveLength(0);
  s.intro = 0;
  s.tick(1 / 60, 0, 0);
  expect(t.move).toBe("song");
  s.damage(b, 999999);
  expect(s.vault.drops).toHaveLength(1);
  expect(s.encore.flights).toHaveLength(0);
  expect(t.marks).toHaveLength(0);
});
it.each(moves)("warns before %s", (move) => {
  const { s, b, t } = setup();
  t.begin(s, b, move);
  s.time += 0.8;
  t.tick(s, b);
  expect(t.fired).toBe(false);
  expect(s.hp).toBe(s.maxHp);
});
it("lets a player leave the target area and blocks movement only briefly", () => {
  const { s, t, fire } = setup();
  fire("hot", true);
  expect(s.hp).toBe(s.maxHp);
  fire("lecture");
  expect(t.locked - s.time).toBeCloseTo(0.5);
  expect(t.slowed - s.time).toBeCloseTo(1.1);
  const x = s.p.x;
  s.tick(1 / 60, 1, 0);
  expect(s.p.x).toBe(x);
  s.time += 0.6;
  s.tick(1 / 60, 1, 0);
  expect(s.p.x).toBeGreaterThan(x);
});
it("charges only available tips in this run", () => {
  const { s, fire } = setup();
  s.paidTips = s.tips - 1;
  fire("bill");
  expect(s.tips).toBe(0);
});
it("recruits on success, hesitates on refusal and calls three for the chorus", () => {
  const { s, b, fire } = setup();
  s.random = () => 0.9;
  fire("flirt");
  expect(b.dazed).toBeGreaterThan(0);
  expect(s.guests).toHaveLength(1);
  s.random = () => 0.1;
  fire("flirt");
  expect(s.guests.at(-1)?.skin).toBe(14);
  fire("song");
  expect(s.guests).toHaveLength(5);
});
it("only boosts damaging moves following a win", () => {
  const { s, fire, t } = setup();
  s.random = () => 0.8;
  fire("poker");
  expect(t.boost).toBe(0);
  s.random = () => 0.1;
  fire("poker");
  fire("hot");
  expect(s.maxHp - s.hp).toBe(29);
  s.time += 7;
  s.hurt = 0;
  fire("kick");
  expect(s.maxHp - s.hp).toBe(53);
});

it.each([
  ["toast", 12],
  ["lecture", 16],
  ["bill", 20],
] as const)(
  "plays four dedicated %s poses before returning to the idle frame",
  (move, first) => {
    const { s, b, t } = setup();
    t.begin(s, b, move);
    expect([0, 0.3, 0.6, 1].map((age) => t.frame(s.time + age, 0))).toEqual([
      first,
      first + 1,
      first + 2,
      first + 3,
    ]);
    expect(t.frame(s.time + 1.4, 0)).toBe(0);
  },
);
it("freezes before pulling, and lets the player dodge the farewell", () => {
  const { s, b, t, fire } = setup();
  Object.assign(s.p, { x: 480, y: 480 });
  Object.assign(b, { x: 300, y: 480 });
  fire("farewell");
  expect(t.locked).toBeGreaterThan(s.time);
  expect(t.pull(s, 0.05)).toBeUndefined();
  s.time += 0.3;
  expect(t.pull(s, 0.05)?.x).toBeLessThan(0);
  s.time += 0.5;
  expect(t.pull(s, 0.05)).toBeUndefined();
  fire("farewell", true);
  expect(t.applied).toBe(false);
});
it("sends opposing fans into one clash without hitting the player", () => {
  const { s, b, t } = setup();
  const hp = s.hp;
  Object.assign(s.p, { x: 545, y: 480 });
  Object.assign(b, { x: 300, y: 480 });
  t.begin(s, b, "hair");
  for (let i = 0; i < 75; i++) s.tick(1 / 60, 0, 0);
  expect(t.rivals).toHaveLength(2);
  expect(t.clash).toBeGreaterThan(t.start);
  expect(t.rivals.every((g) => g.hp < g.max)).toBe(true);
  expect(s.hp).toBe(hp);
});
it("lands on the original marker after climbing", () => {
  const { s, b, t, fire } = setup();
  Object.assign(s.p, { x: 460, y: 480 });
  const hp = s.hp;
  fire("climb");
  expect(t.fired).toBe(false);
  s.p.x += 100;
  s.time += 0.71;
  t.tick(s, b);
  expect(b.x).toBe(460);
  expect(s.hp).toBe(hp);
  fire("climb");
  s.time += 0.71;
  t.tick(s, b);
  expect(s.hp).toBeLessThan(hp);
});
it("blocks damage only while Tomo is brooding", () => {
  const { s, b, t } = setup();
  const hp = b.hp;
  t.begin(s, b, "brood");
  s.damage(b, 100);
  expect(b.hp).toBe(hp);
  s.time += 1.56;
  s.damage(b, 100);
  expect(b.hp).toBeLessThan(hp);
});

it.each(["climb", "farewell"] as const)(
  "retreats before reversing %s",
  (move) => {
    const { s, t, b } = setup();
    Object.assign(b, { x: 320, y: 480 });
    Object.assign(s.p, { x: 500, y: 480 });
    t.begin(s, b, move);
    const start = s.time;
    s.time = start + 0.42;
    t.tick(s, b);
    const first = b.x;
    expect(first).toBeLessThan(320);
    s.time = start + 0.93;
    t.tick(s, b);
    expect(t.fired).toBe(false);
    if (move === "farewell") {
      expect(b.x).toBeLessThan(first);
      expect(t.frame(s.time, 0)).toBe(26);
      s.time = start + 1.26;
      t.tick(s, b);
      expect(t.cue[0]).toBe("帰りません！");
      expect(t.applied).toBe(true);
    } else {
      expect(t.frame(start + 0.2, 0)).toBe(40);
      s.time = start + 1.43;
      t.tick(s, b);
      expect(b.x).toBeGreaterThan(first);
      expect(t.frame(s.time, 0)).toBe(43);
      expect(t.fired).toBe(false);
    }
  },
);
it("keeps Tomo's mole visible on every face, including during hit flashes", () => {
  const { s, t, b } = setup();
  t.start = -Infinity;
  b.flash = 1;
  let marked = false;
  const pen = {
    save() {},
    restore() {},
    translate() {},
    scale() {},
    drawImage() {},
    globalAlpha: 1,
    fillStyle: "",
    fillRect(x: number, y: number, w: number, h: number) {
      marked =
        this.globalAlpha === 1 &&
        this.fillStyle === "#230e19" &&
        w === 1 &&
        h === 1 &&
        Number.isFinite(x + y);
    },
  };
  const frames = new Set(Array.from({ length: 54 }, (_, i) => i));
  for (const move of moves) {
    t.move = move;
    t.start = s.time;
    for (let i = 0; i < 500; i++) frames.add(t.frame(s.time + i / 100, i));
  }
  t.start = -Infinity;
  for (const frame of frames) {
    marked = false;
    t.frame = () => frame;
    drawTomo(
      pen as unknown as CanvasRenderingContext2D,
      s,
      b,
      {} as HTMLImageElement,
      false,
    );
    expect(marked, "pose " + frame).toBe(frame !== 26 && frame !== 49);
  }
});

it.each([
  [320, 500, 14],
  [540, 300, 846],
  [210, 220, 14],
  [645, 620, 846],
])("launches from a fixed field edge at %i", (x, target, edge) => {
  const { s, b, t } = setup();
  Object.assign(b, { x, y: 480 });
  Object.assign(s.p, { x: target, y: 480 });
  t.begin(s, b, "climb");
  const start = s.time;
  for (const age of [0.41, 1.15]) {
    s.time = start + age;
    t.tick(s, b);
    expect(b.x).toBe(edge);
  }
  s.time = start + 1.46;
  t.tick(s, b);
  expect(t.fired).toBe(true);
  expect(b.x).toBe(target);
});
it("braces against the moving viewport until launch", () => {
  const { s, b, t } = setup();
  Object.assign(b, { x: 280, y: 480 });
  Object.assign(s.p, { x: 480, y: 480 });
  t.viewWidth = 400;
  t.begin(s, b, "climb");
  s.time += 0.6;
  t.tick(s, b);
  expect(b.x).toBe(294);
  s.p.x += 30;
  s.time += 0.4;
  t.tick(s, b);
  expect(b.x).toBe(324);
});
it("drags Tomo, tangles him, then restores health in four capped pulses", () => {
  const { s, b, t } = setup();
  Object.assign(b, { x: 120, y: 480, hp: 700, max: 1000 });
  Object.assign(s.p, { x: 320, y: 480 });
  t.begin(s, b, "bike");
  const start = s.time;
  for (const [age, frame] of [
    [0.5, 44],
    [0.9, 45],
    [1.02, 46],
    [1.14, 47],
    [2, 50],
    [2.2, 51],
    [2.6, 52],
    [3, 53],
    [3.3, 48],
  ]) {
    s.time = start + age;
    t.tick(s, b);
    expect(t.frame(s.time, 0)).toBe(frame);
  }
  expect(b.hp).toBe(700);
  s.time = start + 4.95;
  t.tick(s, b);
  t.tick(s, b);
  expect(b.hp).toBe(740);
});
it("wakes Tomo on damage and stops remaining healing", () => {
  const { s, b, t } = setup();
  b.hp = b.max - 200;
  t.begin(s, b, "bike");
  s.time += 3.2;
  t.tick(s, b);
  s.damage(b, 10);
  const hp = b.hp;
  expect(t.busy(s.time)).toBe(false);
  s.time += 0.5;
  t.tick(s, b);
  expect(b.hp).toBe(hp);
});
it.each([true, false])(
  "checks a bike pass once and allows sidesteps (%s)",
  (dodge) => {
    const { s, b, t } = setup();
    Object.assign(b, { x: 120, y: 480 });
    Object.assign(s.p, { x: 320, y: 480 });
    t.begin(s, b, "bike");
    if (dodge) s.p.y -= 80;
    for (let i = 0; i < 120; i++) {
      s.time += 1 / 60;
      t.tick(s, b);
    }
    expect(t.applied).toBe(!dodge);
    expect(s.hp < s.maxHp).toBe(!dodge);
  },
);

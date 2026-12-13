import { expect, it, vi } from "vitest";
import { Shift, duration, caps } from "./game";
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
  for (let i = 0; i < 17; i++) {
    g.add(0);
    g.damage(g.guests[i], 999);
  }
  expect(g.fever).toBe(7);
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
      for (let i = 0; i < 36002; i++) {
        if (g.mode === "pick")
          g.pick(
            [0, 3, 1, 2, 4, 5, 7, 6, 8].find((id) => g.choices.includes(id))!,
          );
        if (g.mode !== "play") break;
        const a = g.time * 0.73;
        g.tick(1 / 60, moving ? Math.cos(a) : 0, moving ? Math.sin(a) : 0);
      }
      expect(g.mode).toBe(moving ? "win" : "lost");
      if (moving) expect(g.boss).toBe(5);
    }
  } finally {
    random.mockRestore();
  }
}, 15000);

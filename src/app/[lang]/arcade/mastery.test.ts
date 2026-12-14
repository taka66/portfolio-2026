import { expect, it } from "vitest";
import { Shift } from "./game";
import { restore, staffUnlocked, djUnlocked } from "./ledger";
import {
  progress,
  unlockedGoal,
  mergeProgress,
  recoveryChoice,
} from "./mastery";
import { bass } from "./djSkills";
import { mine } from "./staff";

it("keeps old stage unlocks and starts unrecorded feats at zero", () => {
  const r = restore({ unlocked: 3, revenue: 120000 });
  expect(staffUnlocked(r) && djUnlocked(r)).toBe(true);
  expect(r.revenue).toBe(120000);
  expect(unlockedGoal(r.mastery, "staff-floor")).toBe(true);
  expect(unlockedGoal(r.mastery, "staff-denim")).toBe(false);
  expect(recoveryChoice(r.mastery, "ramen")).toBeUndefined();
  expect(
    restore({ mastery: { nap: -2, bass: "40", cap: 500 } }).mastery,
  ).toEqual(progress({ cap: 100 }));
});
it("keeps progress from another tab and adds only the new shift delta", () => {
  const a = progress({ ramen: 250 }),
    b = progress({ ramen: 300, nap: 4 });
  expect(mergeProgress(b, a, progress({ ramen: 450 }))).toEqual(
    progress({ ramen: 500, nap: 4 }),
  );
});
it("locks recovery before the first achievement and auto-selects the first earned option", () => {
  const s = new Shift(0, "staff");
  s.takeHit(999, 1, 0);
  expect(s.mode).toBe("lost");
  expect(recoveryChoice(progress({ nap: 15 }), "ramen")).toBe("nap");
  expect(recoveryChoice(progress({ nap: 15, ramen: 500 }), "ramen")).toBe(
    "ramen",
  );
});
it("counts real group toasts and personal drinks even on a loss", () => {
  const s = new Shift(0, "staff");
  s.upgrade(mine);
  for (let i = 0; i < 3; i++) {
    s.add(0);
    Object.assign(s.guests.at(-1)!, s.p);
  }
  s.staff.tick(s, 0.01);
  s.time = 1;
  s.staff.tick(s, 0.01);
  s.mode = "lost";
  const m = s.settleMastery(progress({ "staff-denim": 27, nap: 14 }));
  expect(unlockedGoal(m, "staff-denim")).toBe(true);
  expect(unlockedGoal(m, "nap")).toBe(true);
  expect(unlockedGoal(m, "staff-cap")).toBe(false);
});
it("isolates crew, daily, endless and unfinished sessions", () => {
  const s = new Shift(0, "dj");
  s.earned = progress({ cap: 100, bottle: 300, ramen: 500 });
  expect(s.settleMastery()).toEqual(progress());
  s.mode = "win";
  expect(s.settleMastery()).toEqual(progress({ cap: 100 }));
  s.daily = 1;
  expect(s.settleMastery()).toEqual(progress());
  s.daily = 0;
  s.endless = true;
  expect(s.settleMastery()).toEqual(progress());
});
it("applies manager and DJ bonuses only to their owners", () => {
  const dj = new Shift(0, "dj"),
    manager = new Shift();
  dj.mastery = manager.mastery = progress({ fever: 30, bass: 40 });
  expect(manager.feverDuration).toBe(4.5);
  expect(dj.feverDuration).toBe(4);
  dj.upgrade(bass);
  for (let i = 0; i < 3; i++) {
    dj.add(0);
    Object.assign(dj.guests.at(-1)!, dj.p);
  }
  dj.djSkills.tick(dj, 0.01);
  expect(dj.earned.bass).toBe(1);
  expect(dj.djSkills.pulse?.r).toBeCloseTo(112 * 1.15);
});

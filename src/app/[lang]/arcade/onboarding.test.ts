import { skillGrowth } from "./guideData";
import { riff } from "./mune";
import { rifle } from "./ping";
import { laugh } from "./chi";
import { expect, it } from "vitest";
import { available, unlockNames, firstMinute, newPlayer } from "./onboarding";
import { restore, playableHeroes, buy, balance, recruit, mergePurchases, recruitPrices } from "./ledger";
import { growth, rankFromTips } from "./growth";
import { Shift } from "./game";

it("shows exactly the newly available heroes for each clear", () => {
  for (const stage of [1, 2, 3]) {
    const before = restore({ unlocked: stage - 1, recruited: [] }),
      after = restore({ unlocked: stage, recruited: [] });
    const names = unlockNames(stage, before, true);
    expect(names.split(", ")).toHaveLength([0, 3, 1, 2][stage]);
    expect(
      playableHeroes.filter(
        (id) => available(id, after) && !available(id, before),
      ),
    ).toHaveLength(names.split(", ").length);
    expect(unlockNames(stage, after, true)).toBe("");
    expect(names).not.toMatch(/Rio|Nana/);
  }
  expect(available("chi", restore({ clears: 1 }))).toBe(true);
  expect(available("rio", restore({ unlocked: 3 }))).toBe(false);
});
it("offers onboarding to fresh saves and respects legacy progress", () => {
  expect(newPlayer(restore(null))).toBe(true);
  for (const data of [{ best: 1 }, { tips: 1 }, { unlocked: 1 }, { clears: 1 }])
    expect(newPlayer(restore(data))).toBe(false);
});
it("reacts to player progress and ends at one minute", () => {
  expect(firstMinute(0, false, 0, 1, false)).toContain("ドラッグ");
  expect(firstMinute(6, true, 0, 1, false)).toContain("距離");
  expect(firstMinute(6, true, 1, 1, false)).toContain("宝石");
  expect(firstMinute(10, true, 2, 2, false)).toContain("囲まれる");
  expect(firstMinute(59, true, 2, 2, true)).toContain("boss");
  expect(firstMinute(60, false, 0, 1, true)).toBe("");
});
it("keeps lifetime rank after buying gear and caps its effects", () => {
  const r = buy(restore({ tips: 30 }), 0);
  expect(balance(r)).toBe(15);
  expect(rankFromTips(r.tips)).toBe(1);
  expect(rankFromTips(999)).toBe(10);
  expect(new Shift(1).maxHp - new Shift(0).maxHp).toBe(5);
});
it("shows cumulative growth for rare upgrades and multiplicative speed", () => {
  expect(growth(0, 1, 3, false)).toBe("同時発射 2 → 4");
  expect(growth(1, 0, 2, true)).toBe("Interval 100% → 72%");
  expect(growth(2, 0, 2, true)).toBe("Power 100% → 170%");
  expect(growth(5, 0, 1, false)).toContain("4.5秒");
  expect(growth(8, 0, 1, true)).toBeNull();
});

it("uses base skill values for character upgrades", () => {
  expect(skillGrowth(riff, 1, 2, false)).toBe("射程 120 → 142");
  expect(skillGrowth(rifle, 1, 3, true)).toBe("Pellets 3 → 5");
  expect(skillGrowth(laugh, 1, 2, true)).toBe("Cooldown 3s → 2.64s");
  expect(skillGrowth(8, 0, 1, true)).toBeNull();
});

it("keeps old bar clears free while new players recruit from the crew screen", () => {
  const old = restore({ unlocked: 1, tips: 20 });
  const start = restore({ tips: 1000 });
  const cleared = restore({ ...start, unlocked: 1, clears: 1 });
  expect(unlockNames(1, start, true)).toBe("Megu, Kawa, Asa");
  expect(balance(old)).toBe(20);
  let next = cleared;
  for (const id of ["ten", "fuji", "ping", "mura", "chi"] as const) {
    expect(available(id, old)).toBe(true);
    expect(recruit(old, id)).toBe(old);
    expect(recruit(start, id)).toBe(start);
    expect(available(id, next)).toBe(false);
    const before = balance(next);
    next = restore(recruit(next, id));
    expect(balance(next)).toBe(before - recruitPrices[id]!);
    expect(available(id, next)).toBe(true);
    expect(recruit(next, id)).toBe(next);
  }
  expect(balance(next)).toBe(0);
  expect(next.tips).toBe(1000);
  expect(recruit(next, "kai")).toBe(next);
});

it("shares spending with equipment and prevents concurrent purchases from overdrawing tips", () => {
  const a = restore({ unlocked: 1, recruited: [], tips: 100 });
  const equipped = buy(a, 0);
  expect(recruit(equipped, "ten")).toBe(equipped);
  const joined = recruit(a, "ten");
  expect(buy(joined, 0)).toBe(joined);
  expect(mergePurchases(equipped, joined)).toEqual({owned: 1, recruited: []});
  expect(mergePurchases(joined, equipped)).toEqual({owned: 0, recruited: ["ten"]});
  expect(mergePurchases(joined, joined).recruited).toEqual(["ten"]);
});

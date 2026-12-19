import { expect, it } from "vitest";
import { caps, isPersonal, linkSource, Shift } from "./game";
import { playableHeroes } from "./ledger";
import { karaoke, laugh, shout, spear, lacrosse, soda } from "./chi";
import { countSlots, slotRows, mealId, personalLimit, sharedLimit } from "./slots";

it("uses the largest disjoint set of same-category pairs and excludes gifts", () => {
  const pairs = [[1,2],[0,1],[2,3],[3,4],[4,5]].map(([base,partner]) => ({base,partner,level:2}));
  const count = (free?: number) => countSlots([2,2,2,2,2,2], pairs, i => i >= 4, free);
  expect(count()).toEqual({ personal: 1, shared: 2, fused: 3 });
  expect(count(5)).toEqual({ personal: 1, shared: 2, fused: 2 });
});

it("keeps full offers and redraws within both limits and releases a slot on evolution", () => {
  const s = new Shift(0, "chi");
  s.level = 16;
  s.hp--;
  for (const id of [0,1,2,3,4,5,laugh,shout,spear,lacrosse,soda,karaoke]) s.upgrade(id);
  expect(s.slots).toEqual({personal:6, shared:6, fused:0});
  expect(s.available([])).toContain(mealId);
  expect(s.available([]).every(i => i === mealId || s.upgrades[i])).toBe(true);
  s.offer();
  const before = [...s.choices];
  s.redraw();
  expect(s.choices.every(i => !before.includes(i) && (i === mealId || s.upgrades[i]))).toBe(true);
  s.upgrade(laugh);
  expect(s.linkPower).toBe(0);
  s.upgrade(karaoke);
  expect(s.linkPower).toBe(2);
  expect(s.slots.personal).toBe(5);
  expect(s.available([]).some(i => isPersonal(i) && !s.upgrades[i])).toBe(true);
  s.mode = "play";
  s.add(0);
  const guest = Object.assign(s.guests[0], s.p, {hp:10000});
  s.damage(guest, 1, 0);
  s.tick(1/60,0,0);
  expect(s.totals[linkSource]).toBeGreaterThan(0);
});

it.each([true,false])("only exempts a new path move (already held = %s)", owned => {
  const s = new Shift(0, "chi");
  const id = s.paths[0]!.id;
  if (owned) s.upgrade(id);
  s.mode = "pick";
  s.choosingPath = true;
  s.choices = [id];
  s.pick(id);
  expect(s.slots.personal).toBe(+owned);
  expect(s.upgrades[id]).toBe(1 + +owned);
});

it.each(playableHeroes)("reserves the last slot for %s and respects caps across repeated jackpots", hero => {
  const s = new Shift(5, hero, undefined, 15);
  s.random = () => 0.42;
  s.equipStarter();
  s.level = 18;
  s.time = 320;
  for (const roll of [0,0.99,1,1,1,1,1]) {
    s.vault.drop(s.p, 0, roll);
    expect(s.vault.collect(s, 1/60)).toBe(true);
    expect(s.slots.personal).toBeLessThan(personalLimit);
    expect(s.slots.shared).toBeLessThan(sharedLimit);
    expect(s.upgrades.every((v,i) => v <= caps[i])).toBe(true);
    s.vault.resume(s);
  }
});

it("fills boxes in acquisition order and keeps both icons in the first fused box", () => {
  const levels = [1,2,2,2,1,2,1,0,1];
  const pairs = [{base: 3, partner: 1, level: 2}, {base: 3, partner: 2, level: 2}];
  const personal = (id: number) => id > 3;
  const rows = slotRows(levels, pairs, personal, [1,5,0,3,2,4,8], 4);
  expect(rows).toEqual({shared: [[1,3],[0],[2]], personal: [[5],[6]]});
  const counts = countSlots(levels, pairs, personal, 4);
  expect(rows.personal).toHaveLength(counts.personal);
  expect(rows.shared).toHaveLength(counts.shared);
});

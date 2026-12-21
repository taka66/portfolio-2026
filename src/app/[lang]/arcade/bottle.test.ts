import { expect, it } from "vitest";
import { bottleCode, ledgerKey, milestone, previousKey, replaceLedger, unpackBottle } from "./bottle";
import { activeFittings, balance, equipment, restore, setFittings } from "./ledger";

const fresh = restore(null);
const full = restore({
  unlocked: 3, tips: 250, clears: 5, owned: 3, badges: 1, secret: "tray", best: 60,
  revenue: 90000, book: 12, mastery: { bottle: 202 }, bestKOs: { bar: { asa: 23 } },
  seen: 1, guestKOs: [0, 8], vipOff: true, anniversaryBest: 45, overtimeBest: 32,
});

it("round trips a whole ledger including spent tips and accepts wrapped codes", () => {
  for (const a of [fresh, full, restore({best: 5, revenue: 0, unlocked: 1, clears: 0})]) {
    const code = bottleCode(a);
    expect(unpackBottle(code.slice(0, 12) + "\n " + code.slice(12))).toEqual(a);
  }
  expect(balance(unpackBottle(bottleCode(full)))).toBe(205);
});
it("rejects damaged, oversized, unknown and overspent records", () => {
  const code = bottleCode(full);
  for (const bad of ["", code.slice(0,-1), code.replace("LC1", "LC2"), code+"A", "A".repeat(17000),
    bottleCode({...full, tips: 0})]) expect(() => unpackBottle(bad)).toThrow();
});
it("replaces instead of adding and preserves one undo even on repeat", () => {
  const store = new Map<string,string>();
  const storage = { getItem: (k:string) => store.get(k), setItem: (k:string,v:string) => store.set(k,v) } as unknown as Storage;
  replaceLedger(storage, fresh, full);
  replaceLedger(storage, full, full);
  expect(unpackBottle(store.get(previousKey)!)).toEqual(fresh);
  expect(JSON.parse(store.get(ledgerKey)!).tips).toBe(250);
  expect(() => replaceLedger(storage, fresh, fresh)).toThrow("changed");
  replaceLedger(storage, full, fresh);
  expect(unpackBottle(store.get(previousKey)!)).toEqual(full);
  expect(restore(JSON.parse(store.get(ledgerKey)!))).toEqual(fresh);
});
it("leaves the live save alone when the previous save cannot be written", () => {
  const storage = { getItem: () => JSON.stringify(full), setItem: (k:string) => {throw Error(k);} } as unknown as Storage;
  expect(() => replaceLedger(storage, full, fresh)).toThrow(previousKey);
});
it("marks crew and stage unlocks and every fifth rank", () => {
  expect(milestone(fresh, {...fresh, clears:1})).toBe(true);
  expect(milestone(full, {...full, tips:260})).toBe(false);
  expect(milestone(full, {...full, tips:300})).toBe(true);
  expect(milestone(fresh, {...fresh, unlocked:1})).toBe(true);
});
it("can recover even if the browser record was truncated", () => {
  const store = new Map([[ledgerKey, '{"tips":']]);
  const storage = { getItem: (k:string) => store.get(k), setItem: (k:string,v:string) => store.set(k,v) } as unknown as Storage;
  replaceLedger(storage, fresh, unpackBottle(bottleCode(full)));
  expect(restore(JSON.parse(store.get(ledgerKey)!))).toEqual(full);
});

it("preserves legacy VIP settings and individual switches in bottle codes", () => {
  const legacy = restore({ owned: 511, tips: 600, vipOff: true });
  expect(activeFittings(legacy)).toBe(255);
  const off = setFittings(legacy, equipment.camera | 1, false);
  const loaded = unpackBottle(bottleCode(off));
  expect(activeFittings(loaded)).toBe(126);
  expect(balance(loaded)).toBe(75);
  expect(bottleCode(setFittings(loaded, 129, true))).toBe(bottleCode(legacy));
});

it("distinguishes free legacy unlocks from empty and paid crew lists in bottle codes", () => {
  for (const recruited of [undefined, [], ["ten", "ping"]]) {
    const a = restore({ unlocked: 1, tips: 400, recruited });
    const b = unpackBottle(bottleCode(a));
    expect(b.recruited).toEqual(recruited);
    expect(balance(b)).toBe(recruited?.length ? 100 : 400);
  }
});

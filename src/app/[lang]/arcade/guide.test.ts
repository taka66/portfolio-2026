import { expect, it } from "vitest";
import { Shift, remaining, combos } from "./game";
import { superRecipe, ultimates } from "./ultimate";
import { diva } from "./drinks";

it.each(["manager", "staff", "dj"] as const)(
  "shows only achievable pairs for %s",
  (hero) => {
    const g = new Shift(0, hero);
    const r = superRecipe(g);
    expect(g.target).toBe(r);
    expect(ultimates.filter((x) => g.recipeBook.includes(x))).toEqual([r]);
    const locked = combos.find((x) => x.partner === diva)!;
    expect(g.recipeBook).not.toContain(locked);
    g.wardrobe = 15;
    g.time = 320;
    expect(g.recipeBook.includes(locked)).toBe(hero === "manager");
    const available = g.available([]);
    expect(
      g.recipeBook.every(
        (x) => available.includes(x.base) && available.includes(x.partner),
      ),
    ).toBe(true);
    expect(remaining(r, g.upgrades, r.base)).toBe(2);
    g.upgrades[r.base] = 3;
    expect(remaining(r, g.upgrades, r.base)).toBe(0);
    expect(remaining(r, g.upgrades, r.partner)).toBe(2);
    expect(remaining(r, g.upgrades, 0)).toBe(0);
  },
);

it("keeps pins local to the shift and independent of the draft", () => {
  const g = new Shift(),
    control = new Shift();
  const first = g.recipeBook[0];
  g.track(first);
  expect(g.target).toBe(superRecipe(g));
  g.mode = "pause";
  g.track(first);
  expect(g.target).toBe(first);
  g.track(ultimates[1]);
  expect(g.target).toBe(first);
  g.seed = control.seed = 321;
  g.daily = control.daily = 1;
  g.level = control.level = 12;
  g.offer();
  control.offer();
  expect(g.choices).toEqual(control.choices);
  g.mode = "pause";
  g.track(first);
  expect(g.target).toBeNull();
  expect(control.target).toBe(superRecipe(control));
});

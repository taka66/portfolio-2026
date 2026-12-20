import { expect, it } from "vitest";
import { activeRecipes } from "./guideData";
import { restore } from "./ledger";
import { heroes } from "@/lib/sales";
import { round } from "./drinks";
import { recipes, skillTitle } from "./game";

it("excludes the two inactive heroes without shifting the Chi save bit", () => {
  const book = (1 << 27) | (1 << 28) | (1 << 29);
  expect(restore({ book }).book).toBe(book);
  expect(activeRecipes).toHaveLength(28);
  expect(activeRecipes.filter(({ index }) => book & (1 << index))).toEqual([
    { index: 29, recipe: recipes[29] },
  ]);
});

it("names the shared drink from the selected hero's perspective", () => {
  for (const hero of heroes) {
    expect(skillTitle(round, hero, false)).toBe(hero === "manager" ? "店長も一杯" : "店長からの一杯");
    expect(skillTitle(round, hero, true)).toBe(hero === "manager" ? "One for me" : "A drink from Mune");
  }
});

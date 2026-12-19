import { expect, it } from "vitest";
import { activeRecipes } from "./guideData";
import { restore } from "./ledger";
import { recipes } from "./game";

it("excludes the two inactive heroes without shifting the Chi save bit", () => {
  const book = (1 << 27) | (1 << 28) | (1 << 29);
  expect(restore({ book }).book).toBe(book);
  expect(activeRecipes).toHaveLength(28);
  expect(activeRecipes.filter(({ index }) => book & (1 << index))).toEqual([
    { index: 29, recipe: recipes[29] },
  ]);
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { buy, restore } from "./ledger";
import { TipReward } from "./TipStore";

it("keeps shift earnings separate from spendable TIPS after a purchase", () => {
  const record = buy(restore({ tips: 40 }), 0);
  const result = renderToStaticMarkup(
    createElement(TipReward, { earned: 10, record, en: false, open() {} }),
  );
  expect(result).toContain("+10 TIPS");
  expect(result).toContain("25 TIPS");
  expect(result).toContain("冷蔵庫まであと5 TIPS");
});

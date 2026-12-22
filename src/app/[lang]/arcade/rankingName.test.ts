import { describe, expect, it } from "vitest";
import { canRegisterRankingName, normalizeRankingName, rankingNameDraft } from "./rankingName";

describe("ranking name entry", () => {
  it.each([
    ["abc", "ABC"],
    ["ａｂｃ", "ABC"],
    ["Ａｂ３", "AB3"],
    ["１２３", "123"],
    ["Ａ-ひｚ ９B", "AZ9"],
    ["abcd", "ABC"],
    ["あいう", ""],
    ["AßB", "AB"],
    ["A😀2", "A2"],
  ])("normalizes %s to %s", (input, expected) => {
    expect(normalizeRankingName(input)).toBe(expected);
  });

  it("keeps the IME draft intact until the conversion is committed", () => {
    const drafts = ["Ａ", "Ａｂ", "Ａｂ３", "Ａｂ３４", "Ａび"];
    for (const draft of drafts) {
      expect(rankingNameDraft(draft, true)).toBe(draft);
      expect(canRegisterRankingName(draft, true)).toBe(false);
    }
    const committed = rankingNameDraft("Ａｂ３", false);
    expect(committed).toBe("AB3");
    expect(canRegisterRankingName(committed, false)).toBe(true);
  });

  it("only registers a confirmed three-character ASCII name", () => {
    expect(canRegisterRankingName("ABC", true)).toBe(false);
    for (const name of ["", "A", "AB", "ABCD", "abc", "ＡＢＣ", "あいう"])
      expect(canRegisterRankingName(name, false)).toBe(false);
    expect(canRegisterRankingName("A12", false)).toBe(true);
  });
});

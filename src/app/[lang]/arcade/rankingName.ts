// The ranking API accepts exactly three ASCII uppercase letters or digits.
export function normalizeRankingName(value: string) {
  return value
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) - 0xfee0),
    )
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase()
    .slice(0, 3);
}

// Rewriting the value during IME composition can cancel mobile input.
export function rankingNameDraft(value: string, composing: boolean) {
  return composing ? value : normalizeRankingName(value);
}

export function canRegisterRankingName(value: string, composing: boolean) {
  return !composing && /^[A-Z0-9]{3}$/.test(value);
}

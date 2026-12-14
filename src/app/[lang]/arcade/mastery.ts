export const goals = {
  bottle: [
    "manager",
    300,
    "ボトル命中",
    "Bottle hits",
    "ボトル直撃＋10%",
    "Bottle damage +10%",
  ],
  fever: ["manager", 30, "FEVER発動", "Fevers", "FEVER＋0.5秒", "Fever +0.5s"],
  "staff-denim": [
    "staff",
    30,
    "乾杯した客",
    "Guests toasted",
    "白ワンピ＋デニム",
    "Dress & jeans",
  ],
  "staff-cap": [
    "staff",
    25,
    "単車で体当たり",
    "Bike hits",
    "ブルゾン＋帽子",
    "Jacket & cap",
  ],
  ramen: ["staff", 500, "客を撃破", "KOs", "〆のラーメン", "Last bowl"],
  nap: [
    "staff",
    15,
    "「私の分も！」発動",
    "One for me too triggers",
    "一杯飲んで仮眠",
    "Drink & nap",
  ],
  cap: [
    "dj",
    100,
    "帽子命中",
    "Cap hits",
    "帽子の威力＋15%",
    "Cap damage +15%",
  ],
  bass: [
    "dj",
    40,
    "爆音ミス発動",
    "Bass overloads",
    "爆音の半径＋15%",
    "Bass radius +15%",
  ],
} as const;

export type Goal = keyof typeof goals;
export type Mastery = Record<Goal, number>;
export const goalIds = Object.keys(goals) as Goal[];
export function progress(values?: Partial<Mastery> | null): Mastery {
  const result = {} as Mastery;
  for (const id of goalIds) {
    const n = values?.[id] ?? 0;
    result[id] = Number.isSafeInteger(n)
      ? Math.min(goals[id][1], Math.max(0, n))
      : 0;
  }
  return result;
}
export function mergeProgress(
  stored: Mastery,
  previous: Mastery,
  next: Mastery,
) {
  const result = progress();
  for (const id of goalIds)
    result[id] =
      Math.max(stored[id], previous[id]) + Math.max(0, next[id] - previous[id]);
  return progress(result);
}
export const unlockedGoal = (m: Mastery, id: Goal | "staff-floor") =>
  id === "staff-floor" || m[id] >= goals[id][1];
export function recoveryChoice(m: Mastery, chosen: "ramen" | "nap") {
  if (unlockedGoal(m, chosen)) return chosen;
  if (unlockedGoal(m, "ramen")) return "ramen";
  if (unlockedGoal(m, "nap")) return "nap";
}

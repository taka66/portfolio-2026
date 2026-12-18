// Counts by tier travel with a run. Yen amounts are always calculated locally and on the server.
export const prices = {
  clean: [100, 150, 200, 300, 500],
  graze: [5000, 10000, 20000, 30000, 50000],
  shot: [1000, 2000, 4000, 6000, 10000],
  regular: [30000, 20000, 10000, 5000],
  boss: [100000, 70000, 40000, 20000],
  lucky: [5000, 30000, 100000],
} as const;
export const cleanThresholds = [75, 150, 300, 500, 1000];
export const vipPrice = 5000;
export const shotCooldown = 1.5;
export const luckyLifetime = 8;
// Generous cumulative limits keep rare payouts bounded in ranked submissions.
export function luckyLimit(tier: number, seconds: number) {
  return [16, 6, 2][tier] * Math.min(10, 1 + Math.floor(seconds / 60));
}
export function cleanTier(chain: number) {
  return cleanThresholds.findLastIndex((n) => chain >= n);
}
export function luckyTier(roll: number) {
  return roll < 0.0002 ? 2 : roll < 0.0012 ? 1 : roll < 0.0062 ? 0 : undefined;
}
export function speedTier(boss: boolean, seconds: number) {
  return (boss ? [5, 10, 20, 30] : [3, 5, 10, Infinity]).findIndex(
    (limit) => seconds <= limit + 1e-8,
  );
}
export type Bonuses = { [K in keyof typeof prices]: number[] } & {
  vip: number;
};
export function newBonuses(): Bonuses {
  return {
    clean: [0, 0, 0, 0, 0],
    graze: [0, 0, 0, 0, 0],
    shot: [0, 0, 0, 0, 0],
    regular: [0, 0, 0, 0],
    boss: [0, 0, 0, 0],
    lucky: [0, 0, 0],
    vip: 0,
  };
}
export function amount(b: Bonuses, key: keyof typeof prices) {
  return prices[key].reduce<number>(
    (total, price, i) => total + price * b[key][i],
    0,
  );
}
export function bonusSales(b: Bonuses) {
  return (
    b.vip * vipPrice +
    amount(b, "clean") +
    amount(b, "graze") +
    amount(b, "shot") +
    amount(b, "regular") +
    amount(b, "boss") +
    amount(b, "lucky")
  );
}
const count = (values: number[]) => values.reduce((a, b) => a + b, 0);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
export function validBonuses(
  b: Bonuses,
  kills: number,
  peak: number,
  seconds: number,
  clean: number,
  grazes: number,
  stage?: string,
) {
  if (!b || !natural(b.vip)) return false;
  for (const key of Object.keys(prices) as (keyof typeof prices)[]) {
    const values = b[key];
    if (
      !Array.isArray(values) ||
      values.length !== prices[key].length ||
      !values.every((n) => natural(n) && n <= 12020)
    )
      return false;
  }
  if (
    count(b.clean) !== clean ||
    count(b.graze) + count(b.shot) !== grazes ||
    count(b.shot) > Math.ceil((seconds + 1) / shotCooldown)
  )
    return false;
  // Each subsequent tier requires completing the preceding tier without a hit.
  for (let i = 1; i < cleanThresholds.length; i++) {
    const length = cleanThresholds[i] - cleanThresholds[i - 1];
    const width =
      Math.min(peak + 1, cleanThresholds[i + 1] ?? Infinity) -
      cleanThresholds[i];
    if (b.clean[i] > Math.floor(b.clean[i - 1] / length) * Math.max(0, width))
      return false;
  }
  for (let i = 1; i < 5; i++) {
    const previous = b.graze[i - 1] + b.shot[i - 1];
    if ((i < 4 || !previous) && b.graze[i] + b.shot[i] > previous) return false;
  }
  const bosses = [
    90,
    210,
    360,
    480,
    stage === "club" || !stage ? 516 : 560,
  ].filter((t) => seconds >= t).length;
  return (
    b.lucky.every((n, i) => n <= luckyLimit(i, seconds)) &&
    count(b.boss) <= bosses &&
    count(b.regular) <= Math.max(0, 1 + Math.floor((seconds - 35) / 26)) &&
    b.vip <=
      (stage && stage !== "bar"
        ? 0
        : 3 * Math.max(0, 1 + Math.floor((seconds - 45) / 60))) &&
    count(b.lucky) + b.vip + count(b.regular) + count(b.boss) <= kills
  );
}

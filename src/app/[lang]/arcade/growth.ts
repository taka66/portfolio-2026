// Base values before temporary buffs, equipment and venue modifiers.
export const baseSkill = {
  volley: (n: number) => 1 + n,
  interval: (n: number) => 0.85 ** n,
  power: (n: number) => 1 + n * 0.35,
  splash: (n: number) => (n ? 30 + n * 14 : 0),
  bell: (n: number) => 5 - n * 0.5,
  speed: (n: number) => 1 + n * 0.12,
  pickup: (n: number) => 138 + n * 42,
};
export const personalSkill = {
  riff: (level: number) => 98 + level * 22,
  stir: (level: number) => 52 + 12 * level,
  drive: (level: number) => 3 + 0.5 * level,
  shoot: (level: number) => 145 + 25 * level,
  chai: (level: number) => 160 + level * 40,
  levitate: (level: number) => 0.15 + 0.1 * level,
  pellets: (level: number) => 2 + Math.max(1, level),
  wine: (level: number) => 0.7 + 0.35 * level,
  sake: (level: number) => 1.4 + 0.6 * level,
  pingDelay: (delay: number, level: number) => delay - level + 1,
  chiDelay: (delay: number, level: number) => delay * (1 - 0.12 * (level - 1)),
};
export const rankHp = (rank: number) => rank * 5;
export const rankPower = (rank: number) => 1 + 0.04 * rank;
export const tipsPerRank = 30;
export const maxRank = 10;
export const rankFromTips = (tips: number) =>
  Math.min(maxRank, Math.floor(tips / tipsPerRank));

export function growth(id: number, from: number, to: number, en: boolean) {
  const percent = (n: number) => Math.round(n * 100) + "%";
  const metrics = [
    ["同時発射", "Shots", (n: number) => String(baseSkill.volley(n))],
    ["攻撃間隔", "Interval", (n: number) => percent(baseSkill.interval(n))],
    ["攻撃力", "Power", (n: number) => percent(baseSkill.power(n))],
    ["爆風半径", "Blast radius", (n: number) => String(baseSkill.splash(n))],
    ["氷の数", "Ice cubes", String],
    [
      "発動間隔",
      "Cooldown",
      (n: number) => (n ? baseSkill.bell(n) + (en ? "s" : "秒") : "—"),
    ],
    ["移動速度", "Speed", (n: number) => percent(baseSkill.speed(n))],
    ["回収半径", "Pickup radius", (n: number) => String(baseSkill.pickup(n))],
  ] as const;
  const metric = metrics[id];
  if (!metric || from >= to) return null;
  return metric[en ? 1 : 0] + " " + metric[2](from) + " → " + metric[2](to);
}

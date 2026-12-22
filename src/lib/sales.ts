import {
  bonusSales,
  validBonuses,
  cleanThresholds,
  prices,
  type Bonuses,
} from "./arcadeBonus";
export const releasedStages = ["bar", "street", "club"] as const;
export type ReleasedStage = (typeof releasedStages)[number];
export function isReleasedStage(value: unknown): value is ReleasedStage {
  return releasedStages.some((stage) => stage === value);
}
export type Result = {
  kills: number;
  peak: number;
  cleanKOs?: number;
  grazes?: number;
  bonuses?: Bonuses;
  seconds: number;
  win: boolean;
};
export const crewNames = {
  manager: "Mune",
  staff: "Megu",
  dj: "Tai",
  kawa: "Kawa",
  asa: "Asa",
  ten: "Ten",
  fuji: "Fuji",
  kai: "Kai",
  tomo: "Tomo",
  ping: "Ping",
  mura: "Mura",
  nana: "Nana",
  rio: "Rio",
  chi: "Chi",
  naoto: "Naoto",
} as const;
export type Hero = keyof typeof crewNames;
export const heroes = Object.keys(crewNames) as Hero[];
export function isHero(value: unknown): value is Hero {
  return typeof value === "string" && Object.hasOwn(crewNames, value);
}
export type Row = { name: string; score: number; hero?: Hero };
export type Boards = {
  overtime?: Row[];
  rows: Row[];
  byHero: Record<Hero, Row[]>;
};
export function qualifies(boards: Boards, hero: Hero, score: number) {
  return (
    score > 0 &&
    (position(boards.rows, score) < 10 ||
      position(boards.byHero[hero], score) < 10)
  );
}
export const cleanStart = cleanThresholds[0];
export const cleanRate = prices.clean[0];
export const grazeRate = prices.graze[0];
export const grazeCooldown = 0.6;
// Even a perfect run has to build up the streak again after each combo.
function maxCleanKOs(kills: number, peak: number) {
  const paid = (n: number) => Math.max(0, n - cleanStart + 1);
  return Math.floor(kills / peak) * paid(peak) + paid(kills % peak);
}
export const sales = (r: Result) =>
  500 * r.kills +
  100 * r.peak +
  (r.bonuses
    ? bonusSales(r.bonuses)
    : cleanRate * (r.cleanKOs ?? 0) + 1000 * (r.grazes ?? 0)) +
  (r.win ? 50000 : 0);
export function valid(r: Result, stage?: ReleasedStage) {
  return (
    !!r &&
    [r.kills, r.peak, r.seconds].every(Number.isSafeInteger) &&
    r.seconds >= 0 &&
    r.seconds <= 600 &&
    typeof r.win === "boolean" &&
    (!r.win || r.seconds === 600) &&
    r.peak >= 1 &&
    r.peak <= r.kills &&
    (r.cleanKOs === undefined ||
      (Number.isSafeInteger(r.cleanKOs) &&
        r.cleanKOs >= 0 &&
        r.cleanKOs <= maxCleanKOs(r.kills, r.peak))) &&
    // The client rounds elapsed time down to full seconds.
    (r.grazes === undefined ||
      (Number.isSafeInteger(r.grazes) &&
        r.grazes >= 0 &&
        r.grazes <= Math.ceil((r.seconds + 1) / grazeCooldown))) &&
    r.kills <= 20 + r.seconds * 20 &&
    (r.bonuses === undefined ||
      validBonuses(
        r.bonuses,
        r.kills,
        r.peak,
        r.seconds,
        r.cleanKOs ?? 0,
        r.grazes ?? 0,
        stage,
      ))
  );
}
export function position(rows: Row[], score: number) {
  return rows.filter((row) => row.score >= score).length;
}

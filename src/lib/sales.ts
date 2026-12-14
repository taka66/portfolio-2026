export type Result = {
  kills: number;
  peak: number;
  seconds: number;
  win: boolean;
};
export const crewNames = {
  manager: "Mune",
  staff: "Megu",
  dj: "Tai",
  kawa: "Kawa",
  asa: "Asa",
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
export const sales = (r: Result) =>
  500 * r.kills + 100 * r.peak + (r.win ? 50000 : 0);
export function valid(r: Result) {
  return (
    !!r &&
    [r.kills, r.peak, r.seconds].every(Number.isSafeInteger) &&
    r.seconds >= 0 &&
    r.seconds <= 600 &&
    typeof r.win === "boolean" &&
    (!r.win || r.seconds === 600) &&
    r.peak >= 1 &&
    r.peak <= r.kills &&
    r.kills <= 20 + r.seconds * 20
  );
}
export function position(rows: Row[], score: number) {
  return rows.filter((row) => row.score >= score).length;
}

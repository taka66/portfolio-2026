export type Result = {
  kills: number;
  peak: number;
  seconds: number;
  win: boolean;
};
export type Row = { name: string; score: number };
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

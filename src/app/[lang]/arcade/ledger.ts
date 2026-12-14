import { equipped, type Secret } from "./secrets";
export const fittings = [
  {
    price: 15,
    ja: "ボトルラック",
    en: "Bottle rack",
    detail: ["開店時から連投 Lv.1", "Start with Double pour Lv.1"],
  },
  {
    price: 30,
    ja: "冷蔵庫",
    en: "Cooler",
    detail: ["開店時からアイス Lv.1", "Start with On ice Lv.1"],
  },
  {
    price: 45,
    ja: "サブウーファー",
    en: "Subwoofer",
    detail: ["DJの再使用が45秒から30秒に", "DJ cooldown drops from 45s to 30s"],
  },
  {
    price: 60,
    ja: "伝票ホルダー",
    en: "Order rail",
    detail: ["引き直しを2回追加", "Two more redraws per shift"],
  },
] as const;
export type Ledger = {
  revenue: number;
  clears: number;
  unlocked: number;
  best: number;
  tips: number;
  owned: number;
  book: number;
  badges: number;
  secret?: Secret;
};
export function restore(value: unknown): Ledger {
  const a = (
    value && typeof value === "object" ? value : {}
  ) as Partial<Ledger>;
  const valid = (n = 0) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
  return {
    revenue: a.revenue === undefined ? valid(a.best) * 500 : valid(a.revenue),
    clears:
      a.clears === undefined ? Number(valid(a.unlocked) > 0) : valid(a.clears),
    unlocked: Math.min(valid(a.unlocked), venues.length - 1),
    best: valid(a.best),
    tips: valid(a.tips),
    owned: valid(a.owned) & 15,
    book: valid(a.book) & 255,
    badges: valid(a.badges) & 31,
    secret: equipped(a.secret, valid(a.badges) & 31),
  };
}
export const balance = (a: Ledger) =>
  a.tips -
  fittings.reduce((sum, f, i) => sum + ((a.owned >> i) & 1) * f.price, 0);
export function buy(a: Ledger, i: number) {
  const item = fittings[i];
  if (!item || a.owned & (1 << i) || balance(a) < item.price) return a;
  return { ...a, owned: a.owned | (1 << i) };
}

export const venues = ["bar", "street", "club", "tour"] as const;
export const labels = [
  ["店内", "BAR"],
  ["駅前横丁", "ALLEY"],
  ["地下クラブ", "CLUB"],
  ["ハシゴ酒", "TOUR"],
] as const;
export function unlockAfter(current: number, cleared: string) {
  return current < venues.length - 1 && venues[current] === cleared
    ? current + 1
    : current;
}

export const wardrobe = [
  {
    name: ["タンクトップ 66", "Tank top 66"],
    yen: 100000,
    wins: 0,
    art: "manager",
    pos: "0 50%",
  },
  {
    name: ["上裸", "Shirt off"],
    yen: 300000,
    wins: 0,
    art: "manager",
    pos: "0 100%",
  },
  {
    name: ["映画監督", "Director"],
    yen: 0,
    wins: 1,
    art: "costumes",
    pos: "100% 0",
  },
  {
    name: ["女装ショー", "Showtime"],
    yen: 1000000,
    wins: 2,
    art: "diva",
    pos: "0 0",
  },
] as const;
type Progress = Pick<Ledger, "revenue" | "clears">;
export function wardrobeMask(p: Progress) {
  return wardrobe.reduce(
    (mask, w, i) =>
      p.revenue >= w.yen && p.clears >= w.wins ? mask | (1 << i) : mask,
    0,
  );
}
export function settle(p: Progress, amount: number, barWin: boolean) {
  const next = {
    revenue: p.revenue + amount,
    clears: p.clears + Number(barWin),
  };
  return { ...next, unlocks: wardrobeMask(next) & ~wardrobeMask(p) };
}

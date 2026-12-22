import { counts, profiles } from "./guests";
import { progress, type Mastery } from "./mastery";
import { equipped, type Secret } from "./secrets";
import { heroes, releasedStages, type Hero, type ReleasedStage } from "@/lib/sales";
export { releasedStages, type ReleasedStage };

// Keep paused characters in heroes so their scores and saves survive.
const pausedHeroes = new Set<Hero>(["nana", "rio"]);
export const playableHeroes = heroes.filter(id => !pausedHeroes.has(id));

// Prices are also the historical costs deducted from lifetime tips.
export const recruitPrices: Partial<Record<Hero, number>> = {
  ten: 100, fuji: 150, ping: 200, mura: 250, chi: 300, naoto: 5000,
};
const recruits = heroes.filter(id => recruitPrices[id] !== undefined);

export type BestKOs = Partial<Record<ReleasedStage, Partial<Record<Hero, number>>>>;

export function mergeBestKOs(a?: BestKOs, b?: BestKOs): BestKOs {
  const result: BestKOs = {};
  for (const stage of releasedStages) {
    for (const hero of heroes) {
      for (const n of [a?.[stage]?.[hero], b?.[stage]?.[hero]]) {
        if (typeof n !== "number" || !Number.isSafeInteger(n) || n <= 0) continue;
        const scores = (result[stage] ??= {});
        scores[hero] = Math.max(scores[hero] ?? 0, n);
      }
    }
  }
  return result;
}

export function bestKO(scores: BestKOs | undefined, stage: ReleasedStage) {
  return Math.max(0, ...Object.values(scores?.[stage] ?? {}));
}

// Persisted bit positions are append-only.
export const equipment = {
  ice: 1 << 4,
  beer: 1 << 5,
  speakers: 1 << 6,
  camera: 1 << 7,
  vip: 1 << 8,
} as const;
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
  {
    price: 65,
    ja: "製氷機",
    en: "Ice maker",
    detail: [
      "アイス習得時に回転する氷を1個追加",
      "Gain one extra cube while On ice is active",
    ],
  },
  {
    price: 80,
    ja: "業務用ビールサーバー",
    en: "Beer tap",
    detail: [
      "店員から次の一杯をもらえるまでの時間を32秒から20秒に短縮",
      "Shorten the wait between drinks from 32s to 20s",
    ],
  },
  {
    price: 75,
    ja: "高級スピーカー",
    en: "Hi-fi speakers",
    detail: ["DJの発動エリアの半径が50%拡大", "DJ trigger radius +50%"],
  },
  {
    price: 55,
    ja: "防犯カメラ",
    en: "Security camera",
    detail: [
      "画面外の強敵や急ぐ客の方向を警告",
      "Warns of off-screen threats and runners",
    ],
  },
  {
    price: 100,
    ja: "VIP席",
    en: "VIP table",
    detail: [
      "店内に毎分3人の強客。1人につき売上＋5,000円。ランキングにも加算",
      "3 tough guests per minute in the bar. +¥5,000 each, including ranked sales.",
    ],
  },
] as const;
export type Ledger = {
  anniversaryBest?: number;
  seen?: number;
  guestKOs: number[];
  overtimeBest?: number;
  mastery: Mastery;
  revenue: number;
  clears: number;
  unlocked: number;
  best: number;
  bestKOs?: BestKOs;
  tips: number;
  // Missing only on legacy saves that already unlocked the entire bar roster.
  recruited?: Hero[];
  // Pre-store players keep their original five free even after buying Naoto.
  legacyCrew?: boolean;
  owned: number;
  // VIP keeps its original key so existing bottle codes round-trip unchanged.
  vipOff?: boolean;
  fittingsOff?: number;
  book: number;
  badges: number;
  secret?: Secret;
};
export function restore(value: unknown): Ledger {
  const a = (
    value && typeof value === "object" ? value : {}
  ) as Partial<Ledger>;
  const valid = (n = 0) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
  const cleared = valid(a.unlocked) > 0 || valid(a.clears) > 0;
  const owned = valid(a.owned) & ((1 << fittings.length) - 1);
  return {
    anniversaryBest: valid(a.anniversaryBest),
    guestKOs: counts(a.guestKOs),
    seen: valid(a.seen) & ((1 << profiles.length) - 1),
    overtimeBest: valid(a.overtimeBest),
    mastery: progress(a.mastery),
    revenue: a.revenue === undefined ? valid(a.best) * 500 : valid(a.revenue),
    clears:
      a.clears === undefined ? Number(valid(a.unlocked) > 0) : valid(a.clears),
    unlocked: Math.min(valid(a.unlocked), venues.length - 1),
    best: valid(a.best),
    bestKOs: mergeBestKOs(a.bestKOs),
    tips: valid(a.tips),
    legacyCrew: cleared && a.legacyCrew === true && Array.isArray(a.recruited) ? true : undefined,
    recruited: cleared && a.recruited === undefined ? undefined :
      recruits.filter(id => cleared && Array.isArray(a.recruited) && a.recruited.includes(id)),
    owned,
    vipOff: a.vipOff === true,
    fittingsOff: valid(a.fittingsOff) & owned & ~equipment.vip,
    book: valid(a.book) & 0x7fffffff,
    badges: valid(a.badges) & 31,
    secret: equipped(a.secret, valid(a.badges) & 31),
  };
}
export function activeFittings(a: Ledger) {
  return a.owned & ~((a.fittingsOff ?? 0) | (a.vipOff ? equipment.vip : 0));
}

export function setFittings(a: Ledger, mask: number, enabled: boolean): Ledger {
  const selected = mask & a.owned;
  if (!selected) return a;
  const off = a.fittingsOff ?? 0;
  return {
    ...a,
    vipOff: selected & equipment.vip ? !enabled : a.vipOff,
    fittingsOff: enabled ? off & ~selected : off | (selected & ~equipment.vip),
  };
}

export const balance = (a: Ledger) =>
  a.tips - (a.recruited ?? []).reduce((sum, id) => sum + (recruitPrices[id] ?? 0), 0) -
  fittings.reduce((sum, f, i) => sum + ((a.owned >> i) & 1) * f.price, 0);
export function buy(a: Ledger, i: number) {
  const item = fittings[i];
  if (!item || a.owned & (1 << i) || balance(a) < item.price) return a;
  return { ...a, owned: a.owned | (1 << i) };
}

// Keep the tour slot in existing saves for Tai's unlock after stage 3.
export const venues = [...releasedStages, "tour"] as const;
// Reuse venue progress so old saves unlock the corresponding crew members.
export const staffUnlocked = (record: Ledger) =>
  record.unlocked >= venues.indexOf("street") || record.clears > 0;
export function recruit(a: Ledger, id: Hero): Ledger {
  const price = recruitPrices[id];
  if (!price || !staffUnlocked(a) || ((!a.recruited || a.legacyCrew) && id !== "naoto") || a.recruited?.includes(id) || balance(a) < price)
    return a;
  return { ...a, legacyCrew: a.legacyCrew || !a.recruited || undefined, recruited: recruits.filter(hero => hero === id || a.recruited?.includes(hero)) };
}

// Two tabs can spend the same balance. Keep the already saved purchases if
// combining both lists would overdraw it. Legacy unlocks never incur a fee.
export function mergePurchases(saved: Ledger, next: Ledger) {
  const legacy = !saved.recruited || !next.recruited || saved.legacyCrew || next.legacyCrew;
  const paid = recruits.filter(id => (!legacy || id === "naoto") &&
    (saved.recruited?.includes(id) || next.recruited?.includes(id)));
  const combined = {
    owned: saved.owned | next.owned,
    recruited: legacy && !paid.length ? undefined : paid,
    legacyCrew: legacy && paid.length ? true : undefined,
  };
  return balance({ ...next, ...combined }) < 0
    ? { owned: saved.owned, recruited: saved.recruited, legacyCrew: saved.legacyCrew } : combined;
}
export const kaiUnlocked = (record: Ledger) => record.unlocked >= venues.indexOf("club");
export const tomoUnlocked = (record: Ledger) => record.unlocked >= venues.indexOf("tour");
export const djUnlocked = (record: Ledger) =>
  record.unlocked >= venues.indexOf("tour");
export const labels = [
  ["店内", "BAR"],
  ["立ち飲み居酒屋", "IZAKAYA"],
  ["カラオケバー", "KARAOKE BAR"],
  ["ハシゴ酒", "TOUR"],
] as const;
export function hardUnlocked(unlocked: number, stage: ReleasedStage) {
  return unlocked > releasedStages.indexOf(stage);
}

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

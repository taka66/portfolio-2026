import { crewNames, type Hero } from "@/lib/sales";
import {
  playableHeroes,
  recruitPrices,
  staffUnlocked,
  kaiUnlocked,
  djUnlocked,
  tomoUnlocked,
  type Ledger,
} from "./ledger";

export const introKey = "lastcall.firstShift.v1";
export function newPlayer(r: Ledger) {
  return !r.best && !r.tips && !r.revenue && !r.owned && !staffUnlocked(r);
}
export function unlockStage(id: Hero) {
  if (recruitPrices[id]) return undefined;
  if (id === "manager") return 0;
  if (id === "kai") return 2;
  if (id === "tomo" || id === "dj") return 3;
  return 1;
}
export function available(id: Hero, r: Ledger) {
  if (!playableHeroes.includes(id)) return false;
  if (recruitPrices[id]) return staffUnlocked(r) && (!!r.recruited?.includes(id) || (id !== "naoto" && (!r.recruited || !!r.legacyCrew)));
  switch (id) {
    case "manager":
      return true;
    case "kai":
      return kaiUnlocked(r);
    case "tomo":
      return tomoUnlocked(r);
    case "dj":
      return djUnlocked(r);
    default:
      return staffUnlocked(r);
  }
}
export function unlockNames(stage: number, r: Ledger, en: boolean) {
  return playableHeroes
    .filter((id) => unlockStage(id) === stage && !available(id, r))
    .map((id) => crewNames[id])
    .join(en ? ", " : "、");
}

export function firstMinute(
  seconds: number,
  moved: boolean,
  kills: number,
  level: number,
  en: boolean,
) {
  const t = (ja: string, eng: string) => (en ? eng : ja);
  if (seconds >= 60) return "";
  if ((!moved && seconds < 9) || seconds < 3)
    return t(
      "ドラッグか矢印キーで移動。攻撃は自動！",
      "Drag or use arrow keys to move. Attacks fire automatically.",
    );
  if (!kills)
    return t(
      "客に触れるとダメージ。距離を取ろう",
      "Keep your distance. Contact costs HP.",
    );
  if (level === 1)
    return t(
      "宝石を集めてレベルアップ！",
      "Move near gems to fill the XP bar below.",
    );
  if (seconds < 20)
    return t(
      "囲まれる前に、客の少ない方へ逃げよう",
      "Move toward open space before you get surrounded.",
    );
  if (seconds < 35)
    return t(
      "赤い印のついた敵の弾をよけよう",
      "Dodge incoming shots marked in red.",
    );
  if (seconds < 48)
    return t(
      "Ⅱ で技の組み合わせを確認しよう",
      "Pause with Ⅱ to check skill combos.",
    );
  return t(
    "ボスを倒し、開店から10分間生き残ろう",
    "Defeat the boss and survive 10 minutes.",
  );
}

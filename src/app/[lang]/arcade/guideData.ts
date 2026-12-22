import { snacks, unaju, bonfire, snackPercent, eelPercent, bonfireRadius } from "./fuji";
import { rushNaoto, naotoDelay } from "./naoto";
import { driver, putter, golfDelay } from "./kaiGolf";
import { bandComedy, soloComedy, comedyDelay } from "./comedy";
import { armor, toastMura, playDelay } from "./kaiPlays";
import { growth, personalSkill } from "./growth";
import { riff, stir, vintage, mv, chai, levitate } from "./mune";
import { rotation, rifle } from "./ping";
import { vintageWine, bottomlessSake, businessTrip, pralines, mealPrep, nightcap, flightPower, chocolateCount, mealPercent, nightPercent } from "./mura";
import { barDelay, squat, coverMegu } from "./barSkills";
import { last500, jackpotRadius } from "./tomoDuel";
import { cooldown, laugh } from "./chi";
import type { Hero } from "@/lib/sales";
import {
  canEquip,
  combos,
  isPersonal,
  menu,
  recipes,
  startingSkill,
} from "./game";
import { playableHeroes } from "./ledger";
import { diva, shirt } from "./drinks";
import { director } from "./encore";
import { setlog } from "./setlog";

export const conditions = new Map<number, readonly [string, string]>([
  [shirt, ["衣装解放後・2分から", "Wardrobe · from 2 min"]],
  [director, ["衣装解放後・3分から", "Wardrobe · from 3 min"]],
  [diva, ["衣装解放後・5分から", "Wardrobe · from 5 min"]],
  [setlog, ["Lv.9から", "From Lv.9"]],
]);

export function skillGuide(hero: Hero) {
  // Mune alone can unlock wardrobe upgrades. Show them even before purchase.
  const allowed = (id: number) => canEquip(hero, id);
  const ids = menu.map((_, id) => id).filter(allowed);
  const first = startingSkill[hero];
  const recipes = combos.filter((r) => allowed(r.base) && allowed(r.partner));
  return {
    personal: [first, ...ids.filter((id) => isPersonal(id) && id !== first)],
    shared: ids.filter((id) => !isPersonal(id)),
    recipes: [
      ...recipes.filter((r) => "line" in r),
      ...recipes.filter((r) => !("line" in r)),
    ],
  };
}

// The stored bits are keyed by the original recipe order, including paused heroes.
const attainable = new Set(
  playableHeroes.flatMap((hero) => skillGuide(hero).recipes),
);
export const activeRecipes = recipes
  .map((recipe, index) => ({ recipe, index }))
  .filter(({ recipe }) => attainable.has(recipe));

export function skillGrowth(id: number, from: number, to: number, en: boolean) {
  if (from >= to) return null;
  if (id < 8) return growth(id, from, to, en);
  const display = (
    ja: string,
    eng: string,
    value: (level: number) => number,
    unit = "",
  ) => {
    const format = (n: number) =>
      n ? Number(value(n).toFixed(2)) + unit : "—";
    return (
      (en ? eng : ja) + " " + (from ? format(from) + " → " : "") + format(to)
    );
  };
  const seconds = en ? "s" : "秒";
  if (id >= rushNaoto) return display("発動間隔", "Cooldown", n => naotoDelay(id, n), seconds);
  if (id === driver || id === putter)
    return display("発動間隔", "Cooldown", n => golfDelay(id, n), seconds);
  if (id >= bandComedy && id <= soloComedy)
    return display("発動間隔", "Cooldown", comedyDelay, seconds);
  if (id >= armor && id <= toastMura)
    return display("発動間隔", "Cooldown", n => playDelay(id, n), seconds);
  if (id >= squat && id <= coverMegu)
    return display("発動間隔", "Cooldown", n => barDelay(id, n), seconds);
  switch (id) {
    case snacks:
      return display("最大HPの回復率", "Max HP restored", snackPercent, "%");
    case unaju:
      return display("攻撃力アップ", "Power boost", eelPercent, "%");
    case bonfire:
      return display("炎の半径", "Fire radius", bonfireRadius);
    case last500:
      return display("大当たり半径", "Jackpot radius", jackpotRadius);
    case riff:
      return display("射程", "Reach", personalSkill.riff);
    case stir:
      return display("竜巻半径", "Radius", personalSkill.stir);
    case vintage:
      return display("走行時間", "Drive", personalSkill.drive, seconds);
    case mv:
      return display("音波半径", "Radius", personalSkill.shoot);
    case chai:
      return display("香りの半径", "Radius", personalSkill.chai);
    case rifle:
      return display("散弾数", "Pellets", personalSkill.pellets);
    case levitate:
      return display("一撃の倍率", "Hit", personalSkill.levitate, "×");
    case businessTrip:
      return display("飛行中の威力", "Flight damage", flightPower, "×");
    case pralines:
      return display("チョコの数", "Chocolates", chocolateCount);
    case mealPrep:
      return display("最大HPの回復率", "Max HP restored", mealPercent, "%");
    case nightcap:
      return display("攻撃力アップ", "Power boost", nightPercent, "%");
    case vintageWine:
      return display("威力倍率", "Power", personalSkill.wine, "×");
    case bottomlessSake:
      return display("威力倍率", "Power", personalSkill.sake, "×");
  }
  const ping = rotation.find(([skill]) => skill === id);
  if (ping)
    return display(
      "再使用",
      "Cooldown",
      (n) => personalSkill.pingDelay(ping[1], n),
      seconds,
    );
  const chi = cooldown[id - laugh];
  if (chi)
    return display(
      "再使用",
      "Cooldown",
      (n) => personalSkill.chiDelay(chi, n),
      seconds,
    );
  return null;
}

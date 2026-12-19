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
  const allowed = (id: number) =>
    canEquip(hero, id) &&
    (hero === "manager" || (id !== shirt && id !== director && id !== diva));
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

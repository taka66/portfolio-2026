// A completed pair uses one slot. Keep both moves active and upgradeable.
// Match disjoint pairs so a single ingredient can't pay for multiple slots.
export const personalLimit = 6;
export const sharedLimit = 6;
export const mealId = 8;
type Pair = { base: number; partner: number; level: number };

function mostPairs(pairs: readonly Pair[], used: Set<number>, start = 0): Pair[] {
  for (let i = start; i < pairs.length; i++) {
    const { base, partner } = pairs[i];
    if (used.has(base) || used.has(partner)) continue;
    used.add(base);
    used.add(partner);
    const take = [pairs[i], ...mostPairs(pairs, used, i + 1)];
    used.delete(base);
    used.delete(partner);
    const skip = mostPairs(pairs, used, i + 1);
    return take.length >= skip.length ? take : skip;
  }
  return [];
}

function matchedPairs(levels: readonly number[], pairs: readonly Pair[],
  personal: (id: number) => boolean, free?: number) {
  const active = pairs.filter(({base, partner, level}) =>
    level >= 2 && base !== free && partner !== free && base !== mealId && partner !== mealId &&
    personal(base) === personal(partner) && levels[base] >= level && levels[partner] >= level);
  return [false, true].flatMap(kind =>
    mostPairs(active.filter(p => personal(p.base) === kind), new Set()));
}

export function countSlots(levels: readonly number[], pairs: readonly Pair[],
  personal: (id: number) => boolean, free?: number) {
  const counts = [0, 0];
  levels.forEach((level, id) => {
    if (level && id !== mealId && id !== free) counts[+personal(id)]++;
  });
  const matched = matchedPairs(levels, pairs, personal, free);
  for (const {base} of matched) counts[+personal(base)]--;
  return { personal: counts[1], shared: counts[0], fused: matched.length };
}

// A fusion stays in the earlier ingredient's box. Previews can start with prefilled levels.
export function slotRows(levels: readonly number[], pairs: readonly Pair[],
  personal: (id: number) => boolean, order: readonly number[], free?: number) {
  const matched = matchedPairs(levels, pairs, personal, free);
  const rows = { personal: [] as number[][], shared: [] as number[][] };
  const remaining = new Set([...order, ...levels.keys()]);
  for (const id of remaining) {
    if (!levels[id] || id === mealId || id === free) continue;
    const pair = matched.find(p => p.base === id || p.partner === id);
    const group = [id];
    if (pair) {
      const other = pair.base === id ? pair.partner : pair.base;
      remaining.delete(other);
      group.push(other);
    }
    rows[personal(id) ? "personal" : "shared"].push(group);
  }
  return rows;
}

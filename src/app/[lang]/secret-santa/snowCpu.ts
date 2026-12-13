import {
  blocked,
  walls,
  type Arena,
  shelter,
  walkable,
  type Point,
} from "./field";
import type { Fight } from "./fight";
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
// Connect walkable corners and sheltered positions once per field.
function navigation(map: Arena) {
  const nodes = walls(map)
    .flatMap(({ x, y, w, h }) =>
      [x - 16, x + w / 2, x + w + 16].flatMap((u) =>
        [y - 16, y + h / 2, y + h + 16].map((v) => ({ x: u, y: v })),
      ),
    )
    .filter((p) => walkable(map, p));
  const edges = nodes.map((a) =>
    nodes
      .map((b, j) => ({
        j,
        cost: blocked(map, a, b, 11) ? Infinity : dist(a, b),
      }))
      .filter((e) => Number.isFinite(e.cost)),
  );
  return { nodes, edges };
}
const graphs = new WeakMap<
  Fight,
  { key: string; data: ReturnType<typeof navigation> }
>();
function graph(map: Fight) {
  const key = map.hp.map(Boolean).join();
  const cached = graphs.get(map);
  if (cached?.key === key) return cached.data;
  const data = navigation(map);
  graphs.set(map, { key, data });
  return data;
}
function waypoint(
  map: Fight,
  start: Point,
  goal: Point,
  reload: boolean,
  search: boolean,
) {
  const { nodes, edges } = graph(map);
  const costs = nodes.map((p) =>
    blocked(map, start, p, 9) ? Infinity : dist(p, start),
  );
  const first = nodes.map((_, i) => i),
    done = new Set<number>();
  let best = Infinity,
    target = goal;
  while (done.size < nodes.length) {
    let k = -1;
    for (let i = 0; i < nodes.length; i++)
      if (!done.has(i) && costs[i] < (k < 0 ? Infinity : costs[k])) k = i;
    if (k < 0) break;
    done.add(k);
    const p = nodes[k],
      d = dist(p, goal);
    const benefit = reload ? shelter(map, p, goal) : !blocked(map, p, goal, 5);
    const cost =
      costs[k] +
      (benefit ? 0 : 600) +
      (search ? d * 1.8 : reload ? 0 : Math.abs(d - 105) * 0.9);
    if (cost < best && dist(start, p) > 6) {
      best = cost;
      target = nodes[first[k]];
    }
    for (const { j, cost } of edges[k])
      if (costs[k] + cost < costs[j]) {
        costs[j] = costs[k] + cost;
        first[j] = first[k];
      }
  }
  return target;
}
export function createCpu(
  level: "easy" | "normal" | "hard" = "normal",
  side: 0 | 1 = 1,
) {
  const beginner = level === "easy",
    hard = level === "hard";
  let waypointTarget: Point | undefined;
  let next = 0,
    move = 0,
    refill = false,
    lastSeen: Point = { x: side ? 36 : 364, y: 147 },
    seenAt = -1;
  return (s: Fight) => {
    if (s.time < next) return move;
    next = s.time + (beginner ? 0.21 : hard ? 0.05 : s.boss ? 0.08 : 0.1);
    const other = s.players[1 - side],
      p = s.players[side],
      map = s;
    const hidden = blocked(map, p, other);
    if (!hidden || !s.real) {
      lastSeen = { x: other.x, y: other.y };
      seenAt = s.time;
    }
    const searching = s.real && hidden;
    if (p.ammo === 0 || (p.ammo <= 2 && shelter(map, p, other))) refill = true;
    if (p.ammo >= 5 || s.sudden || !s.hp.some(Boolean)) refill = false;
    if (refill && shelter(map, p, other)) {
      waypointTarget = undefined;
      return (move = 0);
    }
    const d = dist(p, lastSeen);
    let goal = lastSeen;
    if (!refill && searching && s.time - seenAt > 2) {
      const nodes = graph(map).nodes;
      goal = nodes[Math.floor(s.time / 2) % nodes.length] ?? lastSeen;
    }
    if (refill || hidden || blocked(map, p, other, 5) || d > 175) {
      if (
        !waypointTarget ||
        dist(p, waypointTarget) < 8 ||
        blocked(map, p, waypointTarget, 9)
      )
        waypointTarget = waypoint(map, p, goal, refill, searching && !refill);
      goal = waypointTarget;
    } else {
      waypointTarget = undefined;
      const sign = Math.sin(s.time * 3) > 0 ? 1 : -1;
      const dx = (other.x - p.x) / d,
        dy = (other.y - p.y) / d;
      const forward = d < 70 ? -1 : d > 135 ? 1 : 0;
      goal = {
        x: p.x + 32 * (forward * dx - sign * dy),
        y: p.y + 32 * (forward * dy + sign * dx),
      };
    }
    // React only to approaching snowballs that are visible from here.
    let escape = false;
    if (!refill && !beginner)
      for (const b of s.balls) {
        if (b.side === side || blocked(map, p, b)) continue;
        const t =
          ((p.x - b.x) * b.dx + (p.y - b.y) * b.dy) /
          (b.dx * b.dx + b.dy * b.dy);
        if (
          t < (hard ? 0.035 : 0.08) ||
          t > 0.4 ||
          Math.hypot(p.x - b.x - t * b.dx, p.y - b.y - t * b.dy) > 18
        )
          continue;
        const dodge = [1, -1]
          .map((sign) => ({
            x: p.x - sign * b.dy * 0.14,
            y: p.y + sign * b.dx * 0.14,
          }))
          .find((q) => walkable(map, q) && !blocked(map, p, q, 9));
        if (dodge) {
          goal = dodge;
          escape = hard && t < 0.23;
          break;
        }
      }
    move =
      (Math.abs(goal.x - p.x) > Math.max(3, Math.abs(goal.y - p.y) * 0.42)
        ? goal.x < p.x
          ? 1
          : 2
        : 0) |
      (Math.abs(goal.y - p.y) > Math.max(3, Math.abs(goal.x - p.x) * 0.42)
        ? goal.y < p.y
          ? 4
          : 8
        : 0);
    if (
      !hidden &&
      !blocked(map, p, other, 4) &&
      (!beginner || Math.sin(s.time * 4) > -0.2) &&
      other.hit < 0.35 &&
      (!refill || d < 80)
    )
      move |= 16;
    if (
      !p.rest &&
      move & 15 &&
      (escape || (s.boss && !beginner && (refill || d > 160)))
    )
      move |= 32;
    return move;
  };
}

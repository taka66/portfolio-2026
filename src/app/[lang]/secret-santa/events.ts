import type { Fight } from "./fight";
import { theme, walkable, type Point } from "./field";

export const holes = [
  { x: 138, y: 147 },
  { x: 262, y: 147 },
];
export const gates = [
  { x: 36, y: 90 },
  { x: 364, y: 204 },
];
export const pools = [
  { x: 12, y: 105 },
  { x: 388, y: 189 },
];
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);
export const guestSeats = [
  { x: 121, y: 57 },
  { x: 282, y: 57 },
];

// All peers derive warnings and moving scenery from the host's match clock.
const schedule = [6, 18, 30, 42, 51, 57];
export function eventClock(time: number) {
  const start = schedule.findLast((n) => n <= time) ?? -6;
  return { start, age: time - start };
}
export function warning(time: number) {
  return schedule.some((n) => time >= n - 1.5 && time < n);
}
export function train(time: number) {
  const { age, start } = eventClock(time);
  if (start < 0 || age < 0 || age >= 2.5) return null;
  const x = -200 + age * 240;
  return { left: x, right: x + 194 };
}
export function onTrain(
  p: Point,
  car: NonNullable<ReturnType<typeof train>>,
  pad = 0,
) {
  return (
    p.x >= car.left - pad &&
    p.x <= car.right + pad &&
    Math.abs(p.y - 147) < 16 + pad
  );
}
export function canEnter(s: Fight, p: Point, next: Point) {
  if (s.boss || s.sudden) return true;
  const stage = theme(s.map);
  if (stage === 1) {
    const { start, age } = eventClock(s.time);
    if (start > 0 && age < 3.5)
      return !holes.some(
        (h) => distance(next, h) < 23 && distance(next, h) < distance(p, h),
      );
  }
  if (stage === 5) {
    const car = train(s.time);
    if (car && onTrain(next, car, 6)) {
      // A runner caught by the nose can always escape toward the nearer edge.
      return (
        onTrain(p, car, 6) && Math.abs(next.y - 147) >= Math.abs(p.y - 147)
      );
    }
  }
  return true;
}
type Player = Fight["players"][number];
export function stageMove(s: Fight, p: Player, other: Player, dt: number) {
  if (s.boss || s.sudden) return;
  const stage = theme(s.map);
  if (stage === 3) {
    const gate = gates.findIndex((g) => distance(p, g) < 14);
    if (gate === -1) p.warped = false;
    else if (!p.warped) {
      const exit = gates[1 - gate];
      if (distance(exit, other) > 22 && walkable(s, exit)) {
        Object.assign(p, exit, { warped: true, dash: 0, vx: 0, vy: 0 });
        p.effect = "WARP";
        p.effectTime = 0.65;
      }
    }
  }
  if (stage === 4 && pools.some((q) => distance(p, q) < 21)) {
    p.soak += dt;
    if (p.soak >= 0.6) {
      p.soak -= 0.6;
      p.ammo = Math.min(6, p.ammo + 1);
      p.meter = Math.min(100, p.meter + 5);
      p.effect = "SPA +5";
      p.effectTime = 0.5;
    }
  }
  if (stage === 6 && s.charm && distance(s.charm, p) < 16) {
    const roll = Math.floor(Math.random() * 3);
    if (roll === 0) p.guard = Math.max(2, p.guard);
    if (roll === 1) p.boost = Math.max(5, p.boost);
    if (roll === 2) {
      p.ammo = 6;
      p.rest = 0;
    }
    p.effect = ["GUARD", "SPEED", "REFILL"][roll];
    p.effectTime = 1.2;
    s.charm = null;
  }
}
export function stageTick(s: Fight, dt: number) {
  if (s.sudden) {
    s.charm = null;
    s.falls = [];
    s.guestBall = null;
    return;
  }
  if (s.boss) {
    if (s.guests && s.time >= s.nextRound) {
      const n = s.rounds++,
        seat = guestSeats[n % 2],
        aim = s.players[n % 2];
      // Aim at the old position. Both sides may dodge or walk into the landing zone.
      s.guestBall = {
        x: aim.x,
        y: aim.y,
        prop: n % 2 ? "basketball" : "mic",
        fromX: seat.x + (n % 2 ? -18 : 18),
        fromY: seat.y + 8,
        at: s.time,
      };
      s.nextRound = s.time + (s.time >= 50 ? 3.3 : 6);
    }
    return;
  }
  const { age, start } = eventClock(s.time);
  if (theme(s.map) === 2) {
    if (schedule.some((n) => s.time >= n - 1.5 && s.time - dt < n - 1.5)) {
      s.falls = s.players.map(({ x, y }) => ({ x, y, at: s.time + 1.5 }));
    }
    if (s.falls.length && s.time >= s.falls[0].at) {
      for (const p of s.players)
        if (!p.guard && s.falls.some((f) => distance(f, p) < 23)) {
          p.stun = 0.55;
          p.dash = 0;
          p.effect = "BONK!";
          p.effectTime = 0.55;
        }
      s.falls = [];
    }
  }
  if (theme(s.map) === 6) {
    if (start > 0 && age < dt)
      s.charm = { x: 200, y: schedule.indexOf(start) % 2 ? 218 : 76 };
    if (age >= 4.5) s.charm = null;
  }
}
export function guestLanding(s: Fight, cast: readonly string[]) {
  const ball = s.guestBall;
  if (!s.boss || !ball || s.time - ball.at < 1.25) return;
  s.guestBall = null;
  // A single landing awards at most one point, even when the two circles overlap.
  const [a, b] = s.players;
  const da = distance(a, ball),
    db = distance(b, ball);
  if (Math.min(da, db) > 18 || da === db) return;
  const i = da < db ? 0 : 1,
    p = s.players[i];
  if (p.hit || p.guard) return;
  p.hit = i === 0 && cast[i] === "snow" ? 1.37 : 0.78;
  p.meter = Math.min(100, p.meter + 30);
  p.effect = "GUEST!";
  p.effectTime = 0.85;
  s.players[1 - i].score++;
}

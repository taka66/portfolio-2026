import type { Character } from "@/lib/santa/avatars";
import { blocked, walkable, shelter, fields } from "./field";
export const capacity = 6;
export const refillSeconds = 0.55;
export const duration = 60;
export const dashRest = 3;
export function initial(map = 0, real = false, boss = false) {
  return {
    time: -2,
    boss,
    map,
    real,
    players: [36, 364].map((x, i) => ({
      facing: i === 0 ? 0 : Math.PI,
      waitForRelease: false,
      x,
      y: 147,
      throwAngle: 0,
      rest: 0,
      dash: 0,
      direction: 0,
      volleys: 0,
      ammo: capacity,
      refill: 0,
      hit: 0,
      cool: 0,
      score: 0,
    })),
    balls: [] as {
      x: number;
      y: number;
      dx: number;
      dy: number;
      side: number;
      age: number;
    }[],
  };
}
export type Fight = ReturnType<typeof initial>;
export const over = (s: Fight) =>
  s.time >= duration || s.players.some((p) => p.score >= 5);
const clamp = (x: number, min: number, max: number) =>
  Math.max(min, Math.min(max, x));
export type ThrowTap = number | "auto" | undefined;
export function step(
  s: Fight,
  keys: number[],
  dt: number,
  cast: Character[],
  taps: ThrowTap[] = [],
) {
  if (over(s)) return;
  s.time += dt;
  if (s.time < 0) return;
  s.players.forEach((p, i) => {
    const k = keys[i],
      moveX = Number(!!(k & 2)) - Number(!!(k & 1)),
      moveY = Number(!!(k & 8)) - Number(!!(k & 4));
    if (moveX || moveY) p.facing = Math.atan2(moveY, moveX);
    p.rest = Math.max(0, p.rest - dt);
    if (k & 32 && !p.rest) {
      p.rest = dashRest;
      p.dash = 0.16;
      p.direction = p.facing;
    }
    const fast = p.dash > 0;
    const dx = fast ? Math.round(Math.cos(p.direction)) : moveX;
    const dy = fast ? Math.round(Math.sin(p.direction)) : moveY;
    p.dash = Math.max(0, p.dash - dt);
    const who = cast[i];
    const speed =
      dt *
      (dx && dy ? Math.SQRT1_2 : 1) *
      (fast ? 238 : 76) *
      (fast
        ? 1
        : who === "pigeon"
          ? 1.19
          : who === "rabbit" && dx && dy
            ? 1.38
            : who === "deer" && dx
              ? 1.29
              : who === "penguin" && dy
                ? 1.27
                : 1);
    const other = s.players[1 - i];
    const can = (x: number, y: number) =>
      walkable(s.map, { x, y }) && Math.hypot(x - other.x, y - other.y) > 19;
    const oldX = p.x,
      oldY = p.y;
    if (can(p.x + dx * speed, p.y)) p.x += dx * speed;
    if (can(p.x, p.y + dy * speed)) p.y += dy * speed;
    // Keep sliding along an edge, with a small assist near exposed corners.
    if (!fast && p.x === oldX && p.y === oldY && !!dx !== !!dy) {
      for (const side of [-1, 1]) {
        const sx = side * Math.abs(dy),
          sy = side * Math.abs(dx);
        if (
          can(p.x + sx * 5 + dx * speed, p.y + sy * 5 + dy * speed) &&
          can(p.x + sx * speed, p.y + sy * speed)
        ) {
          p.x += sx * speed;
          p.y += sy * speed;
          break;
        }
      }
    }
    p.hit = Math.max(0, p.hit - dt);
    p.cool = Math.max(0, p.cool - dt);
  });
  s.players.forEach((p, i) => {
    const other = s.players[1 - i];
    const covered = shelter(s.map, p, other);
    // Holding throw on empty shouldn't spend the first refill immediately.
    if (!(keys[i] & 16) || !covered) p.waitForRelease = false;
    else if (!p.ammo) p.waitForRelease = true;
    if (p.ammo < capacity && covered) {
      p.refill +=
        dt *
        (s.boss && i === 1
          ? 1.6
          : cast[i] === "shrimp"
            ? 0.78
            : cast[i] === "capy"
              ? 1.45
              : 1);
      if (p.refill >= refillSeconds) {
        p.ammo++;
        p.refill = 0;
      }
    } else p.refill = 0;
    const tap = taps[i];
    if (!p.ammo) {
      taps[i] = undefined;
      return;
    }
    if (p.waitForRelease && tap === undefined) return;
    if (
      (tap !== undefined || keys[i] & 16) &&
      !p.cool &&
      p.hit < (cast[i] === "snow" && !(s.boss && i === 1) ? 1.07 : 0.48)
    ) {
      const who = cast[i];
      const freeAim =
        typeof tap === "number" || (s.real && blocked(s.map, p, other));
      const aim =
        typeof tap === "number"
          ? tap
          : freeAim
            ? p.facing
            : Math.atan2(other.y - p.y, other.x - p.x);
      const king = s.boss && i === 1;
      p.volleys++;
      p.throwAngle = aim;
      taps[i] = undefined;
      const speed = king
        ? 202
        : who === "shrimp"
          ? 158
          : who === "radish"
            ? 222
            : who === "capy"
              ? 168
              : who === "toast"
                ? 180
                : 186;
      const angles = king
        ? p.volleys % 3 === 1
          ? [-0.34, -0.17, 0, 0.17, 0.34]
          : [0]
        : who === "shrimp"
          ? p.ammo >= 3
            ? [-0.155, 0, 0.155]
            : p.ammo === 2
              ? [-0.11, 0.11]
              : [0]
          : who === "sushi"
            ? [0, Math.sin(s.time * 4) > 0 ? 0.16 : -0.16]
            : who === "santa"
              ? [-0.035, 0.035]
              : who === "fox"
                ? [
                    0,
                    freeAim
                      ? p.y > 147
                        ? 0.5
                        : -0.5
                      : Math.atan2(
                          2 * (p.y > 147 ? 225 : 68) - other.y - p.y,
                          other.x - p.x,
                        ) - aim,
                  ]
                : [0];
      for (const offset of angles) {
        const angle = aim + offset;
        s.balls.push({
          x: p.x,
          y: p.y,
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          side: i,
          age: 0,
        });
      }
      p.ammo -= who === "shrimp" ? angles.length : 1;
      p.cool = king
        ? angles.length > 1
          ? 1.35
          : 0.72
        : who === "cat"
          ? 0.45
          : who === "shrimp"
            ? 1.24
            : angles.length > 1
              ? 0.8
              : 0.64;
    }
  });
  s.balls = s.balls.filter((b) => {
    const who = cast[b.side];
    b.age += dt;
    const target = s.players[1 - b.side];
    if (who === "alien" && !blocked(s.map, b, target, 2)) {
      const heading = Math.atan2(b.dy, b.dx),
        delta = Math.atan2(target.y - b.y, target.x - b.x) - heading;
      const angle =
        heading +
        clamp(
          Math.atan2(Math.sin(delta), Math.cos(delta)),
          -0.75 * dt,
          0.75 * dt,
        );
      b.dx = Math.cos(angle) * 186;
      b.dy = Math.sin(angle) * 186;
    }
    if (who === "toast") {
      b.dx *= 1 + 0.68 * dt;
      b.dy *= 1 + 0.68 * dt;
    }
    const from = { x: b.x, y: b.y };
    const wave = who === "pudding" ? 0.4 * Math.cos(b.age * 18) : 0;
    b.x += (b.dx - b.dy * wave) * dt;
    b.y += (b.dy + b.dx * wave) * dt;
    // Use the core for banks and the full snow plume for players.
    if (blocked(s.map, from, b, 4)) {
      if (wave) {
        b.x = from.x + b.dx * dt;
        b.y = from.y + b.dy * dt;
      }
      if (blocked(s.map, from, b, 4)) return false;
    }
    if (who === "fox" && ((b.y < 68 && b.dy < 0) || (b.y > 225 && b.dy > 0)))
      b.dy *= -1;
    if (Math.hypot(b.x - target.x, b.y - target.y) < 8 + radius(who)) {
      if (!target.hit) {
        target.hit =
          cast[1 - b.side] === "snow" && !(s.boss && b.side === 0)
            ? 1.37
            : 0.78;
        s.players[b.side].score++;
      }
      return false;
    }
    return b.age < 3 && b.x > 0 && b.x < 400 && b.y > 60 && b.y < 234;
  });
}
// Only a bounded snapshot of the arena is accepted from the other tab.
export function snapshot(v: Fight) {
  return (
    v &&
    Number.isInteger(v.map) &&
    !!fields[v.map] &&
    typeof v.real === "boolean" &&
    Number.isFinite(v.time) &&
    v.time >= -2 &&
    v.time <= duration + 0.1 &&
    v.boss === false &&
    Array.isArray(v.players) &&
    v.players.length === 2 &&
    v.players.every(
      (p) =>
        p &&
        [
          p.x,
          p.y,
          p.hit,
          p.cool,
          p.score,
          p.refill,
          p.facing,
          p.rest,
          p.direction,
          p.dash,
          p.volleys,
        ].every(Number.isFinite) &&
        (p.throwAngle === undefined || Number.isFinite(p.throwAngle)) &&
        Number.isInteger(p.ammo) &&
        p.ammo >= 0 &&
        p.ammo <= capacity &&
        Number.isInteger(p.score) &&
        p.score >= 0 &&
        p.score <= 5,
    ) &&
    Array.isArray(v.balls) &&
    v.balls.length < 24 &&
    v.balls.every(
      (b) =>
        b &&
        [b.x, b.y, b.dx, b.dy, b.age].every(Number.isFinite) &&
        (b.side === 0 || b.side === 1),
    )
  );
}

export const radius = (who: Character) =>
  who === "bear" ? 8 : who === "capy" ? 9 : 4;
